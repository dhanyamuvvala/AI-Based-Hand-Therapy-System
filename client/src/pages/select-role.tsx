import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useRole } from '@/lib/role-context';
import { Stethoscope, User } from 'lucide-react';

export default function SelectRolePage() {
  const [, navigate] = useLocation();
  const { setRole } = useRole();

  const handleRoleSelect = (role: 'therapist' | 'patient') => {
    setRole(role);
    navigate('/auth');
  };

  return (
    <div className="min-h-screen bg-white flex items-center justify-center p-4">
      <div className="w-full max-w-5xl">
        <div className="text-center mb-12">
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-4">
            Choose Your Role
          </h1>
          <p className="text-xl text-gray-600">
            Select how you'll use RehabVerse
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          <RoleCard 
            title="Therapist"
            description="I'm a healthcare professional looking to manage my patients and therapy plans."
            icon={<Stethoscope className="w-8 h-8" />}
            onClick={() => handleRoleSelect('therapist')}
            buttonText="Continue as Therapist"
          />
          
          <RoleCard 
            title="Patient"
            description="I'm looking for therapy exercises and want to track my progress."
            icon={<User className="w-8 h-8" />}
            onClick={() => handleRoleSelect('patient')}
            buttonText="Continue as Patient"
          />
        </div>
      </div>
    </div>
  );
}

function RoleCard({ 
  title, 
  description, 
  icon, 
  onClick,
  buttonText
}: { 
  title: string; 
  description: string; 
  icon: React.ReactNode;
  onClick: () => void;
  buttonText: string;
}) {
  return (
    <Card className="h-full flex flex-col bg-white rounded-2xl overflow-hidden border border-gray-200 hover:border-[#14b8a6] shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer group" onClick={onClick}>
      <CardHeader className="pb-6 pt-8">
        <div className="w-20 h-20 flex items-center justify-center bg-gradient-to-br from-[#14b8a6] to-[#0d9488] rounded-2xl mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
          <div className="text-white">
            {icon}
          </div>
        </div>
        <CardTitle className="text-3xl text-center text-gray-900 font-bold">{title}</CardTitle>
      </CardHeader>
      <CardContent className="flex-1 px-8">
        <p className="text-gray-600 text-center text-lg mb-8 leading-relaxed">{description}</p>
      </CardContent>
      <CardFooter className="px-8 pb-8">
        <Button 
          onClick={onClick}
          className="w-full py-6 text-lg font-semibold bg-gradient-to-r from-[#14b8a6] to-[#0d9488] hover:from-[#0d9488] hover:to-[#14b8a6] text-white rounded-xl transition-all duration-300 shadow-md hover:shadow-lg"
        >
          {buttonText}
        </Button>
      </CardFooter>
    </Card>
  );
}
