export const MAX_NAME_LENGTH = 50;

export function cleanUserName (name: string) {
   return name.trim().replace(/\s+/g, " ");
}

/** What's wrong with a name, or null if it's fine. The app has the same rules in src/lib/userName.ts. */
export function userNameProblem (name: string): string | null {
   const cleaned = cleanUserName(name);
   if (!/[\p{L}\p{N}]/u.test(cleaned)) return "Please enter a name";
   if (cleaned.length > MAX_NAME_LENGTH) return `Your name can't be longer than ${MAX_NAME_LENGTH} characters`;
   return null;
}
