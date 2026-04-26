import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Patients table
export const patients = pgTable("patients", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  email: text("email").notNull(),
  avatar: text("avatar"),
  assignedTherapiesCount: integer("assigned_therapies_count").notNull().default(0),
  lastSessionDate: timestamp("last_session_date"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Therapy routines table
export const therapyRoutines = pgTable("therapy_routines", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  patientId: varchar("patient_id").notNull(),
  therapistId: varchar("therapist_id").notNull().default("therapist-1"),
  name: text("name").notNull(),
  exerciseType: text("exercise_type").notNull(), // e.g., "Balance Training", "Range of Motion"
  description: text("description"),
  frequency: text("frequency").notNull(), // e.g., "3x per week"
  duration: integer("duration").notNull(), // in minutes
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Therapy sessions table
export const therapySessions = pgTable("therapy_sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  routineId: varchar("routine_id").notNull(),
  patientId: varchar("patient_id").notNull(),
  scheduledDate: timestamp("scheduled_date").notNull(),
  status: text("status").notNull().default("scheduled"), // "scheduled", "completed", "missed", "in-progress"
  completionScore: integer("completion_score"), // 0-100
  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Exercises library table
export const exercises = pgTable("exercises", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  type: text("type").notNull(), // "Balance Training", "Strength", "Range of Motion", etc.
  description: text("description").notNull(),
  thumbnail: text("thumbnail"),
  difficulty: text("difficulty").notNull(), // "easy", "medium", "hard"
  duration: integer("duration").notNull(), // in minutes
});

// Progress tracking table
export const progressRecords = pgTable("progress_records", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  patientId: varchar("patient_id").notNull(),
  date: timestamp("date").notNull(),
  metric: text("metric").notNull(), // "completion_rate", "pain_level", "mobility_score"
  value: integer("value").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Insert schemas
export const insertPatientSchema = createInsertSchema(patients).omit({
  id: true,
  createdAt: true,
});

export const insertTherapyRoutineSchema = createInsertSchema(therapyRoutines).omit({
  id: true,
  createdAt: true,
  therapistId: true,
});

export const insertTherapySessionSchema = createInsertSchema(therapySessions).omit({
  id: true,
  createdAt: true,
});

export const insertExerciseSchema = createInsertSchema(exercises).omit({
  id: true,
});

export const insertProgressRecordSchema = createInsertSchema(progressRecords).omit({
  id: true,
  createdAt: true,
});

// Types
export type Patient = typeof patients.$inferSelect & {
  lastSessionRoutineName?: string;
};
export type InsertPatient = z.infer<typeof insertPatientSchema>;

export type TherapyRoutine = typeof therapyRoutines.$inferSelect;
export type InsertTherapyRoutine = z.infer<typeof insertTherapyRoutineSchema>;

export type TherapySession = typeof therapySessions.$inferSelect & {
  routineName?: string;
  exerciseType?: string;
};
export type InsertTherapySession = z.infer<typeof insertTherapySessionSchema>;

export type Exercise = typeof exercises.$inferSelect;
export type InsertExercise = z.infer<typeof insertExerciseSchema>;

export type ProgressRecord = typeof progressRecords.$inferSelect;
export type InsertProgressRecord = z.infer<typeof insertProgressRecordSchema>;

// Session status type
export type SessionStatus = "scheduled" | "completed" | "missed" | "in-progress";
