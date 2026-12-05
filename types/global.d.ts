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
   studentType: string;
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
   id: number;
   userid: string;
   subjectLevel: string;
   subject: string;
   topic: string;
   score: number;
   scorePoints: number;
   createdAt: Date;
}
type QuizT = quizzesTable.$in

type SavedQuiz = {
   id: string;
   userid: string;
   subjectLevel: string;
   subject: string;
   topic: string;
   score: number;
   quizJson: string;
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

type TutorResponse = {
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