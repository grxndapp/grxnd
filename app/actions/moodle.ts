"use server"
import crypto from "crypto";
import { getCurrentUser } from "@/app/actions/user";
import { MoodleError, findSite, getHandIn, getStudent, getWork, signInPage, tokenFromLink, tokenFromPassword } from "@/lib/lms/moodle";
import { calendarFromLink, getCalendarWork } from "@/lib/lms/moodleCalendar";
import { StartedSignIn, forgetConnection, forgetSignIn, readConnection, readSignIn, saveConnection, saveSignIn } from "@/lib/lms/moodleCookies";
import { MOODLE_LINK_SCHEME, MoodleAssignment, MoodleCourse, MoodleHandIn, MoodleSite } from "@/lib/lms/moodleTypes";

type Result<T> = ({ ok: true } & T) | { ok: false; message: string; disconnected?: boolean };

async function run<T> (work: (userid: string) => Promise<T>): Promise<Result<T>> {
   const user = await getCurrentUser();
   if (!user?.userid) return { ok: false, message: "Sign in to Grxnd first." };
   try {
      return { ok: true, ...await work(user.userid) };
   } catch (error) {
      if (error instanceof MoodleError) {
         const disconnected = ["invalidtoken", "notconnected"].includes(error.code);
         if (disconnected) await forgetConnection();
         return { ok: false, message: error.message, disconnected };
      }
      console.error("Moodle:", error instanceof Error ? error.message : "unknown error");
      return { ok: false, message: "Something went wrong. Try again in a minute." };
   }
}

async function startedSignIn (userid: string) {
   const started = await readSignIn(userid);
   if (!started) throw new MoodleError("That took a little too long. Enter your school's Moodle address again.");
   return started;
}

async function connect ({ userid, site, siteName }: StartedSignIn, token: string) {
   const student = await getStudent(site, token);
   await saveConnection({ userid, site, siteName, token, studentId: student.id, studentName: student.name });
   await forgetSignIn();
   return {};
}

async function connection (userid: string) {
   const saved = await readConnection(userid);
   if (!saved) throw new MoodleError("Your Moodle connection has run out. Connect again to carry on.", "notconnected");
   return saved;
}

export async function findMoodle (address: string): Promise<Result<{ site: MoodleSite; signInUrl: string }>> {
   return run(async (userid) => {
      const site = await findSite(String(address ?? ""));
      const passport = crypto.randomBytes(16).toString("hex");
      await saveSignIn({ userid, site: site.url, siteName: site.name, passport });
      return { site, signInUrl: signInPage(site.url, passport, MOODLE_LINK_SCHEME) };
   });
}

/** The password goes straight to the school's Moodle and isn't saved. (Only `npm run dev` prints it, in your own terminal.) */
export async function connectMoodleWithPassword (username: string, password: string): Promise<Result<{}>> {
   return run(async (userid) => {
      if (!username?.trim() || !password) throw new MoodleError("Enter your Moodle username and password.");
      const started = await startedSignIn(userid);
      return connect(started, await tokenFromPassword(started.site, username.trim(), password));
   });
}

export async function connectMoodleWithLink (link: string): Promise<Result<{}>> {
   return run(async (userid) => {
      const started = await startedSignIn(userid);
      return connect(started, tokenFromLink(String(link ?? ""), started.site, started.passport));
   });
}

/** For schools with app access off: the calendar link any student can copy from Moodle. */
export async function connectMoodleWithCalendar (link: string): Promise<Result<{}>> {
   return run(async (userid) => {
      const { site, siteName } = await startedSignIn(userid);
      const calendar = calendarFromLink(String(link ?? ""), site);
      await getCalendarWork(site, calendar); // makes sure it works before keeping it
      await saveConnection({ userid, site, siteName, calendar });
      await forgetSignIn();
      return {};
   });
}

export async function getMoodleWork (): Promise<Result<{ courses: MoodleCourse[]; assignments: MoodleAssignment[] }>> {
   return run(async (userid) => {
      const saved = await connection(userid);
      if (saved.calendar !== undefined) return getCalendarWork(saved.site, saved.calendar);
      return getWork(saved.site, saved.token, saved.studentId);
   });
}

/** Asked for a few at a time, so a long list doesn't hit the school's Moodle all at once. */
export async function getMoodleHandIns (assignmentIds: number[]): Promise<Result<{ handIns: MoodleHandIn[] }>> {
   return run(async (userid) => {
      const saved = await connection(userid);
      if (saved.calendar !== undefined) return { handIns: [] };
      const { site, token } = saved;
      const ids = (Array.isArray(assignmentIds) ? assignmentIds : []).filter(Number.isInteger).slice(0, 8);
      const answers = await Promise.allSettled(ids.map(id => getHandIn(site, token, id)));
      return { handIns: answers.flatMap(answer => answer.status === "fulfilled" ? [answer.value] : []) };
   });
}

export async function disconnectMoodle () {
   await forgetConnection();
   await forgetSignIn();
}
