import { createInsertSchema } from "drizzle-zod";
import { integer, pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { z } from "zod/v4";

export const studentDefinitionsTable = pgTable("student_definitions", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  subjectId: text("subject_id").notNull(),
  topicId: text("topic_id").notNull(),
  term: text("term").notNull(),
  definition: text("definition").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertStudentDefinitionSchema = createInsertSchema(
  studentDefinitionsTable,
).omit({ createdAt: true });

export type InsertStudentDefinition = z.infer<typeof insertStudentDefinitionSchema>;
export type StudentDefinition = typeof studentDefinitionsTable.$inferSelect;