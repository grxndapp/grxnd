import { titleCase } from "@/lib/str";

/**
 * Turns the web URL segments (/subject/higher/computer-science, /subject/none/history)
 * into the values the database uses, exactly like the subject pages do.
 */
export function subjectFromParams (level: string, subjectSlug: string) {
   const actualLevel = level === "none" ? "" : level.replaceAll("-", " ");
   const subjectName = subjectSlug.replaceAll("-", " ");
   return {
      subject: titleCase(subjectName),
      subjectLevel: titleCase(actualLevel),
      folderCodeName: `${actualLevel ? actualLevel + " " : ""}${subjectName}`.toLowerCase(),
   };
}
