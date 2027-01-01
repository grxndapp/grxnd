import "server-only";

/** An error with a message that's fine to show to the student. `signedOut` means they have to sign in again. */
export class LmsError extends Error {
   constructor (message: string, public signedOut = false) { super(message); }
}
