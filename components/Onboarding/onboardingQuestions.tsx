import { titleCase } from "@/lib/str";
import { subjectTopics } from "@/utils/subjects";
import { ArrowRight } from "lucide-react";
type OnboardingContext = {
   name?: string;
   notSchoolStudent?: boolean;
   subject?: string;
   subjectLevel?: string;
   makeQuiz?: boolean;
};

const subLPolish: Record<string, string> = {
   "advanced_higher": "advancedHigher",
   "higher": "higher",
   "national_5": "national5",
}

export function getOnboardingQuestions ({ name = "there", notSchoolStudent, subject, subjectLevel, makeQuiz }: OnboardingContext = {}) {
   const formatSubject = (subject?: string) => titleCase(`${subject ? subject.replaceAll("_", " ") : ''}`);
   const subjectLevelInfo = subLPolish[`${subjectLevel}` as any]! as any;
   const topics = (subjectTopics as Record<string, Record<string, string[]>>)[subject ?? ""]?.[subjectLevelInfo ?? ""] ?? [];

   return [
      {
         id: "welcome",
         screen: "education",
         type: "single",
         question: `Hi ${name}!`,
         description: "Welcome to Grxnd, let's personalise your experience.",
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
         question: "Where are you studying just now?",
         animation: "student",
         options: [
            { value: "school", label: "High School" },
            { value: "college", label: "College" },
            { value: "university", label: "University" },
            { value: "independent", label: "I'm studying independently" },
         ],
      },
      {
         id: "subject",
         screen: "subject",
         type: "single",
         question: "If one subject could feel easier this week, which would you pick?",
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
         question: `What level of ${formatSubject(subject)}?`,
         animation: "subject",
         options: [
            { value: "advanced_higher", label: "Advanced Higher" },
            { value: "higher", label: "Higher" },
            { value: "national_5", label: "National 5" },
            { value: "other", label: "Other Level" },
         ],
      },
      {
         id: "milestone",
         screen: "milestone",
         type: "single",
         question: `What's the next thing you want to feel ready for in ${formatSubject(subject)}?`,
         animation: "assessment",
         options: [
            { value: "test", label: notSchoolStudent ? "A module test" : "A class test" },
            { value: "practice_exam", label: notSchoolStudent ? "A practice exam" : "A prelim or mock" },
            { value: "final_exam", label: "My final exam" },
            { value: "assignment", label: notSchoolStudent ? "Coursework or a lab report" : "An assignment" },
            { value: "keep_up", label: notSchoolStudent ? "Keeping up with lectures" : "Keeping up with class" },
            { value: "something_other", label: "Something else" },
         ],
      },
      {
         id: "goal",
         screen: "goal",
         type: "single",
         question: `What would a win in ${formatSubject(subject)} look like for you?`,
         animation: "starting",
         options: [
            { value: "pass", label: "Get the pass I need" },
            { value: "target_grade", label: "Hit a particular grade" },
            { value: "confidence", label: "Walk into my next test feeling prepared" },
            { value: "consistency", label: "Keep up without last-minute cramming" },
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
         question: "What's really driving you to do better?",
         animation: "starting",
         options: [
            { value: "future", label: `Getting into my dream ${notSchoolStudent ? "career" : "university"}` },
            { value: "proud", label: "Making myself proud" },
            { value: "family", label: "Making my family proud" },
            { value: "potential", label: "Proving to myself what I'm capable of" },
            { value: "stress", label: "Feeling less stressed about exams" },
            { value: "improvement", label: "Doing better than I did last time" },
         ]
      },
      {
         id: "studyBlocker",
         screen: "blocker",
         type: "single",
         question: "Think about the last time you sat down to study. What tripped you up?",
         animation: "recall",
         options: [
            { value: "starting", label: "I didn't know where to start" },
            { value: "recall", label: "I read it, then I forgot" },
            { value: "application", label: "The notes made sense. The questions didn't." },
            { value: "procrastination", label: "I kept putting it off" },
            { value: "challenge", label: "The questions were too easy" },
            { value: "exploring", label: "Nothing in particular. I'm exploring." },
         ],
      },
      {
         id: "confidence",
         screen: "confidence",
         type: "single",
         question: `If you had a ${formatSubject(subject)} test tomorrow, how would you feel?`,
         animation: "challenge",
         options: [
            { value: "need_help", label: "I'd need help" },
            { value: "can_start", label: "I could try" },
            { value: "confident", label: "Confident" },
         ],
      },
      {
         id: "studyDays",
         screen: "scheduleDays",
         type: "multiple",
         question: `Which days would you actually study ${formatSubject(subject)}?`,
         animation: "week",
         options: [
            { value: "mon", label: "Monday" },
            { value: "tue", label: "Tuesday" },
            { value: "wed", label: "Wednesday" },
            { value: "thu", label: "Thursday" },
            { value: "fri", label: "Friday" },
            { value: "sat", label: "Saturday" },
            { value: "sun", label: "Sunday" },
         ],
         buttonLabel: <>Next <ArrowRight size={20} /></>
      },
      { 
         id: "sessionMinutes",
         screen: "scheduleMinutes",
         type: "single",
         question: `On those days, how much time could you realistically study ${formatSubject(subject)} ?`,
         animation: "timer",
         options: [
            { value: 30, label: "30 minutes" },
            { value: 60, label: "1 hour" },
            { value: 120, label: "2 hours" },
            { value: 180, label: "3 hours" },
            { value: 240, label: "4 hours" },
            { value: 300, label: "5+ hours" },
         ],
      },
      // Only school students get a plan or a quiz at the end, so everyone else finishes on the question above.
      ...(notSchoolStudent ? [] : [{
         id: "activity",
         screen: "firstActivity",
         type: "single",
         question: `Let's tackle ${formatSubject(subject)}. How do you want to start?`,
         animation: "next",
         options: [
            ...((["advanced_higher", "higher", "national_5"].includes(subjectLevel!))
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
         question: makeQuiz ? `Choose a topic` : `Get your plan`,
         animation: "feedback",
         options: [
            ...((makeQuiz && ["advanced_higher", "higher", "national_5"].includes(subjectLevel!))
               ? [ ...topics.slice(0,10).map((val: any) => ({ value: val, label: val })) ]
               : [{ value: "plan", label: "Show me" }]
            )
         ],
      }]),
   ];
}