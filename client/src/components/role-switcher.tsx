import { useRole } from "@/lib/role-context";
import { Button } from "@/components/ui/button";
import { LogOut } from "lucide-react";
import { useLocation } from "wouter";

export function RoleSwitcher() {
  const { setRole } = useRole();
  const [, navigate] = useLocation();

  const handleSignOut = () => {
    // Clear the role from localStorage
    if (typeof window !== "undefined") {
      localStorage.removeItem("rehabverse-role");
    }
    setRole("therapist"); // Reset to default
    navigate("/"); // Navigate to home/role selection
  };

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={handleSignOut}
      className="gap-2"
      data-testid="button-sign-out"
    >
      <LogOut className="h-4 w-4" />
      <span className="hidden sm:inline">Sign Out</span>
    </Button>
  );
}
