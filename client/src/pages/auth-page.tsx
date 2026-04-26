import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AuthSwitch } from "@/components/ui/auth-switch";
import { Activity } from "lucide-react";
import { useRole } from "@/lib/role-context";
import { useToast } from "@/hooks/use-toast";

// Fake user database
const FAKE_USERS = {
  therapist: [
    { email: "dr.smith@rehab.com", password: "therapist123", name: "Dr. Smith" },
    { email: "dr.jones@rehab.com", password: "therapist123", name: "Dr. Michael Jones" },
    { email: "therapist@test.com", password: "test123", name: "Dr. Smith" },
  ],
  patient: [
    { email: "patient1@rehab.com", password: "patient123", name: "Sarah Johnson" },
    { email: "patient2@rehab.com", password: "patient123", name: "Michael Chen" },
    { email: "patient@test.com", password: "test123", name: "Sarah" },
  ],
};

export default function AuthPage() {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [, navigate] = useLocation();
  const { role } = useRole();
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (mode === "signup") {
      // Signup logic
      if (formData.password !== formData.confirmPassword) {
        toast({
          title: "Error",
          description: "Passwords do not match",
          variant: "destructive",
        });
        return;
      }
      if (!formData.name || !formData.email || !formData.password) {
        toast({
          title: "Error",
          description: "Please fill all fields",
          variant: "destructive",
        });
        return;
      }

      // Fake signup - just navigate
      toast({
        title: "Success",
        description: "Account created successfully!",
      });
      
      // Navigate to the appropriate dashboard
      navigate(role === "therapist" ? "/therapist" : "/patient");
    } else {
      // Login logic
      if (!formData.email || !formData.password) {
        toast({
          title: "Error",
          description: "Please fill all fields",
          variant: "destructive",
        });
        return;
      }

      // Check fake credentials
      const users = FAKE_USERS[role];
      const user = users.find(
        (u) => u.email === formData.email && u.password === formData.password
      );

      if (user) {
        toast({
          title: "Success",
          description: `Welcome back, ${user.name}!`,
        });
        navigate(role === "therapist" ? "/therapist" : "/patient");
      } else {
        toast({
          title: "Error",
          description: "Invalid email or password",
          variant: "destructive",
        });
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-md shadow-2xl border-0">
        <CardHeader className="space-y-4 pb-8 pt-10">
          <div className="flex justify-center mb-4">
            <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-[#14b8a6] to-[#0d9488] flex items-center justify-center shadow-lg">
              <Activity className="h-8 w-8 text-white" />
            </div>
          </div>
          <CardTitle className="text-3xl font-bold text-center text-gray-900">
            Welcome to RehabVerse
          </CardTitle>
          <p className="text-center text-gray-600">
            {role === "therapist" 
              ? "Healthcare Professional Portal"
              : "Patient Portal"}
          </p>
        </CardHeader>

        <CardContent className="space-y-6 px-8 pb-10">
          <AuthSwitch currentMode={mode} onModeChange={setMode} />

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "signup" && (
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  name="name"
                  type="text"
                  placeholder="Enter your name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required={mode === "signup"}
                  className="h-11"
                />
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="Enter your email"
                value={formData.email}
                onChange={handleInputChange}
                required
                className="h-11"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                name="password"
                type="password"
                placeholder="Enter your password"
                value={formData.password}
                onChange={handleInputChange}
                required
                className="h-11"
              />
            </div>

            {mode === "signup" && (
              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirm Password</Label>
                <Input
                  id="confirmPassword"
                  name="confirmPassword"
                  type="password"
                  placeholder="Confirm your password"
                  value={formData.confirmPassword}
                  onChange={handleInputChange}
                  required={mode === "signup"}
                  className="h-11"
                />
              </div>
            )}

            {mode === "login" && (
              <div className="pt-4">
                <p className="text-sm text-gray-600 text-center mb-3">
                  <strong>Demo Credentials:</strong>
                </p>
                <div className="text-xs text-center space-y-1 text-gray-500 bg-gray-50 p-3 rounded-lg">
                  <p className="font-medium">Therapist (Dr. Smith):</p>
                  <p>Email: therapist@test.com</p>
                  <p>Password: test123</p>
                  <p className="font-medium mt-2">Patient (Sarah):</p>
                  <p>Email: patient@test.com</p>
                  <p>Password: test123</p>
                </div>
              </div>
            )}

            <Button
              type="submit"
              className="w-full h-12 text-base font-semibold bg-gradient-to-r from-[#14b8a6] to-[#0d9488] hover:from-[#0d9488] hover:to-[#14b8a6] text-white rounded-xl transition-all duration-300 shadow-md hover:shadow-lg"
            >
              {mode === "login" ? "Login" : "Create Account"}
            </Button>
          </form>

          <div className="text-center">
            <button
              onClick={() => navigate("/")}
              className="text-sm text-gray-600 hover:text-[#14b8a6] transition-colors"
            >
              ← Back to Role Selection
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

