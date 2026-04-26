import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ExerciseCard } from "@/components/exercise-card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Search, Save, Users } from "lucide-react";
import { CardSkeleton } from "@/components/ui/loading-skeleton";
import { ErrorState } from "@/components/ui/error-state";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import type { Exercise, Patient, TherapySession } from "@shared/schema";

export default function RoutinesPage() {
  const [location] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedExercises, setSelectedExercises] = useState<string[]>([]);
  const [showPatientDialog, setShowPatientDialog] = useState(false);
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedTime, setSelectedTime] = useState("10:00");
  const [preSelectedPatient, setPreSelectedPatient] = useState<Patient | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: exercises = [], isLoading, error, refetch } = useQuery<Exercise[]>({
    queryKey: ["/api/exercises"],
  });

  const { data: patients = [] } = useQuery<Patient[]>({
    queryKey: ["/api/patients"],
  });

  // Check if patient is pre-selected from URL
  useEffect(() => {
    // Get patient ID from URL search params
    const urlParams = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : new URLSearchParams();
    const urlPatientId = urlParams.get('patient');
    
    if (urlPatientId) {
      // If we have a patient ID from URL and patients are loaded
      if (patients.length > 0) {
        const patient = patients.find(p => p.id === urlPatientId);
        if (patient && (!preSelectedPatient || preSelectedPatient.id !== urlPatientId)) {
          setPreSelectedPatient(patient);
          setSelectedPatientId(urlPatientId);
        }
      }
    } else {
      // Reset if no patient in URL
      if (preSelectedPatient) {
        setPreSelectedPatient(null);
        setSelectedPatientId(null);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location, patients]);

  const filteredExercises = exercises.filter(
    (exercise) =>
      exercise.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      exercise.type.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const toggleExercise = (exerciseId: string) => {
    setSelectedExercises((prev) =>
      prev.includes(exerciseId)
        ? prev.filter((id) => id !== exerciseId)
        : [...prev, exerciseId]
    );
  };

  const handleSaveRoutine = () => {
    if (selectedExercises.length === 0) {
      toast({
        title: "No exercises selected",
        description: "Please select at least one exercise to create a routine.",
        variant: "destructive",
      });
      return;
    }
    
    // Always open dialog - it will show/hide patient selection based on preSelectedPatient
    setShowPatientDialog(true);
  };

  const handleAssignRoutine = async () => {
    const patientId = selectedPatientId || (preSelectedPatient?.id);
    if (!patientId) {
      toast({
        title: "Please select a patient",
        description: "You must select a patient to assign this routine.",
        variant: "destructive",
      });
      return;
    }

    const selectedPatient = patients.find((p) => p.id === patientId);
    const firstExercise = exercises.find((e) => selectedExercises.includes(e.id));
    
    try {
      // Create the routine
      const routineResponse = await fetch("/api/routines", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patientId: patientId,
          therapistId: "therapist-1",
          name: `${firstExercise?.name || "Custom"} Routine`,
          exerciseType: firstExercise?.type || "Hand Therapy",
          description: `Custom routine with ${selectedExercises.length} exercise(s)`,
          frequency: "Daily",
          duration: exercises
            .filter((e) => selectedExercises.includes(e.id))
            .reduce((total, e) => total + e.duration, 0),
        }),
      });

      if (routineResponse.ok) {
        const routine = await routineResponse.json();

        // Create a session for the selected date and time
        const [hours, minutes] = selectedTime.split(':').map(Number);
        const scheduledDate = new Date(selectedDate);
        scheduledDate.setHours(hours, minutes, 0, 0);

        const sessionResponse = await fetch("/api/sessions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            routineId: routine.id,
            patientId: patientId,
            scheduledDate: scheduledDate.toISOString(),
            status: "scheduled",
          }),
        });

        const formattedDate = format(scheduledDate, "MMM d, yyyy 'at' h:mm a");
        
        // Invalidate queries to refresh patient dashboard
        await queryClient.invalidateQueries({ queryKey: ["/api/sessions"] });
        await queryClient.invalidateQueries({ queryKey: ["/api/sessions/patient"] });
        
        if (sessionResponse.ok) {
          toast({
            title: "Routine assigned!",
            description: `Successfully assigned routine to ${selectedPatient?.name}. Session scheduled for ${formattedDate}.`,
          });
        } else {
          toast({
            title: "Routine created!",
            description: `Successfully assigned routine to ${selectedPatient?.name}.`,
          });
        }
        
        setSelectedExercises([]);
        setShowPatientDialog(false);
        setSelectedPatientId(null);
      } else {
        throw new Error("Failed to create routine");
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create routine. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="flex-1 space-y-8 p-6 md:p-8" data-testid="page-routines">
      <div>
        <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-2">
          Therapy Routines
        </h1>
        <p className="text-muted-foreground">
          Build custom therapy routines from exercise library
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search exercises by name or type..."
              className="pl-10"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              data-testid="input-search-exercises"
            />
          </div>

          {error ? (
            <ErrorState
              title="Failed to load exercises"
              message="We couldn't load the exercise library. Please try again."
              onRetry={refetch}
            />
          ) : isLoading ? (
            <div className="grid gap-4 sm:grid-cols-2">
              {[1, 2, 3, 4].map((i) => (
                <CardSkeleton key={i} />
              ))}
            </div>
          ) : filteredExercises.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2">
              {filteredExercises.map((exercise) => (
                <ExerciseCard
                  key={exercise.id}
                  exercise={exercise}
                  onAdd={() => toggleExercise(exercise.id)}
                  isSelected={selectedExercises.includes(exercise.id)}
                />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mb-4">
                <Search className="h-8 w-8 text-muted-foreground" />
              </div>
              <h3 className="font-semibold text-lg mb-2">No exercises found</h3>
              <p className="text-sm text-muted-foreground">
                Try adjusting your search criteria
              </p>
            </div>
          )}
        </div>

        <div className="lg:col-span-1">
          <Card className="sticky top-6">
            <CardHeader>
              <CardTitle className="text-xl">Selected Exercises</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {selectedExercises.length > 0 ? (
                <>
                  <div className="space-y-2 max-h-96 overflow-y-auto">
                    {selectedExercises.map((id) => {
                      const exercise = exercises.find((e) => e.id === id);
                      if (!exercise) return null;
                      return (
                        <div
                          key={id}
                          className="p-3 border rounded-lg flex items-center justify-between gap-2"
                        >
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-sm truncate">{exercise.name}</p>
                            <p className="text-xs text-muted-foreground">{exercise.type}</p>
                          </div>
                          <button
                            onClick={() => toggleExercise(id)}
                            className="text-xs text-destructive hover:underline"
                          >
                            Remove
                          </button>
                        </div>
                      );
                    })}
                  </div>
                  <Button 
                    className="w-full gap-2" 
                    data-testid="button-save-routine"
                    onClick={handleSaveRoutine}
                  >
                    <Save className="h-4 w-4" />
                    Assign Routine ({selectedExercises.length} {selectedExercises.length === 1 ? 'exercise' : 'exercises'})
                  </Button>
                </>
              ) : (
                <p className="text-sm text-muted-foreground text-center py-8">
                  No exercises selected yet. Add exercises from the library to build your
                  routine.
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Patient Selection Dialog */}
      <Dialog open={showPatientDialog} onOpenChange={setShowPatientDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{preSelectedPatient ? `Schedule Routine for ${preSelectedPatient.name}` : "Assign Routine to Patient"}</DialogTitle>
            <DialogDescription>
              {preSelectedPatient 
                ? `Select date and time for this routine with ${selectedExercises.length} exercise(s).` 
                : `Select a patient and schedule date for this routine with ${selectedExercises.length} exercise(s).`}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            {/* Patient Selection - only show if not pre-selected */}
            {!preSelectedPatient && (
              <div>
                <Label htmlFor="patient-select" className="mb-2 block">
                  Select Patient
                </Label>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {patients.map((patient) => (
                    <button
                      key={patient.id}
                      onClick={() => setSelectedPatientId(patient.id)}
                      className={`w-full p-3 border rounded-lg text-left transition-all hover:border-primary ${
                        selectedPatientId === patient.id
                          ? "border-primary bg-primary/5"
                          : "border-gray-200"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold text-sm">
                          {patient.name
                            .split(" ")
                            .map((n) => n[0])
                            .join("")
                            .toUpperCase()
                            .slice(0, 2)}
                        </div>
                        <div className="flex-1">
                          <p className="font-semibold text-sm">{patient.name}</p>
                          <p className="text-xs text-muted-foreground">{patient.email}</p>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Date and Time Selection */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="session-date">Session Date</Label>
                <Input
                  id="session-date"
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="session-time">Session Time</Label>
                <Input
                  id="session-time"
                  type="time"
                  value={selectedTime}
                  onChange={(e) => setSelectedTime(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="flex gap-3 justify-end mt-4">
            <Button
              variant="outline"
              onClick={() => {
                setShowPatientDialog(false);
                if (!preSelectedPatient) {
                  setSelectedPatientId(null);
                }
              }}
            >
              Cancel
            </Button>
            <Button onClick={handleAssignRoutine} disabled={(!selectedPatientId && !preSelectedPatient)}>
              <Users className="h-4 w-4 mr-2" />
              {preSelectedPatient ? "Schedule" : "Assign to Patient"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
