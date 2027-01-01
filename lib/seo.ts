import type { Metadata } from "next";

/** The one address search engines should use. grxnd.app without www redirects here. */
export const SITE_URL = "https://www.grxnd.app";
export const SITE_NAME = "Grxnd";
export const HOME_TITLE = "Grxnd: AI Study App for Notes, Quizzes & Study Plans";
export const HOME_DESCRIPTION = "Grxnd turns any subject into a daily study plan, with notes, quizzes, flashcards and step by step help. Use your own notes, or a ready-made course.";

/** The picture shown when someone shares a link to Grxnd. */
export const SHARE_IMAGE = { url: "/og.jpg", width: 1200, height: 630, alt: "Grxnd. Know what to study. Feel exam ready." };

/**
 * Parts of the website that need an account, or are tests. next.config.ts asks search engines not to list them.
 * A new page behind sign in belongs here. Public pages belong in app/sitemap.ts.
 */
export const PRIVATE_SECTIONS = [
   "admin", "api", "backpack", "change-name", "change-password", "comms", "connect", "delete-account",
   "essay-grader", "exam-ready-score", "forgot-password", "giveaway", "grxnd-tutor", "hold-2-unlock", "home",
   "install-ios", "lab-grader", "logout", "moodle-test", "note-maker", "onboarding", "profile", "quiz-maker",
   "settings", "study-plans", "subject",
];

/** Everything a public page needs for Google and for link previews. Leave title out to use the home page title. */
export function pageMetadata ({ title, description, path }: { title?: string, description: string, path: string }): Metadata {
   const fullTitle = title ? `${title} | ${SITE_NAME}` : HOME_TITLE;
   return {
      title: title ?? { absolute: HOME_TITLE },
      description,
      alternates: { canonical: path },
      openGraph: {
         title: fullTitle, description, url: path, siteName: SITE_NAME,
         images: [SHARE_IMAGE], locale: "en_GB", type: "website",
      },
      twitter: { card: "summary_large_image", title: fullTitle, description, images: [SHARE_IMAGE] },
   };
}
