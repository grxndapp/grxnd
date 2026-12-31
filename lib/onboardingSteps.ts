// The steps of onboarding, in order, for /admin/stats. The questions' names are their ids in
// components/Onboarding/onboardingQuestions.tsx. The app sends the same names (src/lib/activity.ts).
export const onboardingSteps = {
   welcome: "Welcome",
   studentType: "Where they study",
   subject: "Subject",
   subjectLevel: "Level",
   milestone: "What's coming up",
   goal: "Goal",
   target_grade: "Target grade",
   motivation: "Motivation",
   studyBlocker: "What trips them up",
   confidence: "Confidence",
   studyDays: "Study days",
   sessionMinutes: "Study time",
   activity: "Quiz or plan",
   topic: "Topic, or get the plan",
   quiz: "Quiz (if they picked it)",
   finished: "Finished, saw their results",
   paywall: "Paywall",
} as const;

export type OnboardingStep = keyof typeof onboardingSteps;
export const onboardingStepNames = Object.keys(onboardingSteps) as OnboardingStep[];
export const onboardingEvent = (step: OnboardingStep) => `onboarding_${step}` as const;
