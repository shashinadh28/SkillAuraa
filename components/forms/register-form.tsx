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
  const [step, setStep] = useState(1); // Step 1: Role selection, Step 2: Main form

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
  const handleGoogleSignUp = async () => {
    try {
      setIsLoading(true);
      
      // Get role selection from current step
      const role = step === 1 ? roleForm.getValues().role : selectedRole;
      
      if (!role) {
        toast.error('Please select a role first');
        return;
      }
      
      // No skills processing needed for step 1
      let processedSkills: string[] = [];
      
      // Only process skills if we're in step 2 and user is a tutor
      if (step === 2 && role === 'tutor') {
        const formSkills = mainForm.getValues().skills;
        // Ensure skills is an array before filtering
        if (formSkills && formSkills.length > 0) {
          processedSkills = formSkills.filter(skill => skill !== 'other');
        }
        
        const otherSkills = mainForm.getValues().otherSkills;
        if (otherSkills) {
          const customSkills = otherSkills
            .split(',')
            .map(skill => skill.trim())
            .filter(skill => skill.length > 0);
            
          processedSkills = [...processedSkills, ...customSkills];
        }
      }
      
      // Simple success indicator for better debugging
      toast.loading('Connecting to Google...', { id: 'google-auth' });
      
      // Call Google sign-up with minimal parameters
      const result = await signUpWithGoogle(role as UserRole, processedSkills);
      
      // Immediately dismiss the loading toast
      toast.dismiss('google-auth');
      
      // Show success and redirect
      toast.success('Authentication successful!');
      
      // Redirect to appropriate dashboard
      router.push(result.role === 'student' ? '/dashboard/student' : '/dashboard/tutor');
      
    } catch (error) {
      // Dismiss loading toast if there was an error
      toast.dismiss('google-auth');
      
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      console.error('Google sign-up error:', errorMessage);
      
      // Show a basic error message without complex conditions
      toast.error('Google sign-up failed. Please try again.');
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
      
      toast.success('Registration successful!');
      router.push(selectedRole === 'student' ? '/dashboard/student' : '/dashboard/tutor');
    } catch (error) {
      toast.error('Registration failed. Please try again.');
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  // Render role selection form (Step 1)
  if (step === 1) {
    return (
      <div className="space-y-6">
        <div className="text-center mb-4">
          <h3 className="text-lg font-medium">Sign up as</h3>
        </div>
        
        <Form {...roleForm}>
          <form onSubmit={roleForm.handleSubmit(onRoleSubmit)} className="space-y-6">
            <FormField
              control={roleForm.control}
              name="role"
              render={({ field }) => (
                <FormItem>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select your role" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="student">Sign up as Student</SelectItem>
                      <SelectItem value="tutor">Sign up as Tutor</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <Button type="submit" className="w-full">
              Continue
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
              type="button" 
              variant="outline" 
              onClick={handleGoogleSignUp}
              className="w-full flex items-center justify-center gap-2"
            >
              <FcGoogle className="h-5 w-5" />
              <span>Google</span>
            </Button>
          </form>
        </Form>
      </div>
    );
  }

  // Render main registration form (Step 2)
  return (
    <div className="space-y-6">
      {selectedRole && (
        <div className="text-center mb-4">
          <h3 className="text-lg font-medium">
            Sign up as {selectedRole === 'student' ? 'Student' : 'Tutor'}
          </h3>
          <button 
            onClick={() => setStep(1)} 
            className="text-primary text-sm hover:underline mt-1"
          >
            Change role
          </button>
        </div>
      )}
      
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
            {isLoading ? 'Creating account...' : 'Create Account'}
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
            type="button" 
            variant="outline" 
            onClick={handleGoogleSignUp}
            className="w-full flex items-center justify-center gap-2"
          >
            <FcGoogle className="h-5 w-5" />
            <span>Google</span>
          </Button>
        </form>
      </Form>
    </div>
  );
}