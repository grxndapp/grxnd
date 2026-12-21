import { grxndHuntGiveawayTable, studyPlansTable, studySessionsTable, userOnboardingTable } from "@/db/schemas";

export type StudyPlan = typeof studyPlansTable.$inferSelect;
export type NewStudyPlan = typeof studyPlansTable.$inferInsert;

export type StudySession = typeof studySessionsTable.$inferSelect;
export type NewStudySession = typeof studySessionsTable.$inferInsert;

export type UserOnboarding = typeof userOnboardingTable.$inferSelect;
export type NewUserOnboarding = typeof userOnboardingTable.$inferInsert;

export type GrxndHuntUserStatus = typeof grxndHuntGiveawayTable.$inferSelect;