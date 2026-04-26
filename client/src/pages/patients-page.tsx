import { useState } from "react";
import { useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { PatientCard } from "@/components/patient-card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Search, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CardSkeleton } from "@/components/ui/loading-skeleton";
import { ErrorState } from "@/components/ui/error-state";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import type { Patient, TherapySession } from "@shared/schema";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, BarChart, Bar } from "recharts";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect } from "react";

export default function PatientsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [showDetailsDialog, setShowDetailsDialog] = useState(false);
  const [showProgressDialog, setShowProgressDialog] = useState(false);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [newPatientName, setNewPatientName] = useState("");
  const [newPatientEmail, setNewPatientEmail] = useState("");
  
  // Game data states
  const [rehabNinjaData, setRehabNinjaData] = useState<Array<any>>([]);
  const [handCarData, setHandCarData] = useState<Array<any>>([]);
  const [activeSection, setActiveSection] = useState<string>("Rehab Ninja");
  
  // Calculate patient-specific statistics
  const getPatientStats = (patient: Patient) => {
    const patientSessions = allSessions.filter(s => s.patientId === patient.id);
    const completedSessions = patientSessions.filter(s => s.status === "completed");
    const totalSessions = patientSessions.length;
    const completionRate = totalSessions > 0 ? Math.round((completedSessions.length / totalSessions) * 100) : 0;
    const overallProgress = completionRate;
    
    return {
      totalSessions: completedSessions.length,
      completionRate,
      overallProgress
    };
  };
  
  // Load game data when progress dialog opens
  useEffect(() => {
    if (showProgressDialog && selectedPatient) {
      // Load Rehab Ninja data
      const rehabGames = [];
      for (let i = 0; i < 5; i++) {
        const key = `gameData_${i}`;
        const stored = localStorage.getItem(key);
        if (stored) {
          try {
            const data = JSON.parse(stored);
            if (data.gameType === "Rehab Ninja") {
              rehabGames.push(data);
            }
          } catch (e) {
            console.error('Error parsing game data:', e);
          }
        }
      }
      setRehabNinjaData(rehabGames);
      
      // Load Hand Car Game data
      const handCarGames = [];
      for (let i = 0; i < 5; i++) {
        const key = `handCarGameData_${i}`;
        const stored = localStorage.getItem(key);
        if (stored) {
          try {
            const data = JSON.parse(stored);
            handCarGames.push(data);
          } catch (e) {
            console.error('Error parsing hand car game data:', e);
          }
        }
      }
      setHandCarData(handCarGames);
    }
  }, [showProgressDialog, selectedPatient, allSessions]);
  
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: patients = [], isLoading, error, refetch } = useQuery<Patient[]>({
    queryKey: ["/api/patients"],
  });

  const { data: allSessions = [] } = useQuery<TherapySession[]>({
    queryKey: ["/api/sessions"],
  });

  const { data: routines = [] } = useQuery({
    queryKey: ["/api/routines"],
  });

  const addPatientMutation = useMutation({
    mutationFn: async (patient: { name: string; email: string }) => {
      const response = await fetch("/api/patients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patient),
      });
      if (!response.ok) throw new Error("Failed to add patient");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/patients"] });
      toast({
        title: "Patient added!",
        description: "The new patient has been successfully added.",
      });
      setShowAddDialog(false);
      setNewPatientName("");
      setNewPatientEmail("");
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to add patient. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleAddPatient = () => {
    if (!newPatientName.trim() || !newPatientEmail.trim()) {
      toast({
        title: "Invalid input",
        description: "Please provide both name and email.",
        variant: "destructive",
      });
      return;
    }
    addPatientMutation.mutate({
      name: newPatientName,
      email: newPatientEmail,
    });
  };

  const handleViewDetails = (patient: Patient) => {
    setSelectedPatient(patient);
    setShowDetailsDialog(true);
  };

  const handleViewProgress = (patient: Patient) => {
    setSelectedPatient(patient);
    setShowProgressDialog(true);
  };

  const getPatientSessions = (patientId: string) => {
    return allSessions
      .filter((session) => session.patientId === patientId)
      .sort((a, b) => new Date(b.scheduledDate).getTime() - new Date(a.scheduledDate).getTime())
      .slice(0, 10);
  };

  const getRoutineName = (routineId: string) => {
    const routine = routines.find((r: any) => r.id === routineId);
    return routine?.name || "Therapy Session";
  };

  const filteredPatients = patients.filter((patient) =>
    patient.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    patient.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex-1 space-y-8 p-6 md:p-8" data-testid="page-patients">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-2">
            Patients
          </h1>
          <p className="text-muted-foreground">
            Manage your patient roster and therapy assignments
          </p>
        </div>
        <Button 
          className="gap-2" 
          data-testid="button-add-patient"
          onClick={() => setShowAddDialog(true)}
        >
          <Plus className="h-4 w-4" />
          Add Patient
        </Button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          type="search"
          placeholder="Search patients by name or email..."
          className="pl-10"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          data-testid="input-search-patients"
        />
      </div>

      {error ? (
        <ErrorState
          title="Failed to load patients"
          message="We couldn't load your patient list. Please try again."
          onRetry={refetch}
        />
      ) : isLoading ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : filteredPatients.length > 0 ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredPatients.map((patient) => (
            <PatientCard
              key={patient.id}
              patient={patient}
              onViewDetails={() => handleViewDetails(patient)}
              onViewProgress={() => handleViewProgress(patient)}
              onAddRoutine={() => navigate(`/therapist/routines?patient=${patient.id}`)}
            />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mb-4">
            <Search className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="font-semibold text-lg mb-2">No patients found</h3>
          <p className="text-sm text-muted-foreground max-w-sm">
            {searchQuery
              ? "Try adjusting your search criteria"
              : "Get started by adding your first patient"}
          </p>
        </div>
      )}

      {/* View Details Dialog */}
      <Dialog open={showDetailsDialog} onOpenChange={setShowDetailsDialog}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Patient Details - {selectedPatient?.name}</DialogTitle>
            <DialogDescription>
              Last 10 therapy sessions for this patient
            </DialogDescription>
          </DialogHeader>
          
          {selectedPatient && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Email</p>
                  <p className="font-medium">{selectedPatient.email}</p>
                </div>
              </div>

              <div>
                <h3 className="font-semibold mb-3">Recent Sessions</h3>
                <div className="space-y-2">
                  {getPatientSessions(selectedPatient.id).length > 0 ? (
                    getPatientSessions(selectedPatient.id).map((session, index) => (
                      <div
                        key={session.id}
                        className="p-3 border rounded-lg flex items-center justify-between"
                      >
                        <div className="flex-1">
                          <p className="font-medium text-sm">{getRoutineName(session.routineId)}</p>
                          <p className="text-xs text-muted-foreground">
                            {format(new Date(session.scheduledDate), "MMM d, yyyy 'at' h:mm a")}
                          </p>
                        </div>
                        <Badge
                          variant={
                            session.status === "completed"
                              ? "default"
                              : session.status === "in-progress"
                              ? "secondary"
                              : "outline"
                          }
                        >
                          {session.status}
                        </Badge>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-muted-foreground py-4 text-center">
                      No therapy sessions found for this patient
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Add Patient Dialog */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Add New Patient</DialogTitle>
            <DialogDescription>
              Enter the patient's information to add them to your roster
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="patient-name">Full Name</Label>
              <Input
                id="patient-name"
                placeholder="John Doe"
                value={newPatientName}
                onChange={(e) => setNewPatientName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="patient-email">Email Address</Label>
              <Input
                id="patient-email"
                type="email"
                placeholder="john.doe@email.com"
                value={newPatientEmail}
                onChange={(e) => setNewPatientEmail(e.target.value)}
              />
            </div>
          </div>

          <div className="flex gap-3 justify-end mt-6">
            <Button
              variant="outline"
              onClick={() => {
                setShowAddDialog(false);
                setNewPatientName("");
                setNewPatientEmail("");
              }}
            >
              Cancel
            </Button>
            <Button 
              onClick={handleAddPatient}
              disabled={addPatientMutation.isPending}
            >
              {addPatientMutation.isPending ? "Adding..." : "Add Patient"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Progress Dialog */}
      <Dialog open={showProgressDialog} onOpenChange={setShowProgressDialog}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Patient Progress - {selectedPatient?.name}</DialogTitle>
            <DialogDescription>
              Progress overview and statistics for this patient
            </DialogDescription>
          </DialogHeader>
          
          {selectedPatient && (() => {
            const stats = getPatientStats(selectedPatient);
            return (
            <div className="space-y-6">
              {/* Overall Progress */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold">Overall Progress</h3>
                    <span className="font-semibold text-primary">{stats.overallProgress}%</span>
                </div>
                <div className="w-full bg-secondary rounded-full h-3">
                  <div
                    className="bg-primary h-3 rounded-full transition-all duration-300"
                      style={{ width: `${stats.overallProgress}%` }}
                  />
                </div>
              </div>

              {/* Completion Statistics */}
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 border rounded-lg">
                  <p className="text-sm text-muted-foreground mb-1">Sessions Completed</p>
                    <p className="text-2xl font-bold">{stats.totalSessions}</p>
                </div>
                <div className="p-4 border rounded-lg">
                  <p className="text-sm text-muted-foreground mb-1">Completion Rate</p>
                    <p className="text-2xl font-bold text-primary">{stats.completionRate}%</p>
                  </div>
                </div>

              {/* Game Progress Tabs */}
              <div className="border-b">
                <div className="flex gap-4">
                  <button
                    onClick={() => setActiveSection("Rehab Ninja")}
                    className={`px-4 py-2 font-semibold border-b-2 transition-colors ${
                      activeSection === "Rehab Ninja"
                        ? "border-primary text-primary"
                        : "border-transparent text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    🍓 Rehab Ninja
                  </button>
                  <button
                    onClick={() => setActiveSection("Hand Car Game")}
                    className={`px-4 py-2 font-semibold border-b-2 transition-colors ${
                      activeSection === "Hand Car Game"
                        ? "border-primary text-primary"
                        : "border-transparent text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    🚗 Hand Car Game
                  </button>
                </div>
              </div>

              {/* No Game Data Message */}
              {activeSection === "Rehab Ninja" && rehabNinjaData.length === 0 && (
                <div className="p-8 text-center border rounded-lg bg-muted/20">
                  <p className="text-muted-foreground">No Rehab Ninja sessions completed yet</p>
                  <p className="text-sm text-muted-foreground mt-2">Game data will appear here after the patient plays</p>
                </div>
              )}

              {/* Rehab Ninja Graphs */}
              {activeSection === "Rehab Ninja" && rehabNinjaData.length > 0 && (
                <div className="space-y-4">
                  <div className="text-sm text-muted-foreground">
                    {rehabNinjaData.length} game{rehabNinjaData.length > 1 ? 's' : ''} played
                  </div>
                  
                  {/* Reaction Time */}
                  <div className="p-4 border rounded-lg">
                    <h4 className="font-semibold mb-2">Reaction Time Analysis</h4>
                    <ResponsiveContainer width="100%" height={200}>
                      <BarChart data={rehabNinjaData.map((d, idx) => ({session: `Game ${idx + 1}`, avgTime: d.avgReactionTime || 0}))}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="session" tick={{ fontSize: 10 }} />
                        <YAxis tick={{ fontSize: 10 }} />
                        <Tooltip />
                        <Legend />
                        <Bar dataKey="avgTime" fill="#3498db" name="Avg Time (ms)" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>

                  {/* Accuracy */}
                  <div className="p-4 border rounded-lg">
                    <h4 className="font-semibold mb-2">Accuracy Trend</h4>
                    <ResponsiveContainer width="100%" height={200}>
                      <LineChart data={rehabNinjaData.map((d, idx) => ({session: `G${idx + 1}`, accuracy: d.accuracy || 0}))}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="session" tick={{ fontSize: 10 }} />
                        <YAxis tick={{ fontSize: 10 }} />
                        <Tooltip />
                        <Legend />
                        <Line type="monotone" dataKey="accuracy" stroke="#2ecc71" strokeWidth={2} dot={{ r: 3 }} name="Accuracy (%)" />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}

              {/* No Game Data Message */}
              {activeSection === "Hand Car Game" && handCarData.length === 0 && (
                <div className="p-8 text-center border rounded-lg bg-muted/20">
                  <p className="text-muted-foreground">No Hand Car Game sessions completed yet</p>
                  <p className="text-sm text-muted-foreground mt-2">Game data will appear here after the patient plays</p>
                </div>
              )}

              {/* Hand Car Game Graphs */}
              {activeSection === "Hand Car Game" && handCarData.length > 0 && (
                <div className="space-y-4">
                  <div className="text-sm text-muted-foreground">
                    {handCarData.length} game{handCarData.length > 1 ? 's' : ''} played
                  </div>
                  
                  {/* Accuracy vs Collisions */}
                  <div className="p-4 border rounded-lg">
                    <h4 className="font-semibold mb-2">Accuracy vs Collisions</h4>
                    <ResponsiveContainer width="100%" height={200}>
                      <BarChart data={handCarData.map((d, idx) => ({session: `Game ${idx + 1}`, accuracy: d.accuracy || 0, collisions: d.collisions || 0}))}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="session" tick={{ fontSize: 10 }} />
                        <YAxis yAxisId="left" tick={{ fontSize: 10 }} />
                        <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 10 }} />
                        <Tooltip />
                        <Legend />
                        <Bar yAxisId="left" dataKey="accuracy" fill="#2ecc71" name="Accuracy (%)" />
                        <Bar yAxisId="right" dataKey="collisions" fill="#e74c3c" name="Collisions" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>

                  {/* Reaction Time Trend */}
                  <div className="p-4 border rounded-lg">
                    <h4 className="font-semibold mb-2">Reaction Time Trend</h4>
                    <ResponsiveContainer width="100%" height={200}>
                      <LineChart data={handCarData.map((d, idx) => ({session: `G${idx + 1}`, avgTime: d.avgReactionTime || 0}))}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="session" tick={{ fontSize: 10 }} />
                        <YAxis tick={{ fontSize: 10 }} />
                        <Tooltip />
                        <Legend />
                        <Line type="monotone" dataKey="avgTime" stroke="#3498db" strokeWidth={2} dot={{ r: 3 }} name="Avg Time (ms)" />
                      </LineChart>
                    </ResponsiveContainer>
                      </div>

                  {/* Path Stability Graph */}
                  <div className="p-4 border rounded-lg">
                    <h4 className="font-semibold mb-2">Path Stability Graph - Latest Session</h4>
                    <ResponsiveContainer width="100%" height={200}>
                      {handCarData.length > 0 && handCarData[0].deviations ? (
                        <LineChart data={handCarData[0].deviations.map((dev: number, idx: number) => ({index: idx + 1, deviation: dev}))}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="index" tick={{ fontSize: 10 }} />
                          <YAxis tick={{ fontSize: 10 }} />
                          <Tooltip />
                          <Legend />
                          <Line type="monotone" dataKey="deviation" stroke="#9b59b6" strokeWidth={2} dot={{ r: 3 }} name="Path Deviation (pixels)" />
                        </LineChart>
                      ) : (
                        <LineChart data={[{index: 1, deviation: 0}]}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="index" tick={{ fontSize: 10 }} />
                          <YAxis tick={{ fontSize: 10 }} />
                          <Tooltip />
                          <Legend />
                          <Line type="monotone" dataKey="deviation" stroke="#9b59b6" strokeWidth={2} dot={{ r: 3 }} name="Path Deviation (pixels)" />
                        </LineChart>
                      )}
                    </ResponsiveContainer>
                    </div>
                </div>
              )}
              </div>
            );
          })()}
        </DialogContent>
      </Dialog>
    </div>
  );
}
