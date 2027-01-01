/** Everything the website and the app both need to know about a student's uni platform. Safe in the browser. */

export type LmsPlatform = "moodle" | "canvas" | "blackboard" | "google_classroom" | "brightspace";

/** `ready` platforms can be connected. Add one by writing its LmsProvider and listing it in lib/lms/providers.ts. */
export const lmsPlatforms: Record<LmsPlatform, { name: string; ready: boolean }> = {
   moodle: { name: "Moodle", ready: true },
   canvas: { name: "Canvas", ready: false },
   blackboard: { name: "Blackboard", ready: false },
   google_classroom: { name: "Google Classroom", ready: false },
   brightspace: { name: "Brightspace", ready: false },
};

export type LmsUni = { id: string; name: string; platform: LmsPlatform; ready: boolean };

/** How the student signs in. password: a username and password form. browser and page: their uni's own sign-in page. */
export type LmsSignIn = {
   connectionId: string;
   siteName: string;
   siteUrl: string;
   password: boolean;
   browser: boolean;
   /** The uni doesn't let apps connect, so Grxnd reads the student's own signed-in page. */
   page: boolean;
   signInUrl: string;
};

export type LmsConnection = {
   id: string;
   platform: LmsPlatform;
   uniId: string | null;
   siteName: string;
   siteUrl: string;
   method: "token" | "page";
   status: "waiting" | "connected" | "signed_out";
   lastSyncedAt: string | null;
   /** They haven't picked which courses to bring in yet. */
   choosing: boolean;
};

export type LmsCourse = {
   id: string;
   connectionId: string;
   externalId: string;
   name: string;
   code: string;
   chosen: boolean | null;
   current: boolean;
   /** Files and pages, not links. */
   materials: number;
   /** Still to be copied from the uni's site by the student's own browser or phone. */
   toBringIn: number;
   /** The subject its notes are saved in, and that subject's page. */
   folder: string;
   subjectPageUrl: string;
};

export type LmsMaterial = {
   id: string;
   externalId: string;
   name: string;
   section: string;
   kind: "file" | "page" | "link";
   url: string;
   /** Grxnd has it, or can fetch it by itself. */
   ready: boolean;
   fileName: string | null;
   problem: string | null;
};

export type LmsOverview = { unis: LmsUni[]; connections: LmsConnection[]; courses: LmsCourse[] };

/** What the reader (lib/lms/moodlePage.ts) or a provider finds on the platform. */
export type ReadMaterial = {
   id: string; name: string; section: string; kind: "file" | "page" | "link"; url: string;
   downloadUrl?: string; fileName?: string; version?: string;
};
export type ReadCourse = {
   id: string; name: string; code: string; url: string;
   startsAt: number | null; endsAt: number | null;
   /** Missing when the course couldn't be opened, so what we already have is kept. */
   materials?: ReadMaterial[];
};

export type LmsWaitingFile = { id: string; externalId: string; name: string; url: string; kind: "file" | "page" };

/** Every request the website and app can make. Handled by lib/lms/service.ts. */
export type LmsRequests = {
   overview: { input: object; output: LmsOverview };
   start: { input: { uniId?: string; address?: string; from: "app" | "website" }; output: LmsSignIn };
   password: { input: { connectionId: string; username: string; password: string }; output: object };
   link: { input: { link: string; connectionId?: string }; output: object };
   saveCourses: { input: { connectionId: string; courses: ReadCourse[] }; output: object };
   choose: { input: { connectionId: string; courseIds: string[] }; output: object };
   refresh: { input: { connectionId: string }; output: object };
   course: { input: { courseId: string }; output: { course: LmsCourse; siteName: string; materials: LmsMaterial[] } };
   waitingFiles: { input: { connectionId: string }; output: { files: LmsWaitingFile[] } };
   /** After the browser or phone has uploaded a file, or couldn't. */
   fileDone: { input: { materialId: string; pathname?: string; fileName?: string; problem?: string }; output: object };
   /** Gets a file ready for the AI, and makes sure its subject exists. */
   prepare: { input: { materialId: string }; output: { pathname: string; fileName: string; name: string } };
   disconnect: { input: { connectionId: string }; output: object };
};
export type LmsAction = keyof LmsRequests;

/** File types the note makers can read, and what Vercel Blob is told they are. */
export const studyFileTypes: Record<string, string> = {
   pdf: "application/pdf",
   docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
   pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
   txt: "text/plain",
};
export const MAX_FILE_BYTES = 20 * 1024 * 1024;
export const fileExtension = (name: string) => name.match(/\.([a-z0-9]+)$/i)?.[1].toLowerCase() ?? "";

/** Why a file can't be studied, or null if it can. The student can still open it on their uni's site. */
export function fileProblem (name: string, bytes: number) {
   if (!studyFileTypes[fileExtension(name)]) return "Grxnd can't study this type of file yet.";
   if (bytes > MAX_FILE_BYTES) return "This file is over 20 MB.";
   return bytes === 0 ? "This file is empty." : null;
}
