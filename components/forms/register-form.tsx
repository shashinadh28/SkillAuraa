"use client";

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useRouter } from 'next/navigation';
import { UserRole } from '@/types/user';
import { useAuth } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { toast } from 'sonner';
import { FcGoogle } from 'react-icons/fc';
import { User, GraduationCap, Chrome, Loader2 } from 'lucide-react';
import { Label } from '@/components/ui/label';

// Predefined list of common skills
const skillOptions = [
  { id: 'javascript', label: 'JavaScript' },
  { id: 'python', label: 'Python' },
  { id: 'java', label: 'Java' },
  { id: 'csharp', label: 'C#' },
  { id: 'cpp', label: 'C++' },
  { id: 'react', label: 'React' },
  { id: 'angular', label: 'Angular' },
  { id: 'vue', label: 'Vue.js' },
  { id: 'node', label: 'Node.js' },
  { id: 'other', label: 'Other' },
];

// Role selection schema
const roleSelectionSchema = z.object({
  role: z.enum(['student', 'tutor'] as const),
});

// Main registration schema with password confirmation
const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  confirmPassword: z.string().min(6, 'Password must be at least 6 characters'),
  skills: z.array(z.string()).optional(),
  otherSkills: z.string().optional(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

type RoleSelectionForm = z.infer<typeof roleSelectionSchema>;
type RegisterForm = z.infer<typeof registerSchema>;

export function RegisterForm() {
  const router = useRouter();
  const { signUp, signUpWithGoogle } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [showOtherSkills, setShowOtherSkills] = useState(false);
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const [step, setStep] = useState(1); // Step 1: Role selection, Step 2: Main form, Step 3: Skills for Google sign-up
  const [googleSignUpSkills, setGoogleSignUpSkills] = useState<string[]>([]);
  const [otherGoogleSkills, setOtherGoogleSkills] = useState('');

  // Form for role selection (Step 1)
  const roleForm = useForm<RoleSelectionForm>({
    resolver: zodResolver(roleSelectionSchema),
    defaultValues: {
      role: 'student',
    },
  });

  // Main registration form (Step 2)
  const mainForm = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
      skills: [],
      otherSkills: '',
    },
  });

  // Watch the skills field for "other" option
  const selectedSkills = mainForm.watch('skills') || [];

  // Update other skills visibility when skills change
  useEffect(() => {
    setShowOtherSkills(selectedSkills.includes('other'));
  }, [selectedSkills]);

  // Handle role selection submission
  const onRoleSubmit = (data: RoleSelectionForm) => {
    setSelectedRole(data.role);
    setStep(2);
  };

  // Handle Google sign-up
  const handleGoogleSignUp = async (role: UserRole) => {
    try {
      setIsLoading(true);
      
      // For tutors, check if we need to collect skills first
      if (role === 'tutor' && step === 2) {
        setStep(3); // Move to skills selection
        return;
      }

      // Process skills for tutors
      let processedSkills: string[] = [];
      if (role === 'tutor' && googleSignUpSkills.length > 0) {
        processedSkills = googleSignUpSkills.filter(skill => skill !== 'other');
        if (otherGoogleSkills) {
          const customSkills = otherGoogleSkills
            .split(',')
            .map(skill => skill.trim())
            .filter(skill => skill.length > 0);
          processedSkills = [...processedSkills, ...customSkills];
        }
      }

      const result = await signUpWithGoogle(role, processedSkills);
      
      if (result.isNewUser) {
        toast.success("Registration Successful", {
          description: "Welcome! Please complete your profile to get the best experience.",
        });
        // Redirect new users to their dashboard - middleware will handle profile completion
        if (role === 'tutor') {
          router.push('/dashboard/tutor');
        } else {
          router.push('/dashboard/student');
        }
      } else {
        // Existing users go to their respective dashboards
        if (result.role === 'tutor') {
          router.push('/dashboard/tutor');
        } else {
          router.push('/dashboard/student');
        }
      }
    } catch (error) {
      console.error('Google sign up error:', error);
      toast.error("Error", {
        description: error instanceof Error ? error.message : "An error occurred during sign up",
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Handle main form submission
  const onMainSubmit = async (data: RegisterForm) => {
    try {
      if (!selectedRole) {
        toast.error('Please select a role first');
        setStep(1);
        return;
      }

      setIsLoading(true);
      
      // Process skills for tutors
      let processedSkills: string[] = [];
      if (selectedRole === 'tutor' && data.skills) {
        // Filter out 'other' from the skills array
        processedSkills = data.skills.filter(skill => skill !== 'other');
        
        // Add custom skills if any
        if (data.otherSkills) {
          // Split by commas, trim whitespace, and filter empty values
          const customSkills = data.otherSkills
            .split(',')
            .map(skill => skill.trim())
            .filter(skill => skill.length > 0);
            
          processedSkills = [...processedSkills, ...customSkills];
        }
      }
      
      await signUp(
        data.email, 
        data.password, 
        selectedRole, 
        data.name, 
        selectedRole === 'tutor' ? processedSkills : undefined
      );
      
      toast.success('Registration successful! Welcome to our platform.');
      // Redirect to dashboard - middleware will handle profile completion
      if (selectedRole === 'tutor') {
        router.push('/dashboard/tutor');
      } else {
        router.push('/dashboard/student');
      }
    } catch (error) {
      toast.error('Registration failed. Please try again.');
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const renderSkillsSelection = () => {
    if (step !== 3 || selectedRole !== 'tutor') return null;

    return (
      <div className="space-y-6">
        <div className="text-center mb-4">
          <h3 className="text-lg font-medium">Select Your Skills</h3>
          <p className="text-sm text-muted-foreground">Please select your areas of expertise</p>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-2">
            {skillOptions.map((skill) => (
              <div key={skill.id} className="flex items-center space-x-2">
                <Checkbox
                  id={skill.id}
                  checked={googleSignUpSkills.includes(skill.id)}
                  onCheckedChange={(checked) => {
                    if (checked) {
                      setGoogleSignUpSkills([...googleSignUpSkills, skill.id]);
                    } else {
                      setGoogleSignUpSkills(googleSignUpSkills.filter(s => s !== skill.id));
                    }
                  }}
                />
                <label
                  htmlFor={skill.id}
                  className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                >
                  {skill.label}
                </label>
              </div>
            ))}
          </div>

          {googleSignUpSkills.includes('other') && (
            <div className="space-y-2">
              <Label htmlFor="otherSkills">Other Skills (comma separated)</Label>
              <Input
                id="otherSkills"
                placeholder="TypeScript, Swift, SQL, etc."
                value={otherGoogleSkills}
                onChange={(e) => setOtherGoogleSkills(e.target.value)}
              />
            </div>
          )}

          <div className="flex gap-2">
            <Button
              variant="outline"
              className="w-full"
              onClick={() => setStep(2)}
            >
              Back
            </Button>
            <Button
              className="w-full"
              onClick={() => handleGoogleSignUp('tutor')}
              disabled={isLoading || googleSignUpSkills.length === 0}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Signing up...
                </>
              ) : (
                <>
                  <FcGoogle className="mr-2 h-4 w-4" />
                  Complete Google Sign Up
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {step === 1 && (
        // Role selection step
        <div className="space-y-4">
          <div className="text-center mb-4">
            <h3 className="text-lg font-medium">Create your account</h3>
            <p className="text-sm text-muted-foreground mt-1">
              Already have an account?{' '}
              <a href="/auth/login" className="text-primary hover:underline">
                Sign in
              </a>
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Button
              variant={selectedRole === 'student' ? 'default' : 'outline'}
              className="w-full"
              onClick={() => setSelectedRole('student')}
            >
              <User className="mr-2 h-4 w-4" />
              Student
            </Button>
            <Button
              variant={selectedRole === 'tutor' ? 'default' : 'outline'}
              className="w-full"
              onClick={() => setSelectedRole('tutor')}
            >
              <GraduationCap className="mr-2 h-4 w-4" />
              Tutor
            </Button>
          </div>

          <Button
            className="w-full mt-4"
            onClick={() => selectedRole && setStep(2)}
            disabled={!selectedRole}
          >
            Continue
          </Button>
        </div>
      )}

      {step === 2 && selectedRole && (
        // Main registration form
        <div className="space-y-4">
          <Form {...mainForm}>
            <form onSubmit={mainForm.handleSubmit(onMainSubmit)} className="space-y-6">
              <FormField
                control={mainForm.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Full Name</FormLabel>
                    <FormControl>
                      <Input placeholder="John Doe" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={mainForm.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input type="email" placeholder="john@example.com" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={mainForm.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Password</FormLabel>
                    <FormControl>
                      <Input type="password" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={mainForm.control}
                name="confirmPassword"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Confirm Password</FormLabel>
                    <FormControl>
                      <Input type="password" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              {/* Skills section for tutors */}
              {selectedRole === 'tutor' && (
                <>
                  <div>
                    <FormLabel className="block mb-2">Skills/Experience</FormLabel>
                    <div className="grid grid-cols-2 gap-2 mt-2">
                      <FormField
                        control={mainForm.control}
                        name="skills"
                        render={() => (
                          <FormItem>
                            {skillOptions.map((skill) => (
                              <div key={skill.id} className="flex items-center space-x-2 mb-2">
                                <FormField
                                  control={mainForm.control}
                                  name="skills"
                                  render={({ field }) => (
                                    <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                                      <FormControl>
                                        <Checkbox
                                          checked={field.value?.includes(skill.id)}
                                          onCheckedChange={(checked) => {
                                            const current = field.value || [];
                                            const newValue = checked 
                                              ? [...current, skill.id]
                                              : current.filter((value) => value !== skill.id);
                                            field.onChange(newValue);
                                          }}
                                        />
                                      </FormControl>
                                      <FormLabel className="font-normal cursor-pointer">
                                        {skill.label}
                                      </FormLabel>
                                    </FormItem>
                                  )}
                                />
                              </div>
                            ))}
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>
                  
                  {showOtherSkills && (
                    <FormField
                      control={mainForm.control}
                      name="otherSkills"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Other Skills (comma separated)</FormLabel>
                          <FormControl>
                            <Input placeholder="TypeScript, Swift, SQL, etc." {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  )}
                </>
              )}
              
              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Creating account...
                  </>
                ) : (
                  'Create Account'
                )}
              </Button>
              
              <div className="relative mt-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-300"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-2 bg-white text-gray-500">Or continue with</span>
                </div>
              </div>
              
              <Button
                variant="outline"
                className="w-full"
                onClick={() => handleGoogleSignUp(selectedRole)}
                disabled={isLoading}
              >
                <FcGoogle className="mr-2 h-4 w-4" />
                Continue with Google
              </Button>
            </form>
          </Form>
        </div>
      )}

      {renderSkillsSelection()}
    </div>
  );
}