import type { UsageEvent } from "@/lib/tracking";
import { boolean, date, index, integer, jsonb, pgTable, primaryKey, serial, text, time, timestamp, unique, uuid } from "drizzle-orm/pg-core";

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

/** Every quiz and fill in the blanks handed in for a study plan task, pass or fail. Deleted with its plan. Written by lib/recordStudyTask.ts. */
export const studyTaskAttemptsTable = pgTable("study_task_attempts", {
   id: uuid("id").defaultRandom().primaryKey(),
   planId: uuid("plan_id").notNull().references(() => studyPlansTable.planId, { onDelete: "cascade" }),
   sessionId: uuid("session_id").notNull().references(() => studySessionsTable.id, { onDelete: "cascade" }),
   /** The task's id in the session's tasks. */
   taskId: text("task_id").notNull(),
   topicId: text("topic_id").notNull(),
   type: text("type", { enum: ["quiz", "fitb"] }).notNull(),
   /** 1 for the first try, 2 for the second... */
   attempt: integer("attempt").notNull(),
   score: integer("score").notNull(),
   /** The score the task asked for at the time. */
   needed: integer("needed").notNull(),
   passed: boolean("passed").notNull(),
   resourceId: text("resource_id"),
   createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => [
   unique("study_task_attempts_unique").on(table.sessionId, table.taskId, table.attempt),
   index("study_task_attempts_plan_idx").on(table.planId, table.topicId),
]);

/** What a study plan changed by itself, and why, for the plan page. Deleted with its plan. Written by lib/todayStudyCards.ts. */
export const studyPlanAdjustmentsTable = pgTable("study_plan_adjustments", {
   id: uuid("id").defaultRandom().primaryKey(),
   planId: uuid("plan_id").notNull().references(() => studyPlansTable.planId, { onDelete: "cascade" }),
   day: date("day").notNull(),
   kind: text("kind", { enum: ["missed", "recovery", "more_time"] }).notNull(),
   message: text("message").notNull(),
   createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => [
   unique("study_plan_adjustments_unique").on(table.planId, table.day, table.kind),
]);

export const studyStreaksTable = pgTable("study_streaks", {
   userid: text("userid").primaryKey(),
   currentStreak: integer("current_streak").notNull().default(0),
   longestStreak: integer("longest_streak").notNull().default(0),
   lastStudyDate: date("last_study_date").notNull(),
   createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
   updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

/** The colour each person picked for their character. A separate table, so everything else still works if it's missing. */
export const profileCharactersTable = pgTable("profile_characters", {
   userid: text("userid").primaryKey(),
   colour: text("colour").notNull(),
});

/** Entries from the Grxnd Hunt, which ended on 1 January 2027. Only kept so deleting an account also deletes its entry. */
export const grxndHuntGiveawayTable = pgTable("grxnd_hunt_giveaway", {
   userid: text("userid").primaryKey(),
   triesLeft: integer("tries_left").notNull().default(3),
   answers: text("answers"),
   createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
   updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
   correctAnswerAt: timestamp("correct_at", { withTimezone: true })
});

/** What each user did on each UK day, once per day: opened Grxnd, saw the paywall, reached an onboarding step, and so on. Written by lib/tracking.ts. */
export const usageEventsTable = pgTable("usage_events", {
   userid: text("userid").notNull(),
   platform: text("platform", { enum: ["app", "website"] }).notNull(),
   event: text("event").$type<UsageEvent>().notNull(),
   day: date("day").notNull(),
   createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => [
   primaryKey({ columns: [table.userid, table.platform, table.event, table.day] }),
   index("usage_events_event_day_idx").on(table.event, table.day),
]);

/** Crashes and errors people ran into. Kept for 90 days. Written by lib/tracking.ts. */
export const errorReportsTable = pgTable("error_reports", {
   id: serial("id").primaryKey(),
   userid: text("userid"),
   platform: text("platform", { enum: ["app", "website"] }).notNull(),
   /** crash: the page or app stopped working. error: something failed, but they could carry on. */
   kind: text("kind", { enum: ["crash", "error"] }).notNull(),
   message: text("message").notNull(),
   page: text("page").notNull().default(""),
   details: text("details").notNull().default(""),
   appVersion: text("app_version").notNull().default(""),
   createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => [
   index("error_reports_created_idx").on(table.createdAt),
]);

/** Recent sign-in tries, so passwords can't be guessed. The keys are scrambled. Used by lib/passwordSignIn.ts. */
export const signInAttemptsTable = pgTable("sign_in_attempts", {
   key: text("key").primaryKey(),
   attempts: integer("attempts").notNull(),
   expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
}, (table) => [
   index("sign_in_attempts_expires_idx").on(table.expiresAt),
]);

/** A student's link to their uni's learning platform. Written by lib/lms/service.ts. */
export const lmsConnectionsTable = pgTable("lms_connections", {
   id: uuid("id").defaultRandom().primaryKey(),
   userid: text("userid").notNull(),
   platform: text("platform", { enum: ["moodle", "canvas", "blackboard", "google_classroom", "brightspace"] }).notNull(),
   /** The uni's id in lib/lms/unis.ts. Empty if they typed the address themselves. */
   uniId: text("uni_id"),
   siteUrl: text("site_url").notNull(),
   siteName: text("site_name").notNull(),
   /** token: our server can ask the platform. page: only the student's own signed-in page can. */
   method: text("method", { enum: ["token", "page"] }).notNull(),
   /** waiting: they picked their uni but haven't signed in. signed_out: they need to sign in again. */
   status: text("status", { enum: ["waiting", "connected", "signed_out"] }).default("waiting").notNull(),
   /** Encrypted by lib/lms/secret.ts. Never a password. */
   secret: text("secret"),
   externalUserId: text("external_user_id"),
   /** Proves that a sign-in link came from the sign-in we started. */
   passport: text("passport"),
   lastSyncedAt: timestamp("last_synced_at"),
   createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => [
   unique("lms_connections_unique").on(table.userid, table.platform, table.siteUrl),
]);

export const lmsCoursesTable = pgTable("lms_courses", {
   id: uuid("id").defaultRandom().primaryKey(),
   connectionId: uuid("connection_id").notNull().references(() => lmsConnectionsTable.id, { onDelete: "cascade" }),
   userid: text("userid").notNull(),
   /** The course's id on the uni's platform. */
   externalId: text("external_id").notNull(),
   name: text("name").notNull(),
   code: text("code").notNull().default(""),
   url: text("url").notNull(),
   /** Empty until the student chooses. Only chosen courses show, and only their files are brought in. */
   chosen: boolean("chosen"),
   /** Running now, as far as the platform's dates say. */
   current: boolean("current").notNull().default(true),
}, (table) => [
   unique("lms_courses_unique").on(table.connectionId, table.externalId),
   index("lms_courses_user_idx").on(table.userid),
]);

export const lmsMaterialsTable = pgTable("lms_materials", {
   id: uuid("id").defaultRandom().primaryKey(),
   courseId: uuid("course_id").notNull().references(() => lmsCoursesTable.id, { onDelete: "cascade" }),
   userid: text("userid").notNull(),
   externalId: text("external_id").notNull(),
   name: text("name").notNull(),
   section: text("section").notNull().default(""),
   position: integer("position").notNull().default(0),
   /** page: words written on the platform itself. link: something on another website. */
   kind: text("kind", { enum: ["file", "page", "link"] }).notNull(),
   /** Where to open it on the uni's site. */
   url: text("url").notNull(),
   /** Where our server downloads it from, for token connections. */
   downloadUrl: text("download_url"),
   /** Changes when the lecturer puts up a new version. */
   version: text("version").notNull().default(""),
   /** Our copy in Vercel Blob. Empty until it's been brought in. */
   pathname: text("pathname"),
   fileName: text("file_name"),
   /** Why it can't be brought in, such as a video. It still opens on the uni's site. */
   problem: text("problem"),
}, (table) => [
   unique("lms_materials_unique").on(table.courseId, table.externalId),
]);