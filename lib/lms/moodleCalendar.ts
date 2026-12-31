import "server-only";
import { MoodleError, plainText } from "./moodle";
import { publicGet } from "./publicFetch";
import type { MoodleAssignment, MoodleCourse } from "./moodleTypes";

/**
 * The way in when a school has Moodle's app access off. Every student can copy a private calendar
 * link from Moodle, and it lists the dates on their courses. It has no marks, hand-ins or materials.
 */

const EXPORT = "/calendar/export_execute.php";

/** Checks the pasted link belongs to the school's Moodle and keeps only the parts that are needed. */
export function calendarFromLink (link: string, site: string) {
   const wrong = new MoodleError("That isn't a Moodle calendar link. Press Get calendar URL on Moodle and copy the whole link.");
   const text = link.trim().replace(/^webcals?:/i, "https:");
   if (!URL.canParse(text)) throw wrong;

   const url = new URL(text);
   const root = new URL(site);
   if (url.host !== root.host) throw new MoodleError("That link is from a different website to the Moodle you entered.");
   if (!url.pathname.endsWith(EXPORT)) throw wrong;

   const who = new URLSearchParams();
   for (const name of ["userid", "username", "authtoken"]) {
      const value = url.searchParams.get(name);
      if (value) who.set(name, value);
   }
   if (!who.has("authtoken") || !(who.has("userid") || who.has("username"))) throw wrong;
   return who.toString();
}

type CalendarEvent = { id: string; name: string; course: string; at: number };

function readCalendar (text: string): CalendarEvent[] {
   const unescape = (value: string) => value.replace(/\\([\\;,nN])/g, (_, char) => /n/i.test(char) ? " " : char).replace(/\s+/g, " ").trim();
   const events: CalendarEvent[] = [];
   let fields: Record<string, string> | null = null;

   // Long lines are split over several, with the rest starting with a space.
   for (const line of text.replace(/\r?\n[ \t]/g, "").split(/\r?\n/)) {
      if (line === "BEGIN:VEVENT") { fields = {}; continue; }
      if (line === "END:VEVENT") {
         const when = fields?.DTSTART?.match(/^(\d{4})(\d\d)(\d\d)(?:T(\d\d)(\d\d)(\d\d)Z?)?$/);
         if (fields && when) {
            const [year, month, day, hour, minute, second] = when.slice(1).map(part => Number(part ?? 0));
            events.push({
               id: fields.UID ?? "", name: plainText(unescape(fields.SUMMARY ?? "")), course: plainText(unescape(fields.CATEGORIES ?? "")),
               at: Date.UTC(year, month - 1, day, hour, minute, second),
            });
         }
         fields = null;
         continue;
      }
      const parts = fields && line.match(/^([A-Z-]+)(?:;[^:]*)?:(.*)$/);
      if (fields && parts) fields[parts[1]] = parts[2];
   }
   return events;
}

async function download (site: string, who: string, period: string) {
   let response;
   try {
      response = await publicGet(`${site}${EXPORT}?${who}&preset_what=all&preset_time=${period}`);
   } catch {
      throw new MoodleError("Your school's Moodle didn't answer. Try again in a minute.", "noanswer");
   }
   if (response.body.startsWith("BEGIN:VCALENDAR")) return readCalendar(response.body);
   if (/invalid authentication/i.test(response.body)) {
      throw new MoodleError("That calendar link doesn't work any more. Copy a new one from Moodle.", "invalidtoken");
   }
   if (/no export/i.test(response.body)) throw new MoodleError("Your school has turned off calendar links as well, so Grxnd can't connect to its Moodle.");
   throw new MoodleError("Moodle didn't send your calendar. Try again in a minute.");
}

export async function getCalendarWork (site: string, who: string) {
   // "custom" is the furthest ahead a school allows (usually a year). "monthnow" adds the earlier part of this month.
   const [ahead, month] = await Promise.all([download(site, who, "custom"), download(site, who, "monthnow")]);
   const events = [...new Map([...ahead, ...month].map(event => [event.id, event])).values()]
      .filter(event => event.course && !/ (opens|is due to be graded)$/i.test(event.name));

   const courseNames = [...new Set(events.map(event => event.course))].sort((a, b) => a.localeCompare(b));
   const assignments = events.map((event, index): MoodleAssignment => ({
      id: index + 1,
      courseId: courseNames.indexOf(event.course) + 1,
      courseName: event.course,
      name: event.name.replace(/ is due$/i, ""),
      dueAt: event.at,
      handInOnline: false,
      otherDate: !/ (is due|closes|should be completed)$|\bdue\b|deadline/i.test(event.name),
      url: `${site}/calendar/view.php?view=day&time=${Math.floor(event.at / 1000)}`,
   }));
   const courses = courseNames.map((name, index): MoodleCourse => ({
      id: index + 1, name, code: name, endsAt: null,
      assignments: assignments.filter(assignment => assignment.courseId === index + 1).length,
      url: `${site}/my/`,
   }));
   return { courses, assignments };
}
