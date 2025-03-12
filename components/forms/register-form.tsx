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

const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  role: z.enum(['student', 'tutor'] as const),
  skills: z.array(z.string()).optional(),
  otherSkills: z.string().optional(),
});

type RegisterForm = z.infer<typeof registerSchema>;

export function RegisterForm() {
  const router = useRouter();
  const { signUp } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [showOtherSkills, setShowOtherSkills] = useState(false);

  const form = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      role: 'student',
      skills: [],
      otherSkills: '',
    },
  });

  // Watch the role field to conditionally show skills section
  const selectedRole = form.watch('role');
  const selectedSkills = form.watch('skills') || [];

  // Update other skills visibility when skills change
  useEffect(() => {
    setShowOtherSkills(selectedSkills.includes('other'));
  }, [selectedSkills]);

  const onSubmit = async (data: RegisterForm) => {
    try {
      setIsLoading(true);
      
      // Process skills for tutors
      let processedSkills: string[] = [];
      if (data.role === 'tutor' && data.skills) {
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
        data.role, 
        data.name, 
        data.role === 'tutor' ? processedSkills : undefined
      );
      
      toast.success('Registration successful!');
      router.push(data.role === 'student' ? '/dashboard/student' : '/dashboard/tutor');
    } catch (error) {
      toast.error('Registration failed. Please try again.');
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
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
          control={form.control}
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
          control={form.control}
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
          control={form.control}
          name="role"
          render={({ field }) => (
            <FormItem>
              <FormLabel>I want to</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select your role" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="student">Learn as a Student</SelectItem>
                  <SelectItem value="tutor">Teach as a Tutor</SelectItem>
                </SelectContent>
              </Select>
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
                  control={form.control}
                  name="skills"
                  render={() => (
                    <FormItem>
                      {skillOptions.map((skill) => (
                        <div key={skill.id} className="flex items-center space-x-2 mb-2">
                          <FormField
                            control={form.control}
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
                control={form.control}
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
      </form>
    </Form>
  );
}