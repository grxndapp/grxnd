/** Courses and materials read by lib/lms/moodleReader.ts. While this is a test they stay in this browser. */

export type ImportedItem = { id: number; type: string; name: string; url: string };
export type ImportedCourse = {
   id: number; name: string; code: string; url: string;
   /** Moodle wouldn't open this course, so its materials are missing. */
   failed: boolean;
   sections: { name: string; items: ImportedItem[] }[];
};
export type MoodleImport = { site: string; siteName: string; courses: ImportedCourse[]; readAt: number };

const KEY = "grxnd-moodle-key";
const place = (userid: string) => `grxnd-moodle-import:${userid}`;

/** A secret that only this browser's bookmark button knows. */
export function bookmarkKey () {
   let key = localStorage.getItem(KEY);
   if (!key) {
      key = crypto.randomUUID();
      localStorage.setItem(KEY, key);
   }
   return key;
}

export function loadImport (userid: string): MoodleImport | null {
   try { return JSON.parse(localStorage.getItem(place(userid)) ?? "null"); } catch { return null; }
}

export function saveImport (userid: string, data: MoodleImport) {
   try { localStorage.setItem(place(userid), JSON.stringify(data)); } catch { /* too big to keep, still shown until the tab closes */ }
}

export const forgetImport = (userid: string) => localStorage.removeItem(place(userid));

const text = (value: unknown) => String(value ?? "").slice(0, 500);
const array = (value: unknown): any[] => Array.isArray(value) ? value : [];

/** This came from another website, so only keep what we expect, with links back to that same Moodle. */
export function readImport (data: any, origin: string): MoodleImport | null {
   if (!URL.canParse(data?.site) || new URL(data.site).origin !== origin) return null;
   const ours = (link: unknown) => URL.canParse(String(link)) && new URL(String(link)).origin === origin;

   return {
      site: text(data.site),
      siteName: text(data.siteName) || new URL(data.site).host,
      readAt: Date.now(),
      courses: array(data.courses).filter(course => ours(course?.url)).map(course => ({
         id: Number(course.id), name: text(course.name), code: text(course.code), url: String(course.url), failed: Boolean(course.failed),
         sections: array(course.sections).map(section => ({
            name: text(section?.name),
            items: array(section?.items).filter(item => ours(item?.url)).map(item => ({
               id: Number(item.id), type: text(item.type), name: text(item.name), url: String(item.url),
            })),
         })),
      })),
   };
}
