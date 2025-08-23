"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { useCourses } from '@/hooks/use-courses';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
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
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';

const courseSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters'),
  description: z.string().min(20, 'Description must be at least 20 characters'),
  price: z.string().transform((val) => parseFloat(val)),
  category: z.string().min(1, 'Please select a category'),
  level: z.enum(['beginner', 'intermediate', 'advanced']),
  duration: z.string().transform((val) => parseInt(val)),
});

type CourseForm = z.infer<typeof courseSchema>;

const categories = [
  'Programming',
  'Design',
  'Business',
  'Marketing',
  'Music',
  'Photography',
  'Health & Fitness',
  'Language Learning',
];

export default function CreateCoursePage() {
  const router = useRouter();
  const { user } = useAuth();
  const { createCourse } = useCourses();
  const [thumbnail, setThumbnail] = useState<string | null>(null);
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<CourseForm>({
    resolver: zodResolver(courseSchema),
    defaultValues: {
      title: '',
      description: '',
      price: 0,
      category: '',
      level: 'beginner',
      duration: 0,
    },
  });

  const onSubmit = async (data: CourseForm) => {
    if (!thumbnail) {
      toast.error('Please upload a course thumbnail');
      return;
    }
  
    if (!user?.id) {
      toast.error('You must be logged in to create a course');
      return;
    }

    // Validate user role
    if (user.role !== 'tutor' && user.role !== 'admin') {
      toast.error('Only tutors and admins can create courses. Please contact support if you believe this is an error.');
      return;
    }

    // Validate user status
    if (user.status !== 'approved') {
      toast.error('Your tutor account is pending approval. Please wait for admin approval before creating courses.');
      return;
    }
  
    try {
      setIsLoading(true);
      console.log('Creating course with user:', { id: user.id, role: user.role, status: user.status });
      
      const courseId = await createCourse(user.id, {
        ...data,
        status: 'draft', // Create as draft first, not pending
      }, thumbnail, thumbnailFile);

      console.log('Course created successfully with ID:', courseId);

      toast.success('Course created as draft! Add content and then submit for approval.');
      router.push(`/dashboard/tutor/courses/${courseId}/edit`);
    } catch (error: any) {
      console.error('Course creation error:', error);
      const errorMessage = error.message || 'Failed to create course. Please try again.';
      
      // Provide specific guidance based on error type
      if (errorMessage.includes('Permission denied') || errorMessage.includes('unauthorized')) {
        toast.error('Permission denied. Please sign out and sign back in, or contact support if the issue persists.');
      } else if (errorMessage.includes('Authentication required')) {
        toast.error('Authentication required. Please sign out and sign back in.');
      } else {
        toast.error(errorMessage);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const compressImage = (file: File, maxWidth: number = 800, maxHeight: number = 600, quality: number = 0.8): Promise<{file: File, dataUrl: string}> => {
    return new Promise((resolve) => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();
      
      img.onload = () => {
        // Calculate new dimensions
        let { width, height } = img;
        
        if (width > height) {
          if (width > maxWidth) {
            height = (height * maxWidth) / width;
            width = maxWidth;
          }
        } else {
          if (height > maxHeight) {
            width = (width * maxHeight) / height;
            height = maxHeight;
          }
        }
        
        // Set canvas dimensions
        canvas.width = width;
        canvas.height = height;
        
        // Draw and compress
        ctx?.drawImage(img, 0, 0, width, height);
        
        canvas.toBlob(
          (blob) => {
            if (blob) {
              const compressedFile = new File([blob], file.name, {
                type: 'image/jpeg',
                lastModified: Date.now(),
              });
              
              const reader = new FileReader();
              reader.onload = () => {
                resolve({
                  file: compressedFile,
                  dataUrl: reader.result as string
                });
              };
              reader.readAsDataURL(compressedFile);
            }
          },
          'image/jpeg',
          quality
        );
      };
      
      img.src = URL.createObjectURL(file);
    });
  };

  const handleThumbnailChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      const file = e.target.files[0];
      
      // Check file size
      const fileSizeMB = file.size / (1024 * 1024);
      console.log(`Original file size: ${fileSizeMB.toFixed(2)}MB`);
      
      if (fileSizeMB > 5) {
        toast.error('Image file is too large. Please choose an image smaller than 5MB.');
        return;
      }
      
      try {
        // Compress the image
        const { file: compressedFile, dataUrl } = await compressImage(file);
        const compressedSizeMB = compressedFile.size / (1024 * 1024);
        
        console.log(`Compressed file size: ${compressedSizeMB.toFixed(2)}MB`);
        
        setThumbnailFile(compressedFile);
        setThumbnail(dataUrl);
        
        if (compressedSizeMB < fileSizeMB) {
          toast.success(`Image compressed from ${fileSizeMB.toFixed(1)}MB to ${compressedSizeMB.toFixed(1)}MB`);
        }
      } catch (error) {
        console.error('Error compressing image:', error);
        toast.error('Failed to process image. Please try a different image.');
      }
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Create New Course</h1>
        <p className="text-muted-foreground">
          Fill in the details below to create your new course.
        </p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
          <FormField
            control={form.control}
            name="title"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Course Title</FormLabel>
                <FormControl>
                  <Input placeholder="e.g., Complete Web Development Bootcamp" {...field} />
                </FormControl>
                <FormDescription>
                  Choose a clear and engaging title for your course.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Course Description</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="Describe what students will learn in your course..."
                    className="h-32"
                    {...field}
                  />
                </FormControl>
                <FormDescription>
                  Provide a detailed description of your course content and learning outcomes.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="grid gap-4 md:grid-cols-2">
            <FormField
              control={form.control}
              name="price"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Price (USD)</FormLabel>
                  <FormControl>
                    <Input type="number" min="0" step="0.01" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="duration"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Duration (minutes)</FormLabel>
                  <FormControl>
                    <Input type="number" min="1" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <FormField
              control={form.control}
              name="category"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Category</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a category" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {categories.map((category) => (
                        <SelectItem key={category} value={category.toLowerCase()}>
                          {category}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="level"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Difficulty Level</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select level" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="beginner">Beginner</SelectItem>
                      <SelectItem value="intermediate">Intermediate</SelectItem>
                      <SelectItem value="advanced">Advanced</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <FormItem>
            <FormLabel>Course Thumbnail</FormLabel>
            <FormControl>
              <Input
                type="file"
                accept="image/*"
                onChange={handleThumbnailChange}
                className="cursor-pointer"
              />
            </FormControl>
            <FormDescription>
              Upload a high-quality image (max 5MB). Large images will be automatically compressed to ensure fast loading. 16:9 ratio recommended.
            </FormDescription>
          </FormItem>

          <div className="flex justify-end space-x-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.back()}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? 'Creating...' : 'Create Course'}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}