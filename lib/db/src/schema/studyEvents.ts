import { createInsertSchema } from "drizzle-zod";
import { boolean, index, integer, pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { z } from "zod/v4";

/** One row per concept-card rating. Drives streaks, study time, activity and mastery history. */
export const reviewEventsTable = pgTable(
  "review_events",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    cardId: text("card_id").notNull(),
    subjectId: text("subject_id").notNull(),
    topicId: text("topic_id").notNull(),
    rating: text("rating").notNull(),
    secondsSpent: integer("seconds_spent").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("review_events_created_at_idx").on(table.createdAt)],
);

/** One row per answered English / Urdu practice item. */
export const languageAttemptsTable = pgTable(
  "language_attempts",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    itemId: text("item_id").notNull(),
    subjectId: text("subject_id").notNull(),
    topicId: text("topic_id").notNull(),
    mode: text("mode").notNull(),
    correct: boolean("correct").notNull(),
    secondsSpent: integer("seconds_spent").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("language_attempts_created_at_idx").on(table.createdAt)],
);

export const insertReviewEventSchema = createInsertSchema(reviewEventsTable).omit({ createdAt: true });
export type InsertReviewEvent = z.infer<typeof insertReviewEventSchema>;
export type ReviewEvent = typeof reviewEventsTable.$inferSelect;

export const insertLanguageAttemptSchema = createInsertSchema(languageAttemptsTable).omit({ createdAt: true });
export type InsertLanguageAttempt = z.infer<typeof insertLanguageAttemptSchema>;
export type LanguageAttempt = typeof languageAttemptsTable.$inferSelect;
