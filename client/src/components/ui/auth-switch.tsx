import { cn } from "@/lib/utils";
import { Button } from "./button";
import { LogIn, UserPlus } from "lucide-react";

interface AuthSwitchProps {
  currentMode: "login" | "signup";
  onModeChange: (mode: "login" | "signup") => void;
  className?: string;
}

export function AuthSwitch({ currentMode, onModeChange, className }: AuthSwitchProps) {
  return (
    <div className={cn("flex items-center gap-2 p-1 bg-gray-100 rounded-xl", className)}>
      <Button
        variant={currentMode === "login" ? "default" : "ghost"}
        size="sm"
        onClick={() => onModeChange("login")}
        className={cn(
          "flex-1 gap-2 rounded-lg transition-all duration-200",
          currentMode === "login"
            ? "bg-gradient-to-r from-[#14b8a6] to-[#0d9488] hover:from-[#0d9488] hover:to-[#14b8a6] shadow-md"
            : "hover:bg-gray-200"
        )}
      >
        <LogIn className="h-4 w-4" />
        <span>Login</span>
      </Button>
      <Button
        variant={currentMode === "signup" ? "default" : "ghost"}
        size="sm"
        onClick={() => onModeChange("signup")}
        className={cn(
          "flex-1 gap-2 rounded-lg transition-all duration-200",
          currentMode === "signup"
            ? "bg-gradient-to-r from-[#14b8a6] to-[#0d9488] hover:from-[#0d9488] hover:to-[#14b8a6] shadow-md"
            : "hover:bg-gray-200"
        )}
      >
        <UserPlus className="h-4 w-4" />
        <span>Sign Up</span>
      </Button>
    </div>
  );
}

