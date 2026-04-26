import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import {
  insertPatientSchema,
  insertTherapyRoutineSchema,
  insertTherapySessionSchema,
  insertExerciseSchema,
  insertProgressRecordSchema,
} from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Patients endpoints
  app.get("/api/patients", async (_req, res) => {
    try {
      const patients = await storage.getAllPatients();
      const allSessions = await storage.getAllSessions();
      
      // Enrich patients with last session routine name
      const enrichedPatients = await Promise.all(patients.map(async (patient) => {
        const patientSessions = allSessions
          .filter(s => s.patientId === patient.id)
          .sort((a, b) => new Date(b.scheduledDate).getTime() - new Date(a.scheduledDate).getTime());
        
        const lastSession = patientSessions[0];
        let lastSessionRoutineName;
        
        if (lastSession) {
          const routine = await storage.getRoutine(lastSession.routineId);
          lastSessionRoutineName = routine?.name;
        }
        
        return {
          ...patient,
          lastSessionRoutineName,
        };
      }));
      
      res.json(enrichedPatients);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch patients" });
    }
  });

  app.get("/api/patients/:id", async (req, res) => {
    try {
      const patient = await storage.getPatient(req.params.id);
      if (!patient) {
        return res.status(404).json({ error: "Patient not found" });
      }
      res.json(patient);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch patient" });
    }
  });

  app.post("/api/patients", async (req, res) => {
    try {
      const validatedData = insertPatientSchema.parse(req.body);
      const patient = await storage.createPatient(validatedData);
      res.status(201).json(patient);
    } catch (error) {
      res.status(400).json({ error: "Invalid patient data" });
    }
  });

  app.patch("/api/patients/:id", async (req, res) => {
    try {
      const patient = await storage.updatePatient(req.params.id, req.body);
      if (!patient) {
        return res.status(404).json({ error: "Patient not found" });
      }
      res.json(patient);
    } catch (error) {
      res.status(500).json({ error: "Failed to update patient" });
    }
  });

  app.delete("/api/patients/:id", async (req, res) => {
    try {
      const deleted = await storage.deletePatient(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Patient not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete patient" });
    }
  });

  // Therapy Routines endpoints
  app.get("/api/routines", async (_req, res) => {
    try {
      const routines = await storage.getAllRoutines();
      res.json(routines);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch routines" });
    }
  });

  app.get("/api/routines/:id", async (req, res) => {
    try {
      const routine = await storage.getRoutine(req.params.id);
      if (!routine) {
        return res.status(404).json({ error: "Routine not found" });
      }
      res.json(routine);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch routine" });
    }
  });

  app.get("/api/routines/patient/:patientId", async (req, res) => {
    try {
      const routines = await storage.getRoutinesByPatient(req.params.patientId);
      res.json(routines);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch patient routines" });
    }
  });

  app.post("/api/routines", async (req, res) => {
    try {
      const validatedData = insertTherapyRoutineSchema.parse(req.body);
      const routine = await storage.createRoutine(validatedData);
      res.status(201).json(routine);
    } catch (error) {
      res.status(400).json({ error: "Invalid routine data" });
    }
  });

  app.patch("/api/routines/:id", async (req, res) => {
    try {
      const routine = await storage.updateRoutine(req.params.id, req.body);
      if (!routine) {
        return res.status(404).json({ error: "Routine not found" });
      }
      res.json(routine);
    } catch (error) {
      res.status(500).json({ error: "Failed to update routine" });
    }
  });

  app.delete("/api/routines/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteRoutine(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Routine not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete routine" });
    }
  });

  // Therapy Sessions endpoints
  app.get("/api/sessions", async (_req, res) => {
    try {
      const sessions = await storage.getAllSessions();
      
      // Enrich sessions with routine information
      const enrichedSessions = await Promise.all(sessions.map(async (session) => {
        const routine = await storage.getRoutine(session.routineId);
        return {
          ...session,
          routineName: routine?.name || "Therapy Session",
          exerciseType: routine?.exerciseType || "General Therapy",
        };
      }));
      
      res.json(enrichedSessions);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch sessions" });
    }
  });

  app.get("/api/sessions/patient", async (_req, res) => {
    try {
      // For demo purposes, using patient-1 as the default patient
      const sessions = await storage.getSessionsByPatient("patient-1");
      
      // Enrich sessions with routine information
      const enrichedSessions = await Promise.all(sessions.map(async (session) => {
        const routine = await storage.getRoutine(session.routineId);
        return {
          ...session,
          routineName: routine?.name || "Therapy Session",
          exerciseType: routine?.exerciseType || "General Therapy",
        };
      }));
      
      res.json(enrichedSessions);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch patient sessions" });
    }
  });

  app.get("/api/sessions/patient/:patientId", async (req, res) => {
    try {
      const sessions = await storage.getSessionsByPatient(req.params.patientId);
      res.json(sessions);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch patient sessions" });
    }
  });

  app.get("/api/sessions/routine/:routineId", async (req, res) => {
    try {
      const sessions = await storage.getSessionsByRoutine(req.params.routineId);
      res.json(sessions);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch routine sessions" });
    }
  });

  app.get("/api/sessions/:id", async (req, res) => {
    try {
      const session = await storage.getSession(req.params.id);
      if (!session) {
        return res.status(404).json({ error: "Session not found" });
      }
      res.json(session);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch session" });
    }
  });

  app.post("/api/sessions", async (req, res) => {
    try {
      // Convert scheduledDate string to Date object for validation
      const bodyWithDate = {
        ...req.body,
        scheduledDate: new Date(req.body.scheduledDate)
      };
      const validatedData = insertTherapySessionSchema.parse(bodyWithDate);
      const session = await storage.createSession(validatedData);
      res.status(201).json(session);
    } catch (error) {
      console.error("Session creation error:", error);
      res.status(400).json({ error: "Invalid session data", details: error });
    }
  });

  app.patch("/api/sessions/:id", async (req, res) => {
    try {
      const session = await storage.updateSession(req.params.id, req.body);
      if (!session) {
        return res.status(404).json({ error: "Session not found" });
      }
      res.json(session);
    } catch (error) {
      res.status(500).json({ error: "Failed to update session" });
    }
  });

  app.delete("/api/sessions/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteSession(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Session not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete session" });
    }
  });

  // Exercises endpoints
  app.get("/api/exercises", async (_req, res) => {
    try {
      const exercises = await storage.getAllExercises();
      res.json(exercises);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch exercises" });
    }
  });

  app.get("/api/exercises/:id", async (req, res) => {
    try {
      const exercise = await storage.getExercise(req.params.id);
      if (!exercise) {
        return res.status(404).json({ error: "Exercise not found" });
      }
      res.json(exercise);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch exercise" });
    }
  });

  app.get("/api/exercises/type/:type", async (req, res) => {
    try {
      const exercises = await storage.getExercisesByType(req.params.type);
      res.json(exercises);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch exercises by type" });
    }
  });

  app.post("/api/exercises", async (req, res) => {
    try {
      const validatedData = insertExerciseSchema.parse(req.body);
      const exercise = await storage.createExercise(validatedData);
      res.status(201).json(exercise);
    } catch (error) {
      res.status(400).json({ error: "Invalid exercise data" });
    }
  });

  app.patch("/api/exercises/:id", async (req, res) => {
    try {
      const exercise = await storage.updateExercise(req.params.id, req.body);
      if (!exercise) {
        return res.status(404).json({ error: "Exercise not found" });
      }
      res.json(exercise);
    } catch (error) {
      res.status(500).json({ error: "Failed to update exercise" });
    }
  });

  app.delete("/api/exercises/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteExercise(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Exercise not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete exercise" });
    }
  });

  // Progress Records endpoints
  app.get("/api/progress", async (_req, res) => {
    try {
      // For demo purposes, using patient-1 as the default patient
      const progress = await storage.getProgressByPatient("patient-1");
      res.json(progress);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch progress" });
    }
  });

  app.get("/api/progress/patient/:patientId", async (req, res) => {
    try {
      const progress = await storage.getProgressByPatient(req.params.patientId);
      res.json(progress);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch patient progress" });
    }
  });

  app.post("/api/progress", async (req, res) => {
    try {
      const validatedData = insertProgressRecordSchema.parse(req.body);
      const record = await storage.createProgressRecord(validatedData);
      res.status(201).json(record);
    } catch (error) {
      res.status(400).json({ error: "Invalid progress data" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
