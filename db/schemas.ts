import { boolean, integer, pgTable, serial, text, timestamp, uuid } from "drizzle-orm/pg-core";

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
   studentType: text("student_type").default(""),
   referralChannel: text("referral_channel").default(""),
   createdAt: timestamp("created_at").defaultNow(),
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
   id: serial("id").primaryKey(),
   userid: text("userid"),
   subjectLevel: text("subjectLevel"),
   subject: text("subject"),
   topic: text("topic"),
   score: integer("score_percentage"),
   scorePoints: integer("actual_score_points").default(0),
   createdAt: timestamp("created_at").defaultNow(),
});

export const savedQuizzesTable = pgTable("saved_quizzes", {
   id: uuid("id").defaultRandom().primaryKey(),
   userid: text("userid").notNull(),
   folderId: text("folder_id").notNull().default(""),
   subjectLevel: text("subjectLevel").notNull(),
   subject: text("subject").notNull(),
   topic: text("topic").notNull(),
   score: integer("score").notNull(),
   quizJson: text("quiz_json").notNull(),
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
   noteJson: text("note_json"),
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