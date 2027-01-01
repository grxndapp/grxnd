// Use alongside the existing six studyPersonalities entries.
type Signal = keyof ReturnType<typeof getSignals>;
type Feature = { emoji: string; title: string; description: string };
type BaseProfile = { title: string; emoji: string; animation: string; traits: readonly string[];
   color: string; background: string; description: string; solution: string; features: readonly Feature[] };
type Onboarding = Record<string, unknown>;
type Variant = { when: Signal; title: string; emoji: string; traits: string[]; description: string; solution: string; firstFeature: number;
   /** Said instead of the solution past high school, where nobody gets a plan or topics made for them. */
   pastSchool?: string };

function getSignals(a: Onboarding) {
   const minutes = Number(a.sessionMinutes);
   const weekdays = new Set(["mon", "tue", "wed", "thu", "fri", "sat", "sun"]);
   const days = Array.isArray(a.studyDays) ? new Set(a.studyDays.filter(d => weekdays.has(d))).size : 0;
   return {
      need_help: a.confidence === "need_help", confident: a.confidence === "confident",
      short: minutes > 0 && minutes <= 20, long: minutes >= 60, frequent: days >= 4,
      grade: a.goal === "target_grade", confidence: a.goal === "confidence",
      consistency: a.goal === "consistency", pass: a.goal === "pass",
      uni: a.studentType === "university" || a.studentType === "college", exam: a.milestone === "final_exam",
      family: a.motivation === "family", quiz: a.activity === "quiz", plan: a.activity === "study_plan",
      stem: ["math", "physics", "chemistry", "biology", "computer_science"].includes(String(a.subject)),
   };
}

// Rules run from top to bottom within the student's blocker.
const variants = {
   starting: [
      {
         when: "need_help", title: "The Guided Starter", emoji: "🧭",
         traits: ["Careful","Receptive","Curious"], firstFeature: 2,
         description: "A whole subject can feel like too much to tackle at once.",
         solution: "Open your first topic and ask the Tutor to explain one idea in plain language.",
      },
      {
         when: "short", title: "The Pocket Planner", emoji: "⏱️",
         traits: ["Practical","Focused","Resourceful"], firstFeature: 0,
         description: "You want a clear starting point that fits a short study session.",
         solution: "Pick one topic from today’s plan and spend your first few minutes on that alone.",
      },
      {
         when: "grade", title: "The Target Mapper", emoji: "🗺️",
         traits: ["Purposeful","Organised","Ambitious"], firstFeature: 0,
         description: "You know the grade you want. Choosing the first topic is the harder part.",
         solution: "Start with the first topic in your plan and use its quiz to find your starting score.",
         pastSchool: "Upload one PDF, turn it into notes and take the quiz to find your starting score.",
      },
      {
         when: "uni", title: "The Module Mapper", emoji: "🎓",
         traits: ["Independent","Curious","Methodical"], firstFeature: 1,
         description: "Your starting point is a module full of lecture material.",
         solution: "Upload one lecture document and turn the first idea you want to understand into notes.",
      },
   ],
   recall: [
      {
         when: "exam", title: "The Exam Recaller", emoji: "🎯",
         traits: ["Focused","Reflective","Determined"], firstFeature: 1,
         description: "You want the details to come back to you when an exam question appears.",
         solution: "Try a topic quiz without opening your notes, then revisit the answers you missed.",
      },
      {
         when: "short", title: "The Flashcard Sprinter", emoji: "🃏",
         traits: ["Quick","Focused","Persistent"], firstFeature: 0,
         description: "You’ve set aside short sessions to keep ideas fresh.",
         solution: "Choose one small deck and say each answer before turning the card.",
      },
      {
         when: "frequent", title: "The Daily Recaller", emoji: "🔁",
         traits: ["Steady","Patient","Observant"], firstFeature: 0,
         description: "You’ve made room in your week to revisit what you’ve learnt.",
         solution: "Start each study day with a few cards from an earlier topic.",
      },
      {
         when: "confidence", title: "The Detail Detective", emoji: "🔍",
         traits: ["Precise","Curious","Reflective"], firstFeature: 2,
         description: "You want to trust yourself to remember the little details.",
         solution: "Try a fill-in-the-blank question and see exactly which word or step slipped away.",
      },
   ],
   application: [
      {
         when: "stem", title: "The Method Detective", emoji: "🔬",
         traits: ["Analytical","Patient","Precise"], firstFeature: 0,
         description: "You want to know how to choose a method when a problem looks unfamiliar.",
         solution: "Ask the Tutor why the first step works, then try a similar question yourself.",
      },
      {
         when: "uni", title: "The Theory Tester", emoji: "🧪",
         traits: ["Practical","Curious","Independent"], firstFeature: 0,
         description: "You want to use an idea from a lecture in a fresh situation.",
         solution: "Take one concept from your module notes and ask for a worked example.",
      },
      {
         when: "need_help", title: "The Worked Example Learner", emoji: "🪜",
         traits: ["Thoughtful","Patient","Observant"], firstFeature: 0,
         description: "You want to see how someone gets from the question to the answer.",
         solution: "Walk through one example with the Tutor, then hide the final step and finish it yourself.",
      },
      {
         when: "confident", title: "The Pattern Spotter", emoji: "🧩",
         traits: ["Confident","Analytical","Flexible"], firstFeature: 1,
         description: "You’re ready to see if a familiar method works on a different question.",
         solution: "Try a fresh quiz and explain which clue helped you choose your approach.",
      },
   ],
   procrastination: [
      {
         when: "short", title: "The Five-Minute Starter", emoji: "⚡",
         traits: ["Practical","Adaptable","Quick"], firstFeature: 1,
         description: "A short session feels easier to start when the first move is obvious.",
         solution: "Open one quiz and give the first question five minutes.",
      },
      {
         when: "consistency", title: "The Routine Builder", emoji: "📅",
         traits: ["Steady","Intentional","Patient"], firstFeature: 0,
         description: "You want studying to feel like a regular part of your week.",
         solution: "Use the first task on each study day as your cue to begin.",
      },
      {
         when: "family", title: "The Purposeful Starter", emoji: "💛",
         traits: ["Loyal","Ambitious","Determined"], firstFeature: 0,
         description: "Making your family proud gives you a personal reason to start.",
         solution: "Choose one small task you’d feel good telling someone about today.",
      },
      {
         when: "exam", title: "The Countdown Planner", emoji: "⏳",
         traits: ["Focused","Adaptable","Driven"], firstFeature: 0,
         description: "An upcoming exam gives you a deadline, but today still needs a first step.",
         solution: "Open today’s plan and start its first quiz while the goal is fresh.",
         pastSchool: "Upload the PDF you’ve been putting off and take a short quiz on it today.",
      },
   ],
   challenge: [
      {
         when: "grade", title: "The Grade Chaser", emoji: "🏅",
         traits: ["Ambitious","Focused","Driven"], firstFeature: 1,
         description: "You have a particular grade in mind and want to see how close you are.",
         solution: "Try an unfamiliar topic quiz, then check how the result affects your Exam Ready Score.",
      },
      {
         when: "exam", title: "The Exam Strategist", emoji: "♟️",
         traits: ["Strategic","Analytical","Prepared"], firstFeature: 1,
         description: "You want your final revision sessions to count.",
         solution: "Check your Exam Ready Score and pick one weaker topic to test.",
      },
      {
         when: "long", title: "The Deep Diver", emoji: "🤿",
         traits: ["Patient","Intense","Curious"], firstFeature: 0,
         description: "You’ve set aside enough time to explore a difficult topic in depth.",
         solution: "Work through a challenging quiz and spend the rest of the session unpacking your mistakes.",
      },
      {
         when: "confident", title: "The Challenge Seeker", emoji: "🧗",
         traits: ["Bold","Confident","Curious"], firstFeature: 0,
         description: "You’re comfortable getting started and want a question that makes you think.",
         solution: "Pick a topic you feel good about and test yourself before looking at your notes.",
      },
   ],
   exploring: [
      {
         when: "uni", title: "The Lecture Explorer", emoji: "📚",
         traits: ["Open-minded","Independent","Curious"], firstFeature: 0,
         description: "You’ve got lecture material and want to discover how you learn best from it.",
         solution: "Turn one lecture into notes, then try flashcards on the same topic.",
      },
      {
         when: "quiz", title: "The Quiz Scout", emoji: "🔎",
         traits: ["Experimental","Curious","Hands-on"], firstFeature: 2,
         description: "You’d like to try a question and see where it takes you.",
         solution: "Start a quiz and use the first surprising answer to choose what to explore next.",
      },
      {
         when: "plan", title: "The Route Finder", emoji: "🧭",
         traits: ["Organised","Open-minded","Practical"], firstFeature: 0,
         description: "You want some direction while you explore different ways to study.",
         solution: "Follow the first task in your plan and see which activity you’d choose again.",
      },
      {
         when: "pass", title: "The Essentials Explorer", emoji: "🌿",
         traits: ["Practical","Determined","Focused"], firstFeature: 0,
         description: "Your priority is getting comfortable with the essentials of the subject.",
         solution: "Read one topic summary and test yourself on the main idea.",
      },
   ],
} satisfies Record<string, Variant[]>;

type Family = keyof typeof variants;

export function selectStudyPersonality(answers: Onboarding, base: Record<Family, BaseProfile>) {
   const raw = String(answers.studyBlocker ?? "");
   const family = Object.hasOwn(variants, raw) ? raw as Family : "exploring";
   const profile = base[family];
   const signals = getSignals(answers);
   const variant: Variant | undefined = variants[family].find(v => signals[v.when]);

   if (!variant) return { ...profile, personalityId: family };
   const { when, firstFeature, pastSchool, ...copy } = variant;
   if (pastSchool && answers.studentType !== "school") copy.solution = pastSchool;
   const featured = profile.features[firstFeature];
   const features = featured
      ? [featured, ...profile.features.filter((_, index) => index !== firstFeature)]
      : [...profile.features];

   return { ...profile, ...copy, features, personalityId: family + "." + when };
}