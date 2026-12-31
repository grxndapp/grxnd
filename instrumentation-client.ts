import { reportError } from "@/lib/activity";

// Errors nothing else caught, in the browser. A page that crashes is reported by components/ErrorPage.
const ignored = /ResizeObserver loop|^Script error|AbortError|Load failed|Failed to fetch|NetworkError/i;

window.addEventListener("error", event => {
   // Browser extensions and other sites' scripts throw errors on our pages too.
   if (!event.error || !event.filename.startsWith(window.location.origin)) return;
   if (!ignored.test(String(event.error))) reportError(event.error, "error");
});

window.addEventListener("unhandledrejection", event => {
   if (event.reason instanceof Error && !ignored.test(String(event.reason))) reportError(event.reason, "error");
});
