export type MoodleSite = {
   url: string;
   name: string;
   /** Students can type a Moodle username and password. */
   password: boolean;
   /** Students sign in on the school's own page (Microsoft, Google and so on). */
   browser: boolean;
   /** The school has app access off, so only the student's calendar link can work. */
   calendarOnly: boolean;
};

export type MoodleCourse = {
   id: number;
   name: string;
   code: string;
   endsAt: number | null;
   assignments: number;
   url: string;
};

export type MoodleAssignment = {
   id: number;
   courseId: number;
   courseName: string;
   name: string;
   dueAt: number | null;
   handInOnline: boolean;
   /** A date from the calendar that isn't a deadline, like a class or a school event. */
   otherDate?: boolean;
   url: string;
};

export type MoodleHandIn = {
   id: number;
   state: "todo" | "draft" | "submitted" | "marked";
   mark: string | null;
   extendedTo: number | null;
};

export type MoodleConnection = { siteName: string; siteUrl: string; studentName: string; calendarOnly: boolean };

/** Where Moodle sends the student after the school's sign-in page. Browsers only let websites use "web+" names. */
export const MOODLE_LINK_SCHEME = "web+grxnd";
