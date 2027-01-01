import "server-only";
import { LmsError } from "./errors";
import { MoodleError, call, findSite, getStudent, plainText, signInPage, toMs, tokenFromLink, tokenFromPassword } from "./moodle";
import { TooBigError, publicDownload } from "./publicFetch";
import { MAX_FILE_BYTES, ReadMaterial } from "./types";
import type { LmsProvider } from "./providers";

/** Moodle, the way the official Moodle app connects to it. Turns Moodle's errors into ones students can read. */
async function moodle<T> (work: () => Promise<T>): Promise<T> {
   try {
      return await work();
   } catch (error) {
      if (error instanceof MoodleError) throw new LmsError(error.message, error.code === "invalidtoken");
      throw error;
   }
}

/** A Moodle page's HTML as plain words, with each paragraph on its own line. */
const pageText = (html: string) => html
   .replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, "")
   .split(/<(?:br|\/p|\/li|\/h[1-6]|\/tr|\/div)\b[^>]*>/i)
   .map(plainText).filter(Boolean).join("\n");

export const moodleProvider: LmsProvider = {
   findSite: (address) => moodle(async () => {
      const site = await findSite(address);
      return { url: site.url, name: site.name, password: site.password, browser: site.browser, page: site.calendarOnly };
   }),

   signInUrl: (site, passport, scheme) => site.page ? `${site.url}/my/` : signInPage(site.url, passport, scheme),

   tokenFromPassword: (site, username, password) => moodle(() => tokenFromPassword(site, username, password)),

   tokenFromLink: (link, site, passport) => {
      try { return tokenFromLink(link, site, passport); } catch { return null; }
   },

   userId: (site, token) => moodle(async () => String((await getStudent(site, token)).id)),

   courses: ({ site, token, userId }) => moodle(async () => {
      const rows: any[] = await call(site, token, "core_enrol_get_users_courses", { userid: userId });
      return rows.map(row => ({
         id: String(row.id), name: plainText(row.fullname), code: plainText(row.shortname), url: `${site}/course/view.php?id=${Number(row.id)}`,
         startsAt: toMs(row.startdate), endsAt: toMs(row.enddate),
      }));
   }),

   materials: ({ site, token }, courseId) => moodle(async () => {
      const sections: any[] = await call(site, token, "core_course_get_contents", { courseid: courseId });
      return sections.flatMap((section): ReadMaterial[] => (section.modules ?? []).flatMap((item: any): ReadMaterial[] => {
         if (item.uservisible === false) return [];
         const found = { id: String(item.id), name: plainText(item.name), section: plainText(section.name), url: String(item.url ?? "") };
         const files: any[] = (item.contents ?? []).filter((file: any) => file.type === "file");
         const from = (file: any) => ({ downloadUrl: String(file.fileurl), version: String(file.timemodified ?? "") });

         if (item.modname === "url") return [{ ...found, kind: "link" }];
         if (item.modname === "page") {
            const words = files.find(file => file.filename === "index.html");
            return words ? [{ ...found, kind: "page", ...from(words) }] : [];
         }
         if (item.modname === "resource") return files.slice(0, 1).map(file => ({ ...found, kind: "file", fileName: String(file.filename), ...from(file) }));
         if (item.modname === "folder") return files.map(file => ({
            ...found, id: `${found.id}${file.filepath ?? "/"}${file.filename}`, name: String(file.filename), kind: "file", fileName: String(file.filename), ...from(file),
         }));
         return [];
      }));
   }),

   download: async ({ site, token }, { downloadUrl, kind }) => {
      // The token opens the student's account, so it only ever goes to their own Moodle.
      if (!downloadUrl.startsWith(`${site}/`)) throw new LmsError("This file isn't on your uni's Moodle.");
      const address = new URL(downloadUrl);
      address.searchParams.set("token", token);

      let response;
      try {
         response = await publicDownload(address.href, MAX_FILE_BYTES);
      } catch (error) {
         if (error instanceof TooBigError) throw new LmsError("This file is over 20 MB.");
         throw new LmsError("Your uni's Moodle didn't answer. Try again in a minute.");
      }
      if (response.contentType.startsWith("application/json")) {
         let code = "";
         try { code = JSON.parse(response.body).errorcode; } catch { /* a real JSON file */ }
         if (code === "invalidtoken") throw new LmsError("Sign in to your uni again to carry on.", true);
         if (code) throw new LmsError("Moodle wouldn't open this one.");
      }
      if (response.status !== 200) throw new LmsError("Moodle wouldn't open this one.");
      return kind === "page" ? Buffer.from(pageText(response.body), "utf8") : response.bytes;
   },
};
