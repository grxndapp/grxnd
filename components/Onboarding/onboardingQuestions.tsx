import { titleCase } from "@/lib/str";
import { isPastSchool } from "@/lib/studentType";
import { subjectTopics } from "@/utils/subjects";
import { ArrowRight } from "lucide-react";
type OnboardingContext = {
   name?: string;
   studentType?: string;
   subject?: string;
   subjectLevel?: string;
   makeQuiz?: boolean;
};

const subLPolish: Record<string, string> = {
   "advanced_higher": "advancedHigher",
   "higher": "higher",
   "national_5": "national5",
}

type StudentWords = {
   course: string; courseExample: string;
   module: string; moduleExample: string;
   milestones: { value: string; label: string }[];
   grades: { value: string; label: string }[];
   application: string;
};

// The grades are saved as a to d, which is what study plans use for their pass marks.
const studentWords: Record<string, StudentWords> = {
   university: {
      course: "What do you study?", courseExample: "Nursing",
      module: "Which module do you find hardest?", moduleExample: "Anatomy",
      milestones: [
         { value: "final_exam", label: "An exam" },
         { value: "test", label: "A class test" },
         { value: "assignment", label: "Coursework or a report" },
         { value: "keep_up", label: "Nothing yet, I'm just keeping up" },
      ],
      grades: [
         { value: "a", label: "A First (70% or more)" },
         { value: "b", label: "A 2:1 (60 to 69%)" },
         { value: "c", label: "A 2:2 (50 to 59%)" },
         { value: "d", label: "I just want to pass" },
      ],
      application: "I get the lectures, but not the questions",
   },
   college: {
      course: "What course are you doing?", courseExample: "Business",
      module: "Which class do you find hardest?", moduleExample: "Accounting",
      milestones: [
         { value: "final_exam", label: "An exam" },
         { value: "test", label: "A class test" },
         { value: "assignment", label: "Coursework or a project" },
         { value: "keep_up", label: "Nothing yet, I'm just keeping up" },
      ],
      grades: [
         { value: "a", label: "The top grade" },
         { value: "b", label: "A good grade" },
         { value: "d", label: "I just want to pass" },
      ],
      application: "I get the lessons, but not the questions",
   },
   independent: {
      course: "What are you learning?", courseExample: "Spanish",
      module: "Which part do you want to start with?", moduleExample: "Grammar",
      milestones: [
         { value: "final_exam", label: "An exam" },
         { value: "test", label: "A test" },
         { value: "assignment", label: "A project" },
         { value: "keep_up", label: "Nothing, I'm learning for myself" },
      ],
      grades: [
         { value: "a", label: "The top grade" },
         { value: "b", label: "A good grade" },
         { value: "d", label: "I just want to pass" },
         { value: "none", label: "I'm not being graded" },
      ],
      application: "I get the idea, but not the questions",
   },
};

const weekdays = [
   { value: "mon", label: "Monday" },
   { value: "tue", label: "Tuesday" },
   { value: "wed", label: "Wednesday" },
   { value: "thu", label: "Thursday" },
   { value: "fri", label: "Friday" },
   { value: "sat", label: "Saturday" },
   { value: "sun", label: "Sunday" },
];

const studyTimes = [
   { value: 30, label: "30 minutes" },
   { value: 60, label: "1 hour" },
   { value: 120, label: "2 hours" },
   { value: 180, label: "3 hours" },
   { value: 240, label: "4 hours" },
   { value: 300, label: "5+ hours" },
];

const blockers = (application: string) => [
   { value: "starting", label: "I don't know where to start" },
   { value: "recall", label: "I forget what I read" },
   { value: "application", label: application },
   { value: "procrastination", label: "I keep putting it off" },
   { value: "challenge", label: "It's too easy for me" },
   { value: "exploring", label: "Nothing, I'm just looking around" },
];

const nextLabel = <>Next <ArrowRight size={20} /></>;

export function getOnboardingQuestions ({ name = "there", studentType, subject, subjectLevel, makeQuiz }: OnboardingContext = {}) {
   const formatSubject = (subject?: string) => subject === "math" ? "Maths" : titleCase(`${subject ? subject.replaceAll("_", " ") : ''}`);
   const subjectLevelInfo = subLPolish[`${subjectLevel}` as any]! as any;
   const topics = (subjectTopics as Record<string, Record<string, string[]>>)[subject ?? ""]?.[subjectLevelInfo ?? ""] ?? [];

   const intro = [
      {
         id: "welcome",
         screen: "education",
         type: "single",
         question: `Hi ${name}!`,
         description: "A few quick questions and Grxnd is yours.",
         animation: "welcome",
         options: [{
            value: "go",
            label: <div className="box full dfb align-center justify-center text-center gap-10">
               Let's Go <ArrowRight size={20} />
            </div>
         }],
      },
      {
         id: "studentType",
         screen: "education",
         type: "single",
         question: "Where do you study?",
         animation: "student",
         options: [
            { value: "school", label: "High School" },
            { value: "college", label: "College" },
            { value: "university", label: "University" },
            { value: "independent", label: "I'm learning on my own" },
         ],
      },
   ];

   // Past high school there's no fixed list of subjects or a plan at the end, so they get fewer questions, built around their own module.
   if (isPastSchool(studentType)) {
      const words = studentWords[studentType!] ?? studentWords.university;
      const module = subject || "your studies";

      return [
         ...intro,
         {
            id: "course", screen: "course", type: "text", animation: "student",
            question: words.course,
            placeholder: `e.g. ${words.courseExample}`, options: [], buttonLabel: nextLabel,
         },
         {
            id: "subject", screen: "subject", type: "text", animation: "subject",
            question: words.module,
            description: "We'll set Grxnd up around it.",
            placeholder: `e.g. ${words.moduleExample}`, options: [], buttonLabel: nextLabel,
         },
         {
            id: "milestone", screen: "milestone", type: "single", animation: "assessment",
            question: `What's coming up in ${module}?`,
            options: words.milestones,
         },
         {
            id: "target_grade", screen: "goal", type: "single", animation: "starting",
            question: `What do you want to get in ${module}?`,
            options: words.grades,
         },
         {
            id: "studyBlocker", screen: "blocker", type: "single", animation: "recall",
            question: `What makes ${module} hard?`,
            options: blockers(words.application),
         },
         {
            id: "studyDays", screen: "scheduleDays", type: "multiple", animation: "week",
            question: `Which days can you study ${module}?`,
            options: weekdays, buttonLabel: nextLabel,
         },
         {
            id: "sessionMinutes", screen: "scheduleMinutes", type: "single", animation: "timer",
            question: "How long can you study on those days?",
            options: studyTimes,
         },
      ];
   }

   return [
      ...intro,
      {
         id: "subject",
         screen: "subject",
         type: "single",
         question: "Which subject do you want help with?",
         animation: "subject",
         options: [
            { value: "math", label: "Maths" },
            { value: "english", label: "English" },
            { value: "physics", label: "Physics" },
            { value: "biology", label: "Biology" },
            { value: "chemistry", label: "Chemistry" },
            { value: "computer_science", label: "Computer Science" },
            { value: "administration", label: "Administration" },
         ],
      },
      {
         id: "subjectLevel",
         screen: "subjectLevel",
         type: "single",
         question: `What level of ${formatSubject(subject)} are you doing?`,
         animation: "subject",
         options: [
            { value: "advanced_higher", label: "Advanced Higher" },
            { value: "higher", label: "Higher" },
            { value: "national_5", label: "National 5" },
            { value: "other", label: "Something else" },
         ],
      },
      {
         id: "milestone",
         screen: "milestone",
         type: "single",
         question: `What's coming up next in ${formatSubject(subject)}?`,
         animation: "assessment",
         options: [
            { value: "test", label: "A class test" },
            { value: "practice_exam", label: "A prelim or mock" },
            { value: "final_exam", label: "My final exam" },
            { value: "assignment", label: "An assignment" },
            { value: "keep_up", label: "Nothing yet, I'm just keeping up" },
            { value: "something_other", label: "Something else" },
         ],
      },
      {
         id: "goal",
         screen: "goal",
         type: "single",
         question: `What do you want most in ${formatSubject(subject)}?`,
         animation: "starting",
         options: [
            { value: "pass", label: "To pass" },
            { value: "target_grade", label: "To get a certain grade" },
            { value: "confidence", label: "To feel ready for my next test" },
            { value: "consistency", label: "To stop cramming at the last minute" },
         ],
      },
      {
         id: "target_grade",
         screen: "goal",
         type: "single",
         question: `What grade do you want in ${formatSubject(subject)}?`,
         animation: "starting",
         options: [
            { value: "a", label: "A" },
            { value: "b", label: "B" },
            { value: "c", label: "C" },
         ],
      },
      {
         id: "motivation",
         screen: "motivation",
         type: "single",
         question: "Why do you want to do better?",
         animation: "starting",
         options: [
            { value: "future", label: "To get into the uni I want" },
            { value: "proud", label: "To make myself proud" },
            { value: "family", label: "To make my family proud" },
            { value: "potential", label: "To see what I can do" },
            { value: "stress", label: "To worry less about exams" },
            { value: "improvement", label: "To do better than last time" },
         ]
      },
      {
         id: "studyBlocker",
         screen: "blocker",
         type: "single",
         question: `What makes ${formatSubject(subject)} hard?`,
         animation: "recall",
         options: blockers("I get the notes, but not the questions"),
      },
      {
         id: "confidence",
         screen: "confidence",
         type: "single",
         question: `How ready are you for a ${formatSubject(subject)} test?`,
         animation: "challenge",
         options: [
            { value: "need_help", label: "I'd need help" },
            { value: "can_start", label: "I could try" },
            { value: "confident", label: "I'm ready" },
         ],
      },
      {
         id: "studyDays",
         screen: "scheduleDays",
         type: "multiple",
         question: `Which days can you study ${formatSubject(subject)}?`,
         animation: "week",
         options: weekdays,
         buttonLabel: nextLabel
      },
      { 
         id: "sessionMinutes",
         screen: "scheduleMinutes",
         type: "single",
         question: "How long can you study on those days?",
         animation: "timer",
         options: studyTimes,
      },
      {
         id: "activity",
         screen: "firstActivity",
         type: "single",
         question: "How do you want to start?",
         animation: "next",
         options: [
            ...(topics.length
               ? [{ value: "quiz", label: "Quiz me", description: "Test yourself with 2 quick questions." }]
               : []
            ),
            { value: "study_plan", label: "Plan My Time", description: "Create a structured study plan just for me." },
         ],
      },
      {
         id: "topic",
         screen: "firstActivity",
         type: "single",
         question: makeQuiz ? `Pick a topic` : `Get your plan`,
         animation: "feedback",
         options: [
            ...((makeQuiz && topics.length)
               ? [ ...topics.slice(0,10).map((val: any) => ({ value: val, label: val })) ]
               : [{ value: "plan", label: "Show me" }]
            )
         ],
      },
   ];
}