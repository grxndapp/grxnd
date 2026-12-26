import { boolean, date, index, integer, jsonb, pgTable, serial, text, time, timestamp, unique, uuid } from "drizzle-orm/pg-core";

export const usersTable = pgTable("users", {
   id: serial("id").primaryKey(),
   userid: text("userid"),
   name: text("name"),
   email: text("email"),
   password: text("password"),
   oauth_provider: text("oauth_provider"),
   user_role: text("user_role"),
   stripeCustomerId: text("stripe_customer_id"),
   is_subscribed: boolean("is_subscribed"),
   /** When they started paying for Pro. Empty if they never have (Pro with no date is a gift). */
   subscribedAt: timestamp("subscribed_at"),
   /** When their paid Pro ran out. Empty while they're still paying. */
   subscriptionEndedAt: timestamp("subscription_ended_at"),
   onboarded: boolean("onboarded").default(false),
   studentType: text("student_type").default(""),
   referralChannel: text("referral_channel").default(""),
   createdAt: timestamp("created_at").defaultNow(),
});

export const userOnboardingTable = pgTable("user_onboarding", {
   id: uuid("id").defaultRandom().primaryKey(),
   userid: text("user_id").notNull().unique(),
   studentType: text("student_type", { enum: ["school", "college", "university", "independent"] }).notNull(),
   subject: text("subject"),
   subjectLevel: text("subject_level"),
   milestone: text("milestone", { enum: ["test","practice_exam","final_exam","assignment","keep_up","something_other"] }),
   goal: text("goal", { enum: ["pass","target_grade","confidence","consistency"] }),
   targetGrade: text("target_grade"),
   motivation: text("motivation", { enum: ["future","proud","family","potential","stress","improvement"] }),
   studyBlocker: text("study_blocker", { enum: ["starting", "recall", "application", "procrastination", "challenge", "exploring"] }),
   confidence: text("confidence", { enum: ["need_help", "can_start", "confident"] }),
   studyDays: text("study_days").array().notNull().default([]),
   sessionMinutes: integer("session_minutes"),
   studyTime: text("study_time"),
   activity: text("activity", { enum: ["quiz", "study_plan"] }),
   topic: text("topic"),
   quizScore: integer("quiz_score"),
   createdAt: timestamp("created_at").defaultNow().notNull(),
   updatedAt: timestamp("updated_at").defaultNow().notNull().$onUpdate(() => new Date()),
});

export const feedbackTable = pgTable("feedback", {
   feedbackId: uuid("feedback_id").defaultRandom().primaryKey(),
   userid: text("userid").notNull(),
   feedback: text("feedback").notNull(),
   votes: integer("votes").default(0),
   resolved: boolean("resolved").default(false),
   createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const quizzesTable = pgTable("quizzes", {
   quizId: uuid("quiz_id").primaryKey(),
   noteid: text("noteid"),
   userid: text("userid").notNull(),
   subjectLevel: text("subjectLevel"),
   subject: text("subject"),
   topic: text("topic"),
   quizJson: text("quiz_json"),
   score: integer("score"),
   scorePercentage: integer("score_percentage"),
   scorePoints: integer("actual_score_points").default(0),
   createdAt: timestamp("created_at").defaultNow(),
});

export const flashcardsTable = pgTable("flashcards", {
   flashcardId: uuid("flashcard_id").primaryKey(),
   noteid: text("noteid"),
   userid: text("userid").notNull(),
   subjectInformation: text("subject_information"),
   topic: text("topic"),
   flashcardJson: text("flashcard_json"),
   createdAt: timestamp("created_at").defaultNow(),
});

export const tempQuizzesTable = pgTable("temp_quizzes", {
   id: uuid("id").defaultRandom().primaryKey(),
   quizJson: text("quiz_json").notNull(),
   title: text("title").notNull(),
   subject: text("subject").notNull()
});

export const notesTable = pgTable("notes", {
   id: serial("id").primaryKey(),
   userid: text("userid"),
   noteName: text("note_name").default(""),
   folderCodeName: text("folder_code_name").notNull().default(""),
   noteid: text("noteid"),
   noteType: text("note_type").default("summary"),
   noteJson: text("note_json").notNull(),
   createdAt: timestamp("created_at").defaultNow(),
});

export const subjectFoldersTable = pgTable("folders", {
   folderId: uuid("folder_id").defaultRandom().primaryKey(),
   userid: text("userid").notNull(),
   name: text("name").notNull(),
   createdAt: timestamp("created_at").defaultNow(),
})

export const scoresTable = pgTable("scores", {
   id: serial("id").primaryKey(),
   userid: text("userid"),
   score: integer("score"),
})

export const forgotPasswordTable = pgTable("forgot_password", {
   id: serial("id").primaryKey(),
   userid: text("userid").notNull(),
   forgottenPasswordCode: uuid("code").defaultRandom().notNull(),
   createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const grxndTutorUsageTable = pgTable("grxnd_tutor_usage", {
   id: uuid("id").defaultRandom().primaryKey(),
   userid: text("userid").notNull(),
   imageUrl: text("image_url").notNull(),
   tutorUsageId: text("tutor_usage_id").notNull(),
   lastTutorResponse: text("last_tutor_response").notNull(),
   createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const studyPlansTable = pgTable("study_plans", {
   planId: uuid("id").defaultRandom().primaryKey(),
   userid: text("user_id").notNull(),
   subjectInformation: text("subject_info"),
   subjectType: text("source_type", { enum: ["default", "custom"] }).notNull(),
   selectedIds: jsonb("selected_ids").$type<string[]>(),
   days: integer("days").array().notNull(),
   studyTime: time("study_time").notNull(),
   minutes: integer("minutes").notNull(),
   pace: text("pace", { enum: ["slow", "normal", "fast"] }).default("normal").notNull(),
   blocker: text("blocker"),
   targetGrade: text("target_grade"),
   startDate: date("start_date").defaultNow().notNull(),
   examDate: date("exam_date"),
   reconcileFrom: date("reconcile_from").defaultNow().notNull(),
   active: boolean("active").default(true).notNull(),
   createdAt: timestamp("created_at").defaultNow().notNull(),
   updatedAt: timestamp("updated_at").defaultNow().notNull().$onUpdate(() => new Date()),
}, (table) => [
   index("study_plans_user_idx").on(table.userid, table.active),
   unique("study_plans_user_subject_unique").on(table.userid, table.subjectInformation, table.examDate),
]);

export const studySessionsTable = pgTable("study_sessions", {
   id: uuid("id").defaultRandom().primaryKey(),
   planId: uuid("plan_id").notNull().references(() => studyPlansTable.planId, { onDelete: "cascade" }),
   day: date("day").notNull(),
   status: text("status", {
      enum: [
         "pending", "in_progress", "completed",
         "partial", "missed", "skipped",
      ],
   }).default("pending").notNull(),
   tasks: jsonb("tasks").$type<StudyTask[]>().default([]).notNull(),
   version: integer("version").default(0).notNull(),
   startedAt: timestamp("started_at"),
   completedAt: timestamp("completed_at"),
   extraPointsAwarded: boolean("extra_points_awarded").default(false),
   createdAt: timestamp("created_at").defaultNow().notNull(),
   updatedAt: timestamp("updated_at").defaultNow().notNull().$onUpdate(() => new Date()),
}, (table) => [
   unique("study_sessions_plan_day_unique").on(table.planId, table.day),
]);

export const studyStreaksTable = pgTable("study_streaks", {
   userid: text("userid").primaryKey(),
   currentStreak: integer("current_streak").notNull().default(0),
   longestStreak: integer("longest_streak").notNull().default(0),
   lastStudyDate: date("last_study_date").notNull(),
   createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
   updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const grxndHuntGiveawayTable = pgTable("grxnd_hunt_giveaway", {
   userid: text("userid").primaryKey(),
   triesLeft: integer("tries_left").notNull().default(3),
   answers: text("answers"),
   createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
   updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
   correctAnswerAt: timestamp("correct_at", { withTimezone: true })
});