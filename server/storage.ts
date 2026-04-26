import type {
  Patient,
  InsertPatient,
  TherapyRoutine,
  InsertTherapyRoutine,
  TherapySession,
  InsertTherapySession,
  Exercise,
  InsertExercise,
  ProgressRecord,
  InsertProgressRecord,
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Patients
  getAllPatients(): Promise<Patient[]>;
  getPatient(id: string): Promise<Patient | undefined>;
  createPatient(patient: InsertPatient): Promise<Patient>;
  updatePatient(id: string, patient: Partial<Patient>): Promise<Patient | undefined>;
  deletePatient(id: string): Promise<boolean>;

  // Therapy Routines
  getAllRoutines(): Promise<TherapyRoutine[]>;
  getRoutine(id: string): Promise<TherapyRoutine | undefined>;
  getRoutinesByPatient(patientId: string): Promise<TherapyRoutine[]>;
  createRoutine(routine: InsertTherapyRoutine): Promise<TherapyRoutine>;
  updateRoutine(id: string, routine: Partial<TherapyRoutine>): Promise<TherapyRoutine | undefined>;
  deleteRoutine(id: string): Promise<boolean>;

  // Therapy Sessions
  getAllSessions(): Promise<TherapySession[]>;
  getSession(id: string): Promise<TherapySession | undefined>;
  getSessionsByPatient(patientId: string): Promise<TherapySession[]>;
  getSessionsByRoutine(routineId: string): Promise<TherapySession[]>;
  createSession(session: InsertTherapySession): Promise<TherapySession>;
  updateSession(id: string, session: Partial<TherapySession>): Promise<TherapySession | undefined>;
  deleteSession(id: string): Promise<boolean>;

  // Exercises
  getAllExercises(): Promise<Exercise[]>;
  getExercise(id: string): Promise<Exercise | undefined>;
  getExercisesByType(type: string): Promise<Exercise[]>;
  createExercise(exercise: InsertExercise): Promise<Exercise>;
  updateExercise(id: string, exercise: Partial<Exercise>): Promise<Exercise | undefined>;
  deleteExercise(id: string): Promise<boolean>;

  // Progress Records
  getAllProgress(): Promise<ProgressRecord[]>;
  getProgressByPatient(patientId: string): Promise<ProgressRecord[]>;
  createProgressRecord(record: InsertProgressRecord): Promise<ProgressRecord>;
}

export class MemStorage implements IStorage {
  private patients: Map<string, Patient>;
  private routines: Map<string, TherapyRoutine>;
  private sessions: Map<string, TherapySession>;
  private exercises: Map<string, Exercise>;
  private progressRecords: Map<string, ProgressRecord>;

  constructor() {
    this.patients = new Map();
    this.routines = new Map();
    this.sessions = new Map();
    this.exercises = new Map();
    this.progressRecords = new Map();

    this.seedMockData();
  }

  private seedMockData() {
    // Seed Patients
    const mockPatients: Patient[] = [
      {
        id: "patient-1",
        name: "Sarah Johnson",
        email: "sarah.johnson@email.com",
        avatar: null,
        assignedTherapiesCount: 3,
        lastSessionDate: new Date("2025-10-24T10:00:00"),
        createdAt: new Date("2025-09-01T00:00:00"),
      },
      {
        id: "patient-2",
        name: "Michael Chen",
        email: "michael.chen@email.com",
        avatar: null,
        assignedTherapiesCount: 2,
        lastSessionDate: new Date("2025-10-23T14:30:00"),
        createdAt: new Date("2025-09-05T00:00:00"),
      },
      {
        id: "patient-3",
        name: "Emma Davis",
        email: "emma.davis@email.com",
        avatar: null,
        assignedTherapiesCount: 4,
        lastSessionDate: new Date("2025-10-25T09:00:00"),
        createdAt: new Date("2025-09-10T00:00:00"),
      },
      {
        id: "patient-4",
        name: "James Wilson",
        email: "james.wilson@email.com",
        avatar: null,
        assignedTherapiesCount: 1,
        lastSessionDate: new Date("2025-10-22T11:00:00"),
        createdAt: new Date("2025-09-15T00:00:00"),
      },
      {
        id: "patient-5",
        name: "Olivia Martinez",
        email: "olivia.martinez@email.com",
        avatar: null,
        assignedTherapiesCount: 3,
        lastSessionDate: new Date("2025-10-24T15:00:00"),
        createdAt: new Date("2025-09-20T00:00:00"),
      },
      {
        id: "patient-6",
        name: "Lucas Anderson",
        email: "lucas.anderson@email.com",
        avatar: null,
        assignedTherapiesCount: 2,
        lastSessionDate: new Date("2025-10-21T16:00:00"),
        createdAt: new Date("2025-09-25T00:00:00"),
      },
    ];

    mockPatients.forEach((patient) => this.patients.set(patient.id, patient));

    // Seed Exercises
    const mockExercises: Exercise[] = [
      {
        id: "exercise-1",
        name: "Rehab Ninja",
        type: "Hand Therapy",
        description: "Gamified hand therapy exercises to improve dexterity and coordination. Interactive gaming experience for rehabilitation.",
        thumbnail: null,
        difficulty: "hard",
        duration: 30,
      },
      {
        id: "exercise-2",
        name: "Finger Exercise",
        type: "Hand Therapy",
        description: "Targeted finger flexibility and strength training to restore finger mobility and improve fine motor skills",
        thumbnail: null,
        difficulty: "easy",
        duration: 20,
      },
      {
        id: "exercise-3",
        name: "Wrist Circles",
        type: "Hand Therapy",
        description: "Gentle circular wrist movements to improve flexibility and reduce stiffness",
        thumbnail: null,
        difficulty: "easy",
        duration: 15,
      },
      {
        id: "exercise-4",
        name: "Hand Car Game",
        type: "Hand Therapy",
        description: "Drive a virtual car using hand gestures to improve hand-eye coordination, steering control, and fine motor skills through interactive gameplay",
        thumbnail: null,
        difficulty: "medium",
        duration: 25,
      },
      {
        id: "exercise-5",
        name: "Thumb Opposition",
        type: "Hand Therapy",
        description: "Touch your thumb to each fingertip in sequence to improve thumb mobility",
        thumbnail: null,
        difficulty: "medium",
        duration: 15,
      },
      {
        id: "exercise-6",
        name: "Finger Extension",
        type: "Hand Therapy",
        description: "Spread fingers wide apart then bring them together to restore finger mobility",
        thumbnail: null,
        difficulty: "easy",
        duration: 12,
      },
      {
        id: "exercise-7",
        name: "Pinch Grip",
        type: "Hand Therapy",
        description: "Practice pinching exercises with thumb and finger to improve precision grip",
        thumbnail: null,
        difficulty: "easy",
        duration: 10,
      },
      {
        id: "exercise-8",
        name: "Wrist Mobility Drills",
        type: "Hand Therapy",
        description: "Exercises to restore wrist range of motion and reduce stiffness",
        thumbnail: null,
        difficulty: "easy",
        duration: 12,
      },
    ];

    mockExercises.forEach((exercise) => this.exercises.set(exercise.id, exercise));

    // Seed Therapy Routines
    const mockRoutines: TherapyRoutine[] = [
      {
        id: "routine-1",
        patientId: "patient-1",
        therapistId: "therapist-1",
        name: "Rehab Ninja",
        exerciseType: "Hand Therapy",
        description: "Gamified hand therapy exercises to improve dexterity and coordination",
        frequency: "Daily",
        duration: 30,
        createdAt: new Date("2025-10-01T00:00:00"),
      },
      {
        id: "routine-2",
        patientId: "patient-1",
        therapistId: "therapist-1",
        name: "Finger Exercise",
        exerciseType: "Hand Therapy",
        description: "Targeted finger flexibility and strength training",
        frequency: "3x per week",
        duration: 20,
        createdAt: new Date("2025-10-05T00:00:00"),
      },
      {
        id: "routine-3",
        patientId: "patient-2",
        therapistId: "therapist-1",
        name: "Wrist Mobility Routine",
        exerciseType: "Hand Therapy",
        description: "Exercises to restore wrist range of motion and reduce stiffness",
        frequency: "4x per week",
        duration: 25,
        createdAt: new Date("2025-10-10T00:00:00"),
      },
      {
        id: "routine-4",
        patientId: "patient-1",
        therapistId: "therapist-1",
        name: "Hand Car Game",
        exerciseType: "Hand Therapy",
        description: "Drive a virtual car using hand gestures to improve hand-eye coordination and steering control",
        frequency: "Daily",
        duration: 25,
        createdAt: new Date("2025-10-15T00:00:00"),
      },
    ];

    mockRoutines.forEach((routine) => this.routines.set(routine.id, routine));

    // Seed Therapy Sessions
    const now = new Date();
    const mockSessions: TherapySession[] = [
      {
        id: "session-1",
        routineId: "routine-1",
        patientId: "patient-1",
        scheduledDate: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 9, 0),
        status: "scheduled",
        completionScore: null,
        notes: null,
        createdAt: new Date("2025-10-20T00:00:00"),
      },
      {
        id: "session-2",
        routineId: "routine-1",
        patientId: "patient-1",
        scheduledDate: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 14, 30),
        status: "scheduled",
        completionScore: null,
        notes: null,
        createdAt: new Date("2025-10-20T00:00:00"),
      },
      {
        id: "session-3",
        routineId: "routine-2",
        patientId: "patient-1",
        scheduledDate: new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1, 10, 0),
        status: "completed",
        completionScore: 92,
        notes: "Great progress with balance exercises",
        createdAt: new Date("2025-10-19T00:00:00"),
      },
      {
        id: "session-4",
        routineId: "routine-2",
        patientId: "patient-1",
        scheduledDate: new Date(now.getFullYear(), now.getMonth(), now.getDate() - 2, 10, 0),
        status: "completed",
        completionScore: 88,
        notes: "Maintaining steady improvement",
        createdAt: new Date("2025-10-18T00:00:00"),
      },
      {
        id: "session-5",
        routineId: "routine-3",
        patientId: "patient-2",
        scheduledDate: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 11, 0),
        status: "scheduled",
        completionScore: null,
        notes: null,
        createdAt: new Date("2025-10-20T00:00:00"),
      },
      {
        id: "session-6",
        routineId: "routine-1",
        patientId: "patient-1",
        scheduledDate: new Date(now.getFullYear(), now.getMonth(), now.getDate() - 7, 9, 0),
        status: "completed",
        completionScore: 85,
        notes: null,
        createdAt: new Date("2025-10-13T00:00:00"),
      },
      {
        id: "session-7",
        routineId: "routine-1",
        patientId: "patient-1",
        scheduledDate: new Date(now.getFullYear(), now.getMonth(), now.getDate() - 5, 9, 0),
        status: "completed",
        completionScore: 90,
        notes: null,
        createdAt: new Date("2025-10-15T00:00:00"),
      },
      {
        id: "session-8",
        routineId: "routine-4",
        patientId: "patient-1",
        scheduledDate: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 16, 0),
        status: "scheduled",
        completionScore: null,
        notes: null,
        createdAt: new Date("2025-10-20T00:00:00"),
      },
      {
        id: "session-9",
        routineId: "routine-4",
        patientId: "patient-1",
        scheduledDate: new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1, 16, 0),
        status: "completed",
        completionScore: 85,
        notes: "Good progress with steering control",
        createdAt: new Date("2025-10-21T00:00:00"),
      },
    ];

    mockSessions.forEach((session) => this.sessions.set(session.id, session));

    // Seed Progress Records
    const mockProgress: ProgressRecord[] = [
      {
        id: "progress-1",
        patientId: "patient-1",
        date: new Date(now.getFullYear(), now.getMonth(), now.getDate() - 14),
        metric: "completion_rate",
        value: 70,
        createdAt: new Date("2025-10-12T00:00:00"),
      },
      {
        id: "progress-2",
        patientId: "patient-1",
        date: new Date(now.getFullYear(), now.getMonth(), now.getDate() - 10),
        metric: "completion_rate",
        value: 75,
        createdAt: new Date("2025-10-16T00:00:00"),
      },
      {
        id: "progress-3",
        patientId: "patient-1",
        date: new Date(now.getFullYear(), now.getMonth(), now.getDate() - 7),
        metric: "completion_rate",
        value: 82,
        createdAt: new Date("2025-10-19T00:00:00"),
      },
      {
        id: "progress-4",
        patientId: "patient-1",
        date: new Date(now.getFullYear(), now.getMonth(), now.getDate() - 3),
        metric: "completion_rate",
        value: 88,
        createdAt: new Date("2025-10-23T00:00:00"),
      },
      {
        id: "progress-5",
        patientId: "patient-1",
        date: new Date(now.getFullYear(), now.getMonth(), now.getDate()),
        metric: "completion_rate",
        value: 92,
        createdAt: new Date("2025-10-26T00:00:00"),
      },
      {
        id: "progress-6",
        patientId: "patient-1",
        date: new Date(now.getFullYear(), now.getMonth(), now.getDate() - 14),
        metric: "mobility_score",
        value: 65,
        createdAt: new Date("2025-10-12T00:00:00"),
      },
      {
        id: "progress-7",
        patientId: "patient-1",
        date: new Date(now.getFullYear(), now.getMonth(), now.getDate() - 10),
        metric: "mobility_score",
        value: 70,
        createdAt: new Date("2025-10-16T00:00:00"),
      },
      {
        id: "progress-8",
        patientId: "patient-1",
        date: new Date(now.getFullYear(), now.getMonth(), now.getDate() - 7),
        metric: "mobility_score",
        value: 73,
        createdAt: new Date("2025-10-19T00:00:00"),
      },
      {
        id: "progress-9",
        patientId: "patient-1",
        date: new Date(now.getFullYear(), now.getMonth(), now.getDate() - 3),
        metric: "mobility_score",
        value: 78,
        createdAt: new Date("2025-10-23T00:00:00"),
      },
      {
        id: "progress-10",
        patientId: "patient-1",
        date: new Date(now.getFullYear(), now.getMonth(), now.getDate()),
        metric: "mobility_score",
        value: 82,
        createdAt: new Date("2025-10-26T00:00:00"),
      },
    ];

    mockProgress.forEach((record) => this.progressRecords.set(record.id, record));
  }

  // Patients
  async getAllPatients(): Promise<Patient[]> {
    return Array.from(this.patients.values());
  }

  async getPatient(id: string): Promise<Patient | undefined> {
    return this.patients.get(id);
  }

  async createPatient(insertPatient: InsertPatient): Promise<Patient> {
    const id = randomUUID();
    const patient: Patient = {
      ...insertPatient,
      id,
      assignedTherapiesCount: 0,
      lastSessionDate: null,
      createdAt: new Date(),
    };
    this.patients.set(id, patient);
    return patient;
  }

  async updatePatient(id: string, updates: Partial<Patient>): Promise<Patient | undefined> {
    const patient = this.patients.get(id);
    if (!patient) return undefined;

    const updated = { ...patient, ...updates };
    this.patients.set(id, updated);
    return updated;
  }

  async deletePatient(id: string): Promise<boolean> {
    return this.patients.delete(id);
  }

  // Therapy Routines
  async getAllRoutines(): Promise<TherapyRoutine[]> {
    return Array.from(this.routines.values());
  }

  async getRoutine(id: string): Promise<TherapyRoutine | undefined> {
    return this.routines.get(id);
  }

  async getRoutinesByPatient(patientId: string): Promise<TherapyRoutine[]> {
    return Array.from(this.routines.values()).filter((r) => r.patientId === patientId);
  }

  async createRoutine(insertRoutine: InsertTherapyRoutine): Promise<TherapyRoutine> {
    const id = randomUUID();
    const routine: TherapyRoutine = {
      ...insertRoutine,
      id,
      therapistId: "therapist-1",
      createdAt: new Date(),
    };
    this.routines.set(id, routine);
    return routine;
  }

  async updateRoutine(id: string, updates: Partial<TherapyRoutine>): Promise<TherapyRoutine | undefined> {
    const routine = this.routines.get(id);
    if (!routine) return undefined;

    const updated = { ...routine, ...updates };
    this.routines.set(id, updated);
    return updated;
  }

  async deleteRoutine(id: string): Promise<boolean> {
    return this.routines.delete(id);
  }

  // Therapy Sessions
  async getAllSessions(): Promise<TherapySession[]> {
    return Array.from(this.sessions.values());
  }

  async getSession(id: string): Promise<TherapySession | undefined> {
    return this.sessions.get(id);
  }

  async getSessionsByPatient(patientId: string): Promise<TherapySession[]> {
    return Array.from(this.sessions.values()).filter((s) => s.patientId === patientId);
  }

  async getSessionsByRoutine(routineId: string): Promise<TherapySession[]> {
    return Array.from(this.sessions.values()).filter((s) => s.routineId === routineId);
  }

  async createSession(insertSession: InsertTherapySession): Promise<TherapySession> {
    const id = randomUUID();
    const session: TherapySession = {
      ...insertSession,
      id,
      createdAt: new Date(),
    };
    this.sessions.set(id, session);
    return session;
  }

  async updateSession(id: string, updates: Partial<TherapySession>): Promise<TherapySession | undefined> {
    const session = this.sessions.get(id);
    if (!session) return undefined;

    const updated = { ...session, ...updates };
    this.sessions.set(id, updated);
    return updated;
  }

  async deleteSession(id: string): Promise<boolean> {
    return this.sessions.delete(id);
  }

  // Exercises
  async getAllExercises(): Promise<Exercise[]> {
    return Array.from(this.exercises.values());
  }

  async getExercise(id: string): Promise<Exercise | undefined> {
    return this.exercises.get(id);
  }

  async getExercisesByType(type: string): Promise<Exercise[]> {
    return Array.from(this.exercises.values()).filter((e) => e.type === type);
  }

  async createExercise(insertExercise: InsertExercise): Promise<Exercise> {
    const id = randomUUID();
    const exercise: Exercise = { ...insertExercise, id };
    this.exercises.set(id, exercise);
    return exercise;
  }

  async updateExercise(id: string, updates: Partial<Exercise>): Promise<Exercise | undefined> {
    const exercise = this.exercises.get(id);
    if (!exercise) return undefined;

    const updated = { ...exercise, ...updates };
    this.exercises.set(id, updated);
    return updated;
  }

  async deleteExercise(id: string): Promise<boolean> {
    return this.exercises.delete(id);
  }

  // Progress Records
  async getAllProgress(): Promise<ProgressRecord[]> {
    return Array.from(this.progressRecords.values());
  }

  async getProgressByPatient(patientId: string): Promise<ProgressRecord[]> {
    return Array.from(this.progressRecords.values()).filter((p) => p.patientId === patientId);
  }

  async createProgressRecord(insertRecord: InsertProgressRecord): Promise<ProgressRecord> {
    const id = randomUUID();
    const record: ProgressRecord = {
      ...insertRecord,
      id,
      createdAt: new Date(),
    };
    this.progressRecords.set(id, record);
    return record;
  }
}

export const storage = new MemStorage();
