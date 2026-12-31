import { onboardingEvent, type OnboardingStep } from "@/lib/onboardingSteps";

// Runs in the browser. Tells /api/activity what happened, for /admin/stats. Never throws.

function send (body: object) {
   try {
      // keepalive: still sent if the page is closing or crashing.
      fetch("/api/activity", {
         method: "POST", keepalive: true,
         headers: { "Content-Type": "application/json" },
         body: JSON.stringify(body),
      }).catch(() => {});
   } catch {}
}

export function trackPaywallSeen () {
   send({ event: "paywall_seen" });
}

/** Only which step they got to. Their answers aren't sent. */
export function trackOnboardingStep (step: OnboardingStep) {
   send({ event: onboardingEvent(step) });
}

// The same error often repeats, and one broken page can throw many.
const reported = new Set<string>();

export function reportError (error: unknown, kind: "crash" | "error") {
   const message = (error instanceof Error ? `${error.name}: ${error.message}` : String(error)).slice(0, 1000);
   if (reported.has(message) || reported.size >= 10) return;
   reported.add(message);
   const details = (error instanceof Error ? error.stack ?? "" : "").slice(0, 5000);
   send({ error: { kind, message, page: window.location.pathname, details } });
}
