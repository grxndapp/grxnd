import "server-only";
import crypto from "crypto";
import { BlockedAddressError, isAllowedUrl, publicPost } from "./publicFetch";
import type { MoodleAssignment, MoodleCourse, MoodleHandIn, MoodleSite } from "./moodleTypes";

/**
 * Talks to a school's Moodle the same way the official Moodle app does. Nothing has to be installed
 * by the school, but it must have "mobile web services" switched on.
 */

const SERVICE = "moodle_mobile_app";
const FORM = "application/x-www-form-urlencoded";

/** An error with a message that's fine to show to the student. */
export class MoodleError extends Error {
   constructor (message: string, public code = "") { super(message); }
}

const messages: Record<string, string> = {
   invalidlogin: "That username or password isn't right.",
   invalidtoken: "Your Moodle connection has run out. Connect again to carry on.",
   servicenotavailable: "Your school hasn't switched on app access for Moodle, so Grxnd can't connect to it.",
   enablewsdescription: "Your school hasn't switched on app access for Moodle, so Grxnd can't connect to it.",
   accessexception: "Your school's Moodle doesn't let your account use app access.",
   cannotcreatetoken: "Your school's Moodle doesn't let your account use app access.",
   sitepolicynotagreed: "Open Moodle and accept your school's site policy first, then try again.",
   usernotfullysetup: "Open Moodle and finish setting up your profile first, then try again.",
   forcepasswordchangenotice: "Moodle wants you to change your password first. Do that on Moodle, then try again.",
   passwordisexpired: "Your Moodle password has expired. Change it on Moodle, then try again.",
   sitemaintenance: "Your school's Moodle is down for maintenance. Try again later.",
};

function errorFor (code: string | undefined, fallback: string) {
   return new MoodleError(messages[code ?? ""] ?? fallback, code);
}

async function postJson (url: string, body: string, contentType: string) {
   let response;
   try {
      response = await publicPost(url, body, contentType);
   } catch (error) {
      if (error instanceof BlockedAddressError) throw new MoodleError("That address can't be used. Use your school's https Moodle address.");
      throw new MoodleError("Your school's Moodle didn't answer. Check the address, or try again in a minute.", "noanswer");
   }
   let data: any = null;
   try { data = JSON.parse(response.body); } catch { /* not JSON, so not an answer from Moodle's app access */ }
   return { ...response, data };
}

/** Moodle sends names as HTML, e.g. "Biology &amp; Genetics". */
export function plainText (html: unknown) {
   const named: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
   return String(html ?? "")
      .replace(/<[^>]*>/g, "")
      .replace(/&(?:#(\d+)|#x([\da-f]+)|(\w+));/gi, (whole, dec, hex, name) => {
         if (name) return named[name.toLowerCase()] ?? whole;
         const code = dec ? Number(dec) : parseInt(hex, 16);
         return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : whole;
      })
      .replace(/\s+/g, " ")
      .trim();
}

/** Seconds from Moodle (0 means "not set") to milliseconds. */
const toMs = (seconds: unknown) => Number(seconds) > 0 ? Number(seconds) * 1000 : null;

/* ---------- Finding the school's Moodle ---------- */

/** People paste all sorts of pages from their Moodle, so work out where the site itself could start. */
export function possibleSites (typed: string): string[] {
   const text = typed.trim();
   if (!text || /\s|@/.test(text)) return [];
   let url: URL;
   try { url = new URL(/^https?:\/\//i.test(text) ? text : `https://${text}`); } catch { return []; }

   const local = ["localhost", "127.0.0.1"].includes(url.hostname);
   if (!local) url.protocol = "https:";
   if (!isAllowedUrl(url)) return [];

   const path = url.pathname
      .replace(/\/[^/]*\.php.*$/i, "")
      .replace(/\/(login|my|course|mod|user|admin|calendar|grade|message|auth|theme|local|blocks)(\/.*)?$/i, "")
      .replace(/\/+$/, "");
   return [...new Set([`${url.origin}${path}`, url.origin, `${url.origin}/moodle`])];
}

export async function findSite (typed: string): Promise<MoodleSite> {
   const sites = possibleSites(typed);
   if (!sites.length) throw new MoodleError("Enter your school's Moodle address, like moodle.yourschool.ac.uk");

   let problem: MoodleError | null = null;
   for (const site of sites) {
      try {
         return await readSite(site);
      } catch (error) {
         if (!(error instanceof MoodleError)) throw error;
         // Only "there's no Moodle here" is worth trying the next address for.
         if (error.code) throw error;
         problem ??= error;
      }
   }
   throw problem!;
}

async function readSite (site: string): Promise<MoodleSite> {
   const method = "tool_mobile_get_public_config";
   let url = `${site}/lib/ajax/service-nologin.php?info=${method}`;
   const body = JSON.stringify([{ index: 0, methodname: method, args: {} }]);

   // This request has nothing private in it, so it can follow a school that has moved its Moodle.
   let response = await postJson(url, body, "application/json");
   for (let hop = 0; hop < 3 && response.location && response.status >= 300 && response.status < 400; hop++) {
      url = new URL(response.location, url).toString();
      response = await postJson(url, body, "application/json");
   }

   const config = Array.isArray(response.data) && !response.data[0]?.error ? response.data[0]?.data : null;
   if (!config?.wwwroot) throw new MoodleError("We couldn't find a Moodle at that address. Copy it from your browser when you're on Moodle.");
   if (Number(config.maintenanceenabled)) throw errorFor("sitemaintenance", "");

   const siteUrl = String(config.httpswwwroot || config.wwwroot).replace(/\/+$/, "");
   if (!URL.canParse(siteUrl) || !isAllowedUrl(new URL(siteUrl))) {
      throw new MoodleError("Your school's Moodle isn't on a secure https address, so Grxnd can't connect to it.");
   }

   // 1 = username and password in the app, 2 and 3 = the school's own sign-in page in a browser.
   const inBrowser = Number(config.typeoflogin) > 1;
   const hasOtherSignIns = Array.isArray(config.identityproviders) && config.identityproviders.length > 0;
   const password = !inBrowser && Number(config.showloginform ?? 1) !== 0;
   const calendarOnly = !Number(config.enablewebservices) || !Number(config.enablemobilewebservice);
   return {
      url: siteUrl,
      name: plainText(config.sitename) || new URL(siteUrl).host,
      password: password && !calendarOnly,
      browser: !calendarOnly && (inBrowser || hasOtherSignIns || !password),
      calendarOnly,
   };
}

/* ---------- Signing in ---------- */

/** The school's own sign-in page. Afterwards Moodle sends the student to `scheme`://token=… */
export function signInPage (site: string, passport: string, scheme: string) {
   const query = new URLSearchParams({ service: SERVICE, passport, urlscheme: scheme, confirmed: "1" });
   return `${site}/admin/tool/mobile/launch.php?${query}`;
}

/** Reads the token out of that link, checking it came from the sign-in we started. */
export function tokenFromLink (link: string, site: string, passport: string) {
   const wrong = new MoodleError("That isn't the right link. Go back to the Moodle page and copy the link again.");
   let text = link.trim();
   try { text = decodeURIComponent(text); } catch { /* it wasn't encoded */ }
   const encoded = text.match(/token=([A-Za-z0-9+/=_-]+)/)?.[1];
   if (!encoded) throw wrong;

   const [siteId, token] = Buffer.from(encoded, "base64").toString("utf8").split(":::");
   if (!token || !/^[a-z0-9]+$/i.test(token)) throw wrong;

   const md5 = (value: string) => crypto.createHash("md5").update(value).digest("hex");
   const expected = [site, site.replace(/^https:/, "http:")].map(root => md5(root + passport));
   if (!expected.includes(siteId?.toLowerCase())) {
      throw new MoodleError("That link is from an earlier try. Press Sign in with your school again and use the new one.");
   }
   return token;
}

export async function tokenFromPassword (site: string, username: string, password: string) {
   const { data } = await postJson(`${site}/login/token.php`, new URLSearchParams({ username, password, service: SERVICE }).toString(), FORM);
   if (typeof data?.token === "string") return data.token as string;
   throw errorFor(data?.errorcode, "Moodle wouldn't sign you in. Check your details and try again.");
}

/* ---------- Reading courses and assignments ---------- */

async function call (site: string, token: string, wsfunction: string, args: Record<string, string | number> = {}) {
   const body = new URLSearchParams({ wstoken: token, wsfunction, moodlewssettingfilter: "true" });
   for (const [name, value] of Object.entries(args)) body.set(name, String(value));
   const { data } = await postJson(`${site}/webservice/rest/server.php?moodlewsrestformat=json`, body.toString(), FORM);
   if (data === null || data.exception || data.errorcode) {
      throw errorFor(data?.errorcode, "Moodle had a problem sending your work. Try again in a minute.");
   }
   return data;
}

export async function getStudent (site: string, token: string) {
   const info = await call(site, token, "core_webservice_get_site_info");
   return { id: Number(info.userid), name: plainText(info.fullname) };
}

export async function getWork (site: string, token: string, studentId: number) {
   const [courseRows, work] = await Promise.all([
      call(site, token, "core_enrol_get_users_courses", { userid: studentId }),
      call(site, token, "mod_assign_get_assignments"),
   ]);

   const assignments: MoodleAssignment[] = (work.courses ?? []).flatMap((course: any) =>
      (course.assignments ?? []).map((row: any): MoodleAssignment => ({
         id: Number(row.id),
         courseId: Number(course.id),
         courseName: plainText(course.fullname),
         name: plainText(row.name),
         dueAt: toMs(row.duedate),
         handInOnline: !Number(row.nosubmissions),
         url: `${site}/mod/assign/view.php?id=${Number(row.cmid)}`,
      })));

   const courses: MoodleCourse[] = (courseRows as any[]).map((row): MoodleCourse => ({
      id: Number(row.id),
      name: plainText(row.fullname),
      code: plainText(row.shortname),
      endsAt: toMs(row.enddate),
      assignments: assignments.filter(assignment => assignment.courseId === Number(row.id)).length,
      url: `${site}/course/view.php?id=${Number(row.id)}`,
   }));

   return { courses, assignments };
}

/** Whether one assignment has been handed in or marked. Moodle only answers this one at a time. */
export async function getHandIn (site: string, token: string, assignmentId: number): Promise<MoodleHandIn> {
   const data = await call(site, token, "mod_assign_get_submission_status", { assignid: assignmentId });
   const attempt = data.lastattempt ?? {};
   const mark = plainText(data.feedback?.gradefordisplay).replace(/(\d+)\.0+(?!\d)/g, "$1");
   const status = attempt.teamsubmission?.status ?? attempt.submission?.status;
   return {
      id: assignmentId,
      state: data.feedback || attempt.graded ? "marked" : status === "submitted" ? "submitted" : status === "draft" ? "draft" : "todo",
      mark: /\d|[a-z]/i.test(mark) ? mark : null,
      extendedTo: toMs(attempt.extensionduedate),
   };
}
