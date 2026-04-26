import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Calendar, TrendingUp, Clock } from "lucide-react";
import { StatSkeleton, ListSkeleton } from "@/components/ui/loading-skeleton";
import { ErrorState } from "@/components/ui/error-state";
import type { Patient, TherapySession } from "@shared/schema";
import { format } from "date-fns";

export default function TherapistDashboard() {
  const { data: patients = [], isLoading: patientsLoading, error: patientsError, refetch: refetchPatients } = useQuery<Patient[]>({
    queryKey: ["/api/patients"],
  });

  const { data: sessions = [], isLoading: sessionsLoading, error: sessionsError, refetch: refetchSessions } = useQuery<TherapySession[]>({
    queryKey: ["/api/sessions"],
  });

  const todaySessions = sessions.filter((session) => {
    const today = new Date();
    const sessionDate = new Date(session.scheduledDate);
    return (
      sessionDate.getDate() === today.getDate() &&
      sessionDate.getMonth() === today.getMonth() &&
      sessionDate.getFullYear() === today.getFullYear()
    );
  });

  const activeSessions = todaySessions.filter((s) => s.status === "in-progress" || s.status === "scheduled");
  const completedThisWeek = sessions.filter((s) => {
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    return s.status === "completed" && new Date(s.scheduledDate) > weekAgo;
  }).length;

  const stats = [
    {
      title: "Total Patients",
      value: patients.length,
      icon: Users,
      description: "Active in the system",
      color: "text-blue-600",
    },
    {
      title: "Today's Sessions",
      value: todaySessions.length,
      icon: Calendar,
      description: `${activeSessions.length} active`,
      color: "text-green-600",
    },
    {
      title: "This Week",
      value: completedThisWeek,
      icon: TrendingUp,
      description: "Sessions completed",
      color: "text-purple-600",
    },
    {
      title: "Pending Reviews",
      value: sessions.filter((s) => s.status === "completed" && !s.notes).length,
      icon: Clock,
      description: "Awaiting notes",
      color: "text-orange-600",
    },
  ];

  if (patientsError || sessionsError) {
    return (
      <div className="flex-1 p-6 md:p-8">
        <ErrorState
          title="Failed to load dashboard"
          message="We couldn't load your dashboard data. Please check your connection and try again."
          onRetry={() => {
            refetchPatients();
            refetchSessions();
          }}
        />
      </div>
    );
  }

  return (
    <div className="flex-1 space-y-8 p-6 md:p-8" data-testid="page-therapist-dashboard">
      <div>
        <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-2">
          Welcome back, Dr. Smith
        </h1>
        <p className="text-muted-foreground">
          Here's an overview of your practice today
        </p>
      </div>

      {patientsLoading || sessionsLoading ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <StatSkeleton key={i} />
          ))}
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <Card key={stat.title} className="hover-elevate">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                <stat.icon className={`h-4 w-4 ${stat.color}`} />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid={`stat-${stat.title.toLowerCase().replace(/\s+/g, '-')}`}>
                  {stat.value}
                </div>
                <p className="text-xs text-muted-foreground mt-1">{stat.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-xl">Recent Activity</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {todaySessions.slice(0, 5).map((session, idx) => {
              const sessionPatient = patients.find(p => p.id === session.patientId);
              return (
                <div
                  key={session.id}
                  className="flex items-center justify-between py-3 border-b last:border-0"
                >
                  <div className="flex-1">
                    <p className="font-medium text-sm">
                      {session.routineName || "Therapy Session"} - {sessionPatient?.name || "Patient"}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {format(new Date(session.scheduledDate), "MMM d, yyyy 'at' h:mm a")}
                    </p>
                  </div>
                  <div className={`text-xs font-medium px-2 py-1 rounded ${
                    session.status === "completed"
                      ? "bg-green-100 text-green-700"
                      : session.status === "in-progress"
                      ? "bg-blue-100 text-blue-700"
                      : "bg-gray-100 text-gray-700"
                  }`}>
                    {session.status}
                  </div>
                </div>
              );
            })}
            {todaySessions.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-8">
                No sessions scheduled for today
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
