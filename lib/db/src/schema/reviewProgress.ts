import { createInsertSchema } from "drizzle-zod";
import { integer, pgTable, real, text, timestamp } from "drizzle-orm/pg-core";
import { z } from "zod/v4";

export const reviewProgressTable = pgTable("review_progress", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  cardId: text("card_id").notNull().unique(),
  rating: text("rating").notNull().default("good"),
  repetitions: integer("repetitions").notNull().default(0),
  easeFactor: real("ease_factor").notNull().default(2.5),
  nextReviewAt: timestamp("next_review_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  reviewedAt: timestamp("reviewed_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const insertReviewProgressSchema = createInsertSchema(
  reviewProgressTable,
);
export type InsertReviewProgress = z.infer<typeof insertReviewProgressSchema>;
export type ReviewProgress = typeof reviewProgressTable.$inferSelect;