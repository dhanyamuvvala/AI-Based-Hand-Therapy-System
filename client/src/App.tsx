import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { RoleProvider, useRole } from "@/lib/role-context";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { PatientHeader } from "@/components/patient-header";
import NotFound from "@/pages/not-found";
import HomePage from "@/pages/home";
import SelectRolePage from "@/pages/select-role";
import AuthPage from "@/pages/auth-page";
import TherapistDashboard from "@/pages/therapist-dashboard";
import PatientsPage from "@/pages/patients-page";
import RoutinesPage from "@/pages/routines-page";
import PatientDashboard from "@/pages/patient-dashboard";
import SchedulePage from "@/pages/schedule-page";
import ProgressPage from "@/pages/progress-page";
import SettingsPage from "@/pages/settings-page";
import React from "react";

function TherapistRouter() {
  return (
    <Switch>
      <Route path="/therapist" component={TherapistDashboard} />
      <Route path="/therapist/patients" component={PatientsPage} />
      <Route path="/therapist/routines" component={RoutinesPage} />
      <Route path="/therapist/progress" component={ProgressPage} />
      <Route path="/therapist/settings" component={SettingsPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function PatientRouter() {
  return (
    <Switch>
      <Route path="/patient" component={PatientDashboard} />
      <Route path="/patient/schedule" component={SchedulePage} />
      <Route path="/patient/progress" component={ProgressPage} />
      <Route component={NotFound} />
    </Switch>
  );
}


function AppLayout() {
  const { role } = useRole();

  if (role === "therapist") {
    const style = {
      "--sidebar-width": "16rem",
      "--sidebar-width-icon": "3rem",
    };

    return (
      <SidebarProvider style={style as React.CSSProperties}>
        <div className="flex h-screen w-full">
          <AppSidebar />
          <div className="flex flex-col flex-1 min-w-0">
            <header className="flex items-center justify-between p-4 border-b">
              <SidebarTrigger data-testid="button-sidebar-toggle" />
            </header>
            <main className="flex-1 overflow-auto">
              <TherapistRouter />
            </main>
          </div>
        </div>
      </SidebarProvider>
    );
  }

  return (
    <div className="flex flex-col min-h-screen">
      <PatientHeader />
      <main className="flex-1">
        <PatientRouter />
      </main>
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <RoleProvider>
          <Switch>
            <Route path="/" component={HomePage} />
            <Route path="/select-role" component={SelectRolePage} />
            <Route path="/auth" component={AuthPage} />
            <Route>
              <AppLayout />
            </Route>
          </Switch>
          <Toaster />
        </RoleProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
