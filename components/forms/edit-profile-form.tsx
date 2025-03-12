"use client";

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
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

const editProfileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  skills: z.array(z.string()).optional(),
  otherSkills: z.string().optional(),
});

type EditProfileForm = z.infer<typeof editProfileSchema>;

export function EditProfileForm() {
  const { user, updateProfile } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [showOtherSkills, setShowOtherSkills] = useState(false);
  const [formInitialized, setFormInitialized] = useState(false);

  const form = useForm<EditProfileForm>({
    resolver: zodResolver(editProfileSchema),
    defaultValues: {
      name: '',
      skills: [],
      otherSkills: '',
    },
  });

  // Update form when user data loads
  useEffect(() => {
    if (user && !formInitialized) {
      console.log("Initializing form with user data:", user);
      
      // Parse user skills to separate standard skills from custom skills
      const userSkills = user?.skills || [];
      const standardSkills = userSkills.filter(skill => 
        skillOptions.some(option => option.id === skill)
      );
      
      const otherSkills = userSkills
        .filter(skill => !skillOptions.some(option => option.id === skill))
        .join(', ');

      // Check if 'other' should be included
      const includeOther = otherSkills.length > 0;
      const skillsWithOther = includeOther 
        ? [...standardSkills, 'other'] 
        : standardSkills;
        
      form.reset({
        name: user.name,
        skills: skillsWithOther,
        otherSkills: otherSkills,
      });
      
      setShowOtherSkills(includeOther);
      setFormInitialized(true);
    }
  }, [user, form, formInitialized]);

  // Watch skills to toggle other skills field
  const selectedSkills = form.watch('skills') || [];
  
  useEffect(() => {
    setShowOtherSkills(selectedSkills.includes('other'));
  }, [selectedSkills]);

  const onSubmit = async (data: EditProfileForm) => {
    if (!user) {
      toast.error("User information not available");
      return;
    }
    
    try {
      setIsLoading(true);
      
      // Process skills
      let processedSkills: string[] = [];
      if (data.skills) {
        // Filter out 'other' from the skills array
        processedSkills = data.skills.filter(skill => skill !== 'other');
        
        // Add custom skills if any
        if (data.otherSkills) {
          const customSkills = data.otherSkills
            .split(',')
            .map(skill => skill.trim())
            .filter(skill => skill.length > 0);
            
          processedSkills = [...processedSkills, ...customSkills];
        }
      }
      
      console.log("Updating profile with:", { name: data.name, skills: processedSkills });
      
      await updateProfile({
        name: data.name,
        skills: processedSkills
      });
      
      toast.success('Profile updated successfully!');
    } catch (error) {
      console.error("Profile update error:", error);
      toast.error('Failed to update profile. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  if (!user) {
    return <div className="text-center p-4">Loading user information...</div>;
  }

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
        
        {user?.role === 'tutor' && (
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
          {isLoading ? 'Saving changes...' : 'Save Changes'}
        </Button>
      </form>
    </Form>
  );
}