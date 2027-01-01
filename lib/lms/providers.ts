import "server-only";
import type { LmsPlatform, ReadCourse, ReadMaterial } from "./types";
import { LmsError } from "./errors";
import { moodleProvider } from "./moodleProvider";

export type LmsSite = {
   url: string;
   name: string;
   /** Students can type a username and password. */
   password: boolean;
   /** Students can sign in on the uni's own page and come back with a key. */
   browser: boolean;
   /** Neither of those: only the student's own signed-in page can be read. */
   page: boolean;
};
export type LmsAccess = { site: string; token: string; userId: string };

/**
 * What Grxnd needs from a platform. Everything else (saving, choosing courses, the pages, the app) is shared,
 * so Canvas, Blackboard or Google Classroom only needs one of these, and `ready: true` in lib/lms/types.ts.
 * A platform whose pages are read in the app or browser also needs a reader like lib/lms/moodlePage.ts.
 */
export type LmsProvider = {
   findSite (address: string): Promise<LmsSite>;
   /** The page to open for signing in. `scheme` is where the platform sends the student afterwards. */
   signInUrl (site: LmsSite, passport: string, scheme: string): string;
   tokenFromPassword (site: string, username: string, password: string): Promise<string>;
   /** Null when the link belongs to a different sign-in. */
   tokenFromLink (link: string, site: string, passport: string): string | null;
   userId (site: string, token: string): Promise<string>;
   courses (access: LmsAccess): Promise<ReadCourse[]>;
   materials (access: LmsAccess, courseId: string): Promise<ReadMaterial[]>;
   download (access: LmsAccess, material: { downloadUrl: string; kind: string }): Promise<Buffer>;
};

const providers: Partial<Record<LmsPlatform, LmsProvider>> = { moodle: moodleProvider };

export function providerFor (platform: LmsPlatform) {
   const provider = providers[platform];
   if (!provider) throw new LmsError("Grxnd can't connect to your uni yet. You can still upload your lectures.");
   return provider;
}
