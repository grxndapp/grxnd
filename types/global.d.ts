declare module '*.css'

type SubjectTopicsListByLevels = {
   national5: string[];
   higher: string[];
   advancedHigher: string[];
};

type SubjectTopicsList = Record<string, SubjectTopicsListByLevels>;

type User = {
   id: number;
   userid: string;
   name: string;
   email: string;
   password: string;
   oauth_provider: string;
   user_role: "user" | "admin";
   is_subscribed: boolean;
   subscribedAt: Date | null;
   subscriptionEndedAt: Date | null;
   studentType: string;
   onboarded: boolean;
   referralChannel: string;
   stripeCustomerId: string;
   createdAt: Date;
}

type ClientUser = {
   userid: string;
   name: string;
   email: string;
   user_role: "user" | "admin";
   is_subscribed: boolean;
   /** They've had Pro, so they don't get the new subscriber offer again. */
   subscribedBefore: boolean;
   /** The colour of their character. Empty until they pick one. */
   characterColour?: string | null;
}

type UserPersonality = {
   studentType: "school" | "college" | "university" | "independent";
   subject: string | null;
   subjectLevel: string | null;
   goal: "pass" | "target_grade" | "confidence" | "consistency";
   targetGrade: string;
   motivation: "future" | "proud"| "family" | "potential" | "stress" | "improvement";
   studyBlocker: "starting" | "recall" | "application" | "procrastination" | "challenge" | "exploring"; 
   confidence: "need_help" | "can_start" | "confident";
   studyDays: string[];
   sessionMinutes: string;
}

type UserGraphDetails = {
   name: string;
   oauth_provider: string;
   is_subscribed: boolean;
   createdAt: Date;
}

type UserDetails = {
   userid: string;
   name: string;
   email: string;
   oauth_provider: string;
   user_role: "user" | "admin";
   is_subscribed: boolean;
   createdAt: Date;
}

type QuizT = {
   quizId: string;
   noteid: string;
   userid: string;
   subjectLevel: string;
   subject: string;
   topic: string;
   quizJson: string;
   score: number;
   scorePercentage: number;
   scorePoints: number;
   createdAt: Date;
}
type QuizT = quizzesTable.$in

type SavedQuiz = {
   quizId: string;
   noteid: string;
   userid: string;
   subjectLevel: string;
   subject: string;
   topic: string;
   quizJson: string;
   score: number;
   scorePercentage: number;
   scorePoints: number;
   createdAt: Date;
}

type TempQuiz = {
   id: string;
   title: string;
   subject: string;
   quizJson: string;
}

type Note = {
   id: number;
   noteName: string;
   noteType: "summary" | "study",
   folderCodeName: string;
   userid: string;
   noteid: string;
   noteJson: string;
   createdAt: Date;
}

type SubjectFolder = {
   folderId: string;
   userid: string;
   name: string;
}

type Feedback = {
   feedbackId: string;
   userid: string;
   feedback: string;
   resolved: boolean;
   votes: number;
   createdAt: Date;
}

type StudentType = "high-school" | "uni";
type ReferralChannel = "tiktok" | "instagram" | "google" | "chatgpt" | "friends" | "other"

type SolverResponse = {
   question: string;
   answer: string[];
}

type TutorUsage = {
   id: string;
   userid: string;
   imageUrl: string;
   tutorUsageId: string;
   lastTutorResponse: string;
   createdAt: Date;
}

type Note = {
   id: number;
   noteName: string;
   noteType: "summary" | "study",
   folderCodeName: string;
   userid: string;
   noteid: string;
   noteJson: string;
   createdAt: Date;
}

type StudyTask = {
   id: string;
   source: Source;
   type: "notes" | "quiz" | "flashcards" | "fitb";
   minutes: number;
   /** The note, quiz or flashcards made or used for this task. For a failed quiz, the latest try. */
   resourceId: string | null;
   done: boolean;
   score: number | null;

   // Everything below is missing on sessions made before 31 Dec 2026.
   /** check: a quick look at what they know. learn: new topic. improve: fell short last time. recall: due again. exam: exam practice. */
   purpose?: "check" | "learn" | "improve" | "recall" | "exam";
   /** Times the quiz has been handed in. */
   attempts?: number;
   /** They moved on, or passed the topic's quiz without needing this. */
   skipped?: boolean;
   /** A note or set of flashcards they already have on the topic. */
   openId?: string;
   /** Explain it more simply. */
   simple?: boolean;
   /** Quiz settings. */
   questions?: 5 | 10;
   difficult?: boolean;
};

type StudySource = {
   id: string;
   name: string;
};

type UserOnboardingAnswers = {
   id: string;
   userid: string;
   studentType: "school" | "college" | "university" | "independent";
   subject: string;
   subjectLevel: string;
   milestone: "test" | "practice_exam" | "final_exam" | "assignment" | "keep_up" | "something_other";
   goal: "pass" | "target_grade" | "confidence" | "consistency";
   targetGrade: string;
   motivation: "future" | "proud"| "family" | "potential" | "stress" | "improvement";
   studyBlocker: "starting" | "recall" | "application" | "procrastination" | "challenge" | "exploring"; 
   confidence: "need_help" | "can_start" | "confident";
   studyDays: string[];
   sessionMinutes: string;
   activity: "quiz" | "study_plan";
   topic: string;
   quiz: number | null;
   createdAt: Date;
   updatedAt: Date;
}