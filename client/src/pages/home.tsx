import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Calendar, Users, BarChart3, Activity } from 'lucide-react';

export default function HomePage() {
  const [, navigate] = useLocation();

  const handleGetStarted = () => {
    navigate('/select-role');
  };

  const scrollToLearnMore = () => {
    const featuresSection = document.getElementById('features-section');
    if (featuresSection) {
      featuresSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-white">
        <div className="container flex h-16 items-center justify-between px-4 md:px-8">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-[#14b8a6] flex items-center justify-center">
              <Activity className="h-6 w-6 text-white" />
            </div>
            <span className="font-display text-xl font-bold">RehabVerse</span>
          </div>
          <Button 
            onClick={handleGetStarted}
            className="bg-[#14b8a6] hover:bg-[#0d9488] text-white"
          >
            Get Started
          </Button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 md:px-8 py-24">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6 leading-tight">
              Personalized{' '}
              <span className="text-[#14b8a6]">Rehabilitation</span>
              <br />
              <span className="text-[#14b8a6]">Therapy</span> Platform
            </h1>
            <p className="text-lg text-gray-600 mb-8 leading-relaxed">
              Connecting therapists and patients for customized therapy routines, session scheduling, and progress tracking through gamified rehabilitation exercises.
            </p>
            <div className="flex gap-4">
              <Button 
                onClick={handleGetStarted}
                className="bg-[#14b8a6] hover:bg-[#0d9488] text-white px-8 py-6 text-lg font-semibold"
              >
                Get Started
              </Button>
              <Button 
                variant="outline"
                onClick={scrollToLearnMore}
                className="border-gray-300 text-gray-700 px-8 py-6 text-lg font-semibold"
              >
                Learn More
              </Button>
            </div>
          </div>
          
          <div className="space-y-6">
            <FeatureCard 
              title="Smart Scheduling"
              description="Automated session scheduling with intelligent reminders and calendar sync"
              icon={<Calendar className="w-6 h-6 text-[#14b8a6]" />}
            />
            <FeatureCard 
              title="Patient Management"
              description="Comprehensive patient roster with routine tracking and session history"
              icon={<Users className="w-6 h-6 text-[#14b8a6]" />}
            />
            <FeatureCard 
              title="Progress Tracking"
              description="Visual analytics and insights to monitor rehabilitation progress"
              icon={<BarChart3 className="w-6 h-6 text-[#14b8a6]" />}
            />
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features-section" className="container mx-auto px-4 md:px-8 py-24 bg-white">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            Designed for Healthcare Professionals
          </h2>
          <p className="text-lg text-gray-600">
            Built with Material Design 3 principles adapted for healthcare contexts, prioritizing clarity, accessibility, and trust-building.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          <FeatureBlock 
            title="Weekly Schedule Calendar"
            description="Visual weekly view with color-coded therapy sessions and time slot management"
            icon={<Calendar className="w-8 h-8 text-[#14b8a6]" />}
          />
          <FeatureBlock 
            title="Patient Roster"
            description="Card-based grid view of all patients with quick access to therapy history"
            icon={<Users className="w-8 h-8 text-[#14b8a6]" />}
          />
          <FeatureBlock 
            title="Routine Builder"
            description="Drag-and-drop interface for creating customized therapy routines"
            icon={<Activity className="w-8 h-8 text-[#14b8a6]" />}
          />
          <FeatureBlock 
            title="Progress Analytics"
            description="Track patient progress with visual charts and milestone achievements"
            icon={<BarChart3 className="w-8 h-8 text-[#14b8a6]" />}
          />
          <FeatureBlock 
            title="Session Tracking"
            description="Real-time status updates for scheduled, in-progress, and completed sessions"
            icon={<Calendar className="w-8 h-8 text-[#14b8a6]" />}
          />
          <FeatureBlock 
            title="Role-Based Access"
            description="Separate interfaces optimized for therapists and patients"
            icon={<Users className="w-8 h-8 text-[#14b8a6]" />}
          />
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8 bg-white">
        <div className="container mx-auto px-4 md:px-8 text-center text-gray-600">
          <p>&copy; 2024 RehabVerse. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ title, description, icon }: { title: string; description: string; icon: React.ReactNode }) {
  return (
    <div className="flex items-start space-x-4 p-6 bg-gray-50 rounded-xl hover:shadow-md transition-shadow">
      <div className="flex-shrink-0 bg-blue-50 p-3 rounded-lg">
        {icon}
      </div>
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
        <p className="text-sm text-gray-600">{description}</p>
      </div>
    </div>
  );
}

function FeatureBlock({ title, description, icon }: { title: string; description: string; icon: React.ReactNode }) {
  return (
    <div className="text-center p-6">
      <div className="flex justify-center mb-4">
        {icon}
      </div>
      <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
      <p className="text-sm text-gray-600">{description}</p>
    </div>
  );
}
