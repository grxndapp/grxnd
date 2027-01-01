import "server-only";
import crypto from "crypto";
import { after } from "next/server";
import { del, put } from "@vercel/blob";
import { and, eq, inArray, isNotNull, ne, notInArray, sql } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { lmsConnectionsTable, lmsCoursesTable, lmsMaterialsTable, subjectFoldersTable } from "@/db/schemas";
import { isAmongstDefaultSubjects } from "@/utils/subjects";
import { LmsError } from "./errors";
import { LmsAccess, providerFor } from "./providers";
import { lock, unlock } from "./secret";
import { canConnect, findUni, uniList } from "./unis";
import {
   LmsAction, LmsConnection, LmsCourse, LmsOverview, LmsRequests, ReadCourse, ReadMaterial, fileExtension, fileProblem, studyFileTypes,
} from "./types";

/**
 * Everything the website and the app do with a student's uni platform. Both send the same requests
 * (LmsRequests in types.ts), so connecting on one shows up on the other.
 */

type Student = { userid: string; email: string };
type Connection = typeof lmsConnectionsTable.$inferSelect;
type Material = typeof lmsMaterialsTable.$inferSelect;

const HOUR = 60 * 60 * 1000;
/** Direct connections look for new files by themselves this often, when the student opens Grxnd. */
const REFRESH_AFTER = 12 * HOUR;
const MAX_COURSES = 300;
const MAX_MATERIALS = 1500;

/* ---------- What each request has to look like ---------- */

const id = z.uuid();
const short = (max: number) => z.string().transform(text => text.trim().slice(0, max));
const materialSchema = z.object({
   id: short(400), name: short(300), section: short(300), kind: z.enum(["file", "page", "link"]), url: z.string().max(3000), fileName: short(300).optional(),
});
const courseSchema = z.object({
   id: short(100), name: short(300), code: short(100), url: z.string().max(3000),
   startsAt: z.number().nullable(), endsAt: z.number().nullable(),
   materials: z.array(materialSchema).max(MAX_MATERIALS).optional(),
});
const schemas = {
   overview: z.object({}),
   start: z.object({ uniId: z.string().optional(), address: z.string().max(500).optional(), from: z.enum(["app", "website"]) }),
   password: z.object({ connectionId: id, username: z.string().max(200), password: z.string().max(500) }),
   link: z.object({ link: z.string().max(4000), connectionId: id.optional() }),
   saveCourses: z.object({ connectionId: id, courses: z.array(courseSchema).max(MAX_COURSES) }),
   choose: z.object({ connectionId: id, courseIds: z.array(id).max(MAX_COURSES) }),
   refresh: z.object({ connectionId: id }),
   course: z.object({ courseId: id }),
   waitingFiles: z.object({ connectionId: id }),
   fileDone: z.object({ materialId: id, pathname: z.string().max(1000).optional(), fileName: short(300).optional(), problem: short(200).optional() }),
   prepare: z.object({ materialId: id }),
   disconnect: z.object({ connectionId: id }),
} satisfies { [A in LmsAction]: z.ZodType<LmsRequests[A]["input"]> };

/* ---------- Finding things that belong to this student ---------- */

async function findConnection (student: Student, connectionId: string) {
   const [connection] = await db.select().from(lmsConnectionsTable)
      .where(and(eq(lmsConnectionsTable.id, connectionId), eq(lmsConnectionsTable.userid, student.userid)));
   if (!connection) throw new LmsError("You're not connected to your uni any more. Connect again to carry on.");
   return connection;
}

async function findMaterial (student: Student, materialId: string) {
   const [found] = await db.select({ material: lmsMaterialsTable, course: lmsCoursesTable, connection: lmsConnectionsTable })
      .from(lmsMaterialsTable)
      .innerJoin(lmsCoursesTable, eq(lmsMaterialsTable.courseId, lmsCoursesTable.id))
      .innerJoin(lmsConnectionsTable, eq(lmsCoursesTable.connectionId, lmsConnectionsTable.id))
      .where(and(eq(lmsMaterialsTable.id, materialId), eq(lmsMaterialsTable.userid, student.userid)));
   if (!found) throw new LmsError("This file isn't in Grxnd any more.");
   return found;
}

/** Runs something that uses the uni's key, and remembers when that key has stopped working. */
async function withAccess<T> (connection: Connection, work: (access: LmsAccess) => Promise<T>): Promise<T> {
   const token = connection.secret && unlock(connection.secret, connection.userid);
   try {
      if (!token) throw new LmsError("Sign in to your uni again to carry on.", true);
      return await work({ site: connection.siteUrl, token, userId: connection.externalUserId ?? "" });
   } catch (error) {
      if (error instanceof LmsError && error.signedOut) {
         await db.update(lmsConnectionsTable).set({ status: "signed_out", secret: null }).where(eq(lmsConnectionsTable.id, connection.id));
      }
      throw error;
   }
}

/* ---------- Saving what the uni has ---------- */

/** The subject a course's notes go in. It's used in links, so it only has letters, numbers and spaces. */
export function courseFolder (name: string) {
   const simple = (text: string) => text.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/&/g, " and ").replace(/\+/g, " plus ").replace(/#/g, " sharp ")
      .replace(/[^a-z0-9]+/gi, " ").trim().toLowerCase();
   const folder = simple(name).slice(0, 80).trim() || "uni course";
   // Names Grxnd uses for school subjects would open the school version of the page.
   return /^((advanced )?higher|national 5)\b/.test(folder) || isAmongstDefaultSubjects(folder) ? `uni ${folder}` : folder;
}

/** Many courses have no end date, so one that started over 14 months ago counts as finished. */
function isCurrent ({ startsAt, endsAt }: ReadCourse) {
   if (endsAt) return endsAt > Date.now() - 30 * 24 * HOUR;
   return !startsAt || startsAt > Date.now() - 14 * 30 * 24 * HOUR;
}

const removeCopies = async (pathnames: (string | null)[]) => {
   const ours = pathnames.filter(pathname => pathname !== null);
   for (let at = 0; at < ours.length; at += 100) {
      // The student's list is already right, so a copy that couldn't be deleted mustn't stop them.
      await del(ours.slice(at, at + 100)).catch(error => console.error("Could not delete uni files", error));
   }
};

async function saveCourses (connection: Connection, courses: ReadCourse[]) {
   const unique = [...new Map(courses.filter(course => course.id && course.name).map(course => [course.id, course])).values()];
   if (unique.length) {
      await db.insert(lmsCoursesTable).values(unique.map(course => ({
         connectionId: connection.id, userid: connection.userid, externalId: course.id,
         name: course.name, code: course.code, url: course.url, current: isCurrent(course),
      }))).onConflictDoUpdate({
         target: [lmsCoursesTable.connectionId, lmsCoursesTable.externalId],
         set: { name: sql`excluded.name`, code: sql`excluded.code`, url: sql`excluded.url`, current: sql`excluded.current` },
      });
   }
   // Courses they've left go, unless they chose to have them in Grxnd.
   await db.delete(lmsCoursesTable).where(and(
      eq(lmsCoursesTable.connectionId, connection.id),
      sql`${lmsCoursesTable.chosen} is not true`,
      unique.length ? notInArray(lmsCoursesTable.externalId, unique.map(course => course.id)) : undefined,
   ));
   return db.select().from(lmsCoursesTable).where(eq(lmsCoursesTable.connectionId, connection.id));
}

async function saveMaterials (courseId: string, userid: string, materials: ReadMaterial[]) {
   const unique = [...new Map(materials.filter(item => item.id && item.name).map(item => [item.id, item])).values()].slice(0, MAX_MATERIALS);
   const saved = await db.select().from(lmsMaterialsTable).where(eq(lmsMaterialsTable.courseId, courseId));
   const before = new Map(saved.map(item => [item.externalId, item]));
   const outdated: (string | null)[] = [];

   const rows = unique.map((item, position) => {
      const old = before.get(item.id);
      const version = item.version ?? "";
      const same = !!old && old.version === version;
      if (old?.pathname && !same) outdated.push(old.pathname);
      const unknownType = item.kind === "file" && !!item.fileName && !studyFileTypes[fileExtension(item.fileName)];
      return {
         courseId, userid, externalId: item.id, name: item.name, section: item.section, position, kind: item.kind, url: item.url,
         downloadUrl: item.downloadUrl ?? null, version,
         pathname: same ? old.pathname : null,
         fileName: item.fileName ?? (same ? old.fileName : null),
         problem: unknownType ? fileProblem(item.fileName!, 1) : same ? old.problem : null,
      };
   });
   for (let at = 0; at < rows.length; at += 200) {
      await db.insert(lmsMaterialsTable).values(rows.slice(at, at + 200)).onConflictDoUpdate({
         target: [lmsMaterialsTable.courseId, lmsMaterialsTable.externalId],
         set: {
            name: sql`excluded.name`, section: sql`excluded.section`, position: sql`excluded.position`, kind: sql`excluded.kind`, url: sql`excluded.url`,
            downloadUrl: sql`excluded.download_url`, version: sql`excluded.version`, pathname: sql`excluded.pathname`,
            fileName: sql`excluded.file_name`, problem: sql`excluded.problem`,
         },
      });
   }
   // Files the lecturer took down go too, unless the student already has a copy.
   const gone = saved.filter(item => !item.pathname && !unique.some(({ id }) => id === item.externalId)).map(item => item.id);
   if (gone.length) await db.delete(lmsMaterialsTable).where(inArray(lmsMaterialsTable.id, gone));
   await removeCopies(outdated);
}

/** Asks the uni for the chosen courses' files, a few courses at a time. */
async function readMaterials (connection: Connection, courses: (typeof lmsCoursesTable.$inferSelect)[]) {
   const waiting = [...courses];
   let problem: unknown;
   let worked = 0;
   await withAccess(connection, access => Promise.all([1, 2, 3, 4].map(async () => {
      for (let course = waiting.shift(); course; course = waiting.shift()) {
         try {
            await saveMaterials(course.id, course.userid, await providerFor(connection.platform).materials(access, course.externalId));
            worked++;
         } catch (error) {
            if (error instanceof LmsError && error.signedOut) throw error;
            problem = error; // one course that won't open shouldn't lose the others
         }
      }
   })));
   if (problem && !worked) throw problem;
}

async function readEverything (connection: Connection) {
   const courses = await saveCourses(connection, await withAccess(connection, access => providerFor(connection.platform).courses(access)));
   await readMaterials(connection, courses.filter(course => course.chosen));
   await db.update(lmsConnectionsTable).set({ lastSyncedAt: new Date() }).where(eq(lmsConnectionsTable.id, connection.id));
}

async function connected (connection: Connection, token: string) {
   const userId = await providerFor(connection.platform).userId(connection.siteUrl, token);
   const [ready] = await db.update(lmsConnectionsTable)
      .set({ method: "token", status: "connected", secret: lock(token, connection.userid), externalUserId: userId, passport: null })
      .where(eq(lmsConnectionsTable.id, connection.id)).returning();
   await readEverything(ready);
}

/* ---------- Getting a file ---------- */

/** Our own copy of a file, fetching it from the uni first if we don't have one yet. */
async function copyOf (student: Student, materialId: string) {
   const { material, course, connection } = await findMaterial(student, materialId);
   const fileName = nameOf(material);
   if (material.pathname) return { pathname: material.pathname, fileName, material, course };
   if (material.problem) throw new LmsError(material.problem);
   if (material.kind === "link" || !material.downloadUrl || connection.method === "page") {
      throw new LmsError(material.kind === "link" ? "This is a link to another website." : "This file isn't in Grxnd yet. Get new files in the app first.");
   }

   const bytes = await withAccess(connection, access => providerFor(connection.platform).download(access, { downloadUrl: material.downloadUrl!, kind: material.kind }));
   const problem = fileProblem(fileName, bytes.length);
   if (problem) {
      await db.update(lmsMaterialsTable).set({ problem }).where(eq(lmsMaterialsTable.id, material.id));
      throw new LmsError(problem);
   }
   const { pathname } = await put(`${uploadFolder(student)}${material.id}.${fileExtension(fileName)}`, bytes, {
      access: "private", contentType: studyFileTypes[fileExtension(fileName)], addRandomSuffix: true,
   });
   await db.update(lmsMaterialsTable).set({ pathname, fileName }).where(eq(lmsMaterialsTable.id, material.id));
   return { pathname, fileName, material, course };
}

const uploadFolder = (student: Student) => `grxnd-uploads/${student.email}/`;
const nameOf = (material: Material) => material.kind === "page" ? `${material.name.replace(/[\\/:*?"<>|]/g, " ")}.txt` : material.fileName ?? material.name;

/** For showing a file to the student. */
export async function lmsFile (student: Student, materialId: string) {
   if (!id.safeParse(materialId).success) throw new LmsError("This file isn't in Grxnd any more.");
   const { pathname, fileName } = await copyOf(student, materialId);
   return { pathname, fileName };
}

/* ---------- The requests ---------- */

async function overview (student: Student): Promise<LmsOverview> {
   const [connections, courses] = await Promise.all([
      db.select().from(lmsConnectionsTable).where(eq(lmsConnectionsTable.userid, student.userid)).orderBy(lmsConnectionsTable.createdAt),
      courseList(eq(lmsCoursesTable.userid, student.userid)),
   ]);

   const stale = connections.filter(({ method, status, lastSyncedAt }) =>
      method === "token" && status === "connected" && (!lastSyncedAt || lastSyncedAt.getTime() < Date.now() - REFRESH_AFTER));
   if (stale.length) after(async () => {
      for (const connection of stale) {
         // Marked first, so opening several pages at once doesn't ask the uni several times.
         await db.update(lmsConnectionsTable).set({ lastSyncedAt: new Date() }).where(eq(lmsConnectionsTable.id, connection.id));
         await readEverything(connection).catch(error => { if (!(error instanceof LmsError)) console.error("Could not refresh uni files", error); });
      }
   });

   return {
      unis: uniList,
      connections: connections.map((connection): LmsConnection => ({
         id: connection.id, platform: connection.platform, uniId: connection.uniId, siteName: connection.siteName, siteUrl: connection.siteUrl,
         method: connection.method, status: connection.status, lastSyncedAt: connection.lastSyncedAt?.toISOString() ?? null,
         choosing: connection.status === "connected" && courses.some(course => course.connectionId === connection.id)
            && !courses.some(course => course.connectionId === connection.id && course.chosen !== null),
      })),
      courses,
   };
}

async function courseList (which: ReturnType<typeof eq>): Promise<LmsCourse[]> {
   const rows = await db.select({
      course: lmsCoursesTable,
      materials: sql<number>`count(${lmsMaterialsTable.id}) filter (where ${lmsMaterialsTable.kind} <> 'link')::int`,
      toBringIn: sql<number>`count(${lmsMaterialsTable.id}) filter (where ${lmsConnectionsTable.method} = 'page' and ${lmsCoursesTable.chosen}
         and ${lmsMaterialsTable.kind} <> 'link' and ${lmsMaterialsTable.pathname} is null and ${lmsMaterialsTable.problem} is null)::int`,
   }).from(lmsCoursesTable)
      .innerJoin(lmsConnectionsTable, eq(lmsCoursesTable.connectionId, lmsConnectionsTable.id))
      .leftJoin(lmsMaterialsTable, eq(lmsMaterialsTable.courseId, lmsCoursesTable.id))
      .where(which)
      .groupBy(lmsCoursesTable.id)
      .orderBy(lmsCoursesTable.name);

   return rows.map(({ course, materials, toBringIn }) => {
      const folder = courseFolder(course.name);
      return {
         id: course.id, connectionId: course.connectionId, externalId: course.externalId, name: course.name, code: course.code,
         chosen: course.chosen, current: course.current, materials, toBringIn, folder, subjectPageUrl: `/subject/none/${folder.replaceAll(" ", "-")}`,
      };
   });
}

const waitingIn = (connection: Connection) => and(
   eq(lmsCoursesTable.connectionId, connection.id), eq(lmsCoursesTable.chosen, true), ne(lmsMaterialsTable.kind, "link"),
   sql`${lmsMaterialsTable.pathname} is null`, sql`${lmsMaterialsTable.problem} is null`,
);

const actions: { [A in LmsAction]: (student: Student, input: LmsRequests[A]["input"]) => Promise<LmsRequests[A]["output"]> } = {
   overview: (student) => overview(student),

   async start (student, { uniId, address, from }) {
      const uni = uniId ? findUni(uniId) : undefined;
      if (uniId && (!uni || !canConnect(uni))) throw new LmsError("Grxnd can't connect to your uni yet. You can still upload your lectures.");
      const platform = uni?.platform ?? "moodle";
      const provider = providerFor(platform);
      const site = await provider.findSite(uni?.address ?? address ?? "");

      const passport = crypto.randomBytes(16).toString("hex");
      const details = { siteName: uni?.name ?? site.name.slice(0, 200), uniId: uni?.id ?? null, passport };
      const [connection] = await db.insert(lmsConnectionsTable)
         .values({ userid: student.userid, platform, siteUrl: site.url, method: site.page ? "page" : "token", ...details })
         .onConflictDoUpdate({ target: [lmsConnectionsTable.userid, lmsConnectionsTable.platform, lmsConnectionsTable.siteUrl], set: details })
         .returning();
      // Only the uni they picked last is still waiting for a sign-in.
      await db.delete(lmsConnectionsTable).where(and(
         eq(lmsConnectionsTable.userid, student.userid), eq(lmsConnectionsTable.status, "waiting"), ne(lmsConnectionsTable.id, connection.id),
      ));
      return {
         connectionId: connection.id, siteName: connection.siteName, siteUrl: site.url, password: site.password, browser: site.browser, page: site.page,
         signInUrl: provider.signInUrl(site, passport, from === "app" ? "grxnd" : "web+grxnd"),
      };
   },

   async password (student, { connectionId, username, password }) {
      if (!username.trim() || !password) throw new LmsError("Enter your uni username and password.");
      const connection = await findConnection(student, connectionId);
      await connected(connection, await providerFor(connection.platform).tokenFromPassword(connection.siteUrl, username.trim(), password));
      return {};
   },

   async link (student, { link, connectionId }) {
      const started = await db.select().from(lmsConnectionsTable).where(and(
         eq(lmsConnectionsTable.userid, student.userid), isNotNull(lmsConnectionsTable.passport),
         connectionId ? eq(lmsConnectionsTable.id, connectionId) : undefined,
      ));
      for (const connection of started) {
         const token = providerFor(connection.platform).tokenFromLink(link, connection.siteUrl, connection.passport!);
         if (!token) continue;
         await connected(connection, token);
         return {};
      }
      throw new LmsError("That sign-in didn't finish. Go back and sign in to your uni again.");
   },

   async saveCourses (student, { connectionId, courses }) {
      const connection = await findConnection(student, connectionId);
      // This came from the student's own browser or phone, so only keep links to the uni they're connecting.
      const ours = (url: string) => url.startsWith(`${connection.siteUrl}/`);
      const read = courses.filter(course => ours(course.url));
      if (!read.length) throw new LmsError("We couldn't find any courses on your account.");

      const [ready] = await db.update(lmsConnectionsTable)
         .set({ method: "page", status: "connected", secret: null, passport: null, lastSyncedAt: new Date() })
         .where(eq(lmsConnectionsTable.id, connection.id)).returning();
      const saved = await saveCourses(ready, read);
      for (let at = 0; at < read.length; at += 6) {
         await Promise.all(read.slice(at, at + 6).map(async course => {
            const row = saved.find(({ externalId }) => externalId === course.id);
            if (row && course.materials) await saveMaterials(row.id, student.userid, course.materials.filter(item => ours(item.url)));
         }));
      }
      return {};
   },

   async choose (student, { connectionId, courseIds }) {
      const connection = await findConnection(student, connectionId);
      const inConnection = eq(lmsCoursesTable.connectionId, connection.id);
      const before = await db.select().from(lmsCoursesTable).where(inConnection);
      await db.update(lmsCoursesTable).set({ chosen: courseIds.length ? inArray(lmsCoursesTable.id, courseIds) : sql`false` }).where(inConnection);
      if (connection.method === "token") await readMaterials(connection, before.filter(course => courseIds.includes(course.id) && !course.chosen));
      return {};
   },

   async refresh (student, { connectionId }) {
      const connection = await findConnection(student, connectionId);
      if (connection.method === "page") throw new LmsError("Open the Grxnd app to get new files from your uni.");
      await readEverything(connection);
      return {};
   },

   async course (student, { courseId }) {
      const [[course], [connection], materials] = await Promise.all([
         courseList(and(eq(lmsCoursesTable.id, courseId), eq(lmsCoursesTable.userid, student.userid))!),
         db.select({ siteName: lmsConnectionsTable.siteName, method: lmsConnectionsTable.method }).from(lmsConnectionsTable)
            .innerJoin(lmsCoursesTable, eq(lmsCoursesTable.connectionId, lmsConnectionsTable.id))
            .where(and(eq(lmsCoursesTable.id, courseId), eq(lmsCoursesTable.userid, student.userid))),
         db.select().from(lmsMaterialsTable)
            .where(and(eq(lmsMaterialsTable.courseId, courseId), eq(lmsMaterialsTable.userid, student.userid))).orderBy(lmsMaterialsTable.position),
      ]);
      if (!course || !connection) throw new LmsError("This course isn't in Grxnd any more.");
      return {
         course, siteName: connection.siteName,
         materials: materials.map(item => ({
            id: item.id, externalId: item.externalId, name: item.name, section: item.section, kind: item.kind, url: item.url, fileName: item.fileName, problem: item.problem,
            ready: item.kind !== "link" && !item.problem && (!!item.pathname || connection.method === "token"),
         })),
      };
   },

   async waitingFiles (student, { connectionId }) {
      const connection = await findConnection(student, connectionId);
      if (connection.method !== "page") return { files: [] };
      const rows = await db.select({ material: lmsMaterialsTable }).from(lmsMaterialsTable)
         .innerJoin(lmsCoursesTable, eq(lmsMaterialsTable.courseId, lmsCoursesTable.id))
         .where(waitingIn(connection)).orderBy(lmsCoursesTable.name, lmsMaterialsTable.position);
      return { files: rows.map(({ material }) => ({
         id: material.id, externalId: material.externalId, name: material.name, url: material.url, kind: material.kind as "file" | "page",
      })) };
   },

   async fileDone (student, { materialId, pathname, fileName, problem }) {
      const { material } = await findMaterial(student, materialId);
      if (pathname && !pathname.startsWith(uploadFolder(student))) throw new LmsError("Invalid file");
      await db.update(lmsMaterialsTable)
         .set(pathname ? { pathname, fileName: material.kind === "page" ? nameOf(material) : fileName ?? material.fileName, problem: null } : { problem: problem || "This one couldn't be brought in." })
         .where(eq(lmsMaterialsTable.id, material.id));
      if (pathname && material.pathname && material.pathname !== pathname) await removeCopies([material.pathname]);
      return {};
   },

   async prepare (student, { materialId }) {
      const { pathname, fileName, material, course } = await copyOf(student, materialId);
      const folder = courseFolder(course.name);
      const mine = and(eq(subjectFoldersTable.userid, student.userid), eq(subjectFoldersTable.name, folder));
      if (!(await db.select({ id: subjectFoldersTable.folderId }).from(subjectFoldersTable).where(mine).limit(1)).length) {
         await db.insert(subjectFoldersTable).values({ userid: student.userid, name: folder });
      }
      return { pathname, fileName, name: material.name };
   },

   async disconnect (student, { connectionId }) {
      const connection = await findConnection(student, connectionId);
      const copies = await db.select({ pathname: lmsMaterialsTable.pathname }).from(lmsMaterialsTable)
         .innerJoin(lmsCoursesTable, eq(lmsMaterialsTable.courseId, lmsCoursesTable.id))
         .where(and(eq(lmsCoursesTable.connectionId, connection.id), isNotNull(lmsMaterialsTable.pathname)));
      await db.delete(lmsConnectionsTable).where(eq(lmsConnectionsTable.id, connection.id));
      await removeCopies(copies.map(copy => copy.pathname));
      return {};
   },
};

export const isLmsAction = (action: unknown): action is LmsAction => typeof action === "string" && Object.hasOwn(actions, action);

/** The one way in. Checks what was sent, then runs it for this student. */
export async function runLms<A extends LmsAction> (student: Student, action: A, input: unknown): Promise<LmsRequests[A]["output"]> {
   const checked = schemas[action].safeParse(input);
   if (!checked.success) throw new LmsError("Something about that wasn't right. Try again.");
   return actions[action](student, checked.data as LmsRequests[A]["input"]);
}

/** Deletes a student's uni connections and our copies of their files, when they delete their account. */
export async function removeLmsData (userid: string) {
   const copies = await db.select({ pathname: lmsMaterialsTable.pathname }).from(lmsMaterialsTable)
      .where(and(eq(lmsMaterialsTable.userid, userid), isNotNull(lmsMaterialsTable.pathname)));
   await db.delete(lmsConnectionsTable).where(eq(lmsConnectionsTable.userid, userid));
   await removeCopies(copies.map(copy => copy.pathname));
}
