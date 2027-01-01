// The steps of onboarding, in order, for /admin/stats. The questions' names are their ids in
// components/Onboarding/onboardingQuestions.tsx. The app sends the same names (src/lib/activity.ts).
export const onboardingSteps = {
   welcome: "Welcome",
   studentType: "Where they study",
   course: "Course (not high school)",
   subject: "Subject or module",
   subjectLevel: "Level (high school)",
   milestone: "What's coming up",
   goal: "Goal (high school)",
   target_grade: "Target grade",
   motivation: "Motivation (high school)",
   studyBlocker: "What trips them up",
   confidence: "Confidence (high school)",
   studyDays: "Study days",
   sessionMinutes: "Study time",
   activity: "Quiz or plan (high school)",
   topic: "Topic, or get the plan (high school)",
   quiz: "Quiz (if they picked it)",
   finished: "Finished, saw their results",
   paywall: "Paywall",
} as const;

export type OnboardingStep = keyof typeof onboardingSteps;
export const onboardingStepNames = Object.keys(onboardingSteps) as OnboardingStep[];
export const onboardingEvent = (step: OnboardingStep) => `onboarding_${step}` as const;
