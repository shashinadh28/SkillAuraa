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
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';
import { ref as storageRef, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { storage, auth } from '@/lib/firebase/config';
import Image from 'next/image';
import { Camera, Upload, X } from 'lucide-react';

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
  phone: z.string().optional(),
  dateOfBirth: z.string().optional(),
  country: z.string().optional(),
  city: z.string().optional(),
  bio: z.string().optional(),
  website: z.string().url('Please enter a valid URL').optional().or(z.literal('')),
  linkedIn: z.string().url('Please enter a valid LinkedIn URL').optional().or(z.literal('')),
  twitter: z.string().url('Please enter a valid Twitter URL').optional().or(z.literal('')),
  github: z.string().url('Please enter a valid GitHub URL').optional().or(z.literal('')),
  education: z.string().optional(),
  experience: z.string().optional(),
  interests: z.array(z.string()).optional(),
  preferredLanguage: z.string().optional(),
  timezone: z.string().optional(),
  skills: z.array(z.string()).optional(),
  otherSkills: z.string().optional(),
  profilePhoto: z.string().optional(),
});

type EditProfileForm = z.infer<typeof editProfileSchema>;

interface EditProfileFormProps {
  onSuccess?: () => void;
  isCompleting?: boolean;
  showCompleteButton?: boolean;
}

export function EditProfileForm({ 
  onSuccess, 
  isCompleting = false, 
  showCompleteButton = false 
}: EditProfileFormProps = {}) {
  const { user, updateProfile } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [showOtherSkills, setShowOtherSkills] = useState(false);
  const [formInitialized, setFormInitialized] = useState(false);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  const form = useForm<EditProfileForm>({
    resolver: zodResolver(editProfileSchema),
    defaultValues: {
      name: '',
      phone: '',
      dateOfBirth: '',
      country: '',
      city: '',
      bio: '',
      website: '',
      linkedIn: '',
      twitter: '',
      github: '',
      education: '',
      experience: '',
      interests: [],
      preferredLanguage: '',
      timezone: '',
      skills: [],
      otherSkills: '',
      profilePhoto: '',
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
        name: user.name || '',
        phone: user.phone || '',
        dateOfBirth: user.dateOfBirth ? (() => {
          const date = new Date(user.dateOfBirth);
          return isNaN(date.getTime()) ? '' : date.toISOString().split('T')[0];
        })() : '',
        country: user.country || '',
        city: user.city || '',
        bio: user.bio || '',
        website: user.website || '',
        linkedIn: user.linkedIn || '',
        twitter: user.twitter || '',
        github: user.github || '',
        education: user.education || '',
        experience: user.experience || '',
        interests: user.interests || [],
        preferredLanguage: user.preferredLanguage || '',
        timezone: user.timezone || '',
        skills: skillsWithOther,
        otherSkills: otherSkills,
        profilePhoto: user.profilePhoto || '',
      });
      
      // Set photo preview if user has a profile photo
      if (user.profilePhoto) {
        setPhotoPreview(user.profilePhoto);
      }
      
      setShowOtherSkills(includeOther);
      setFormInitialized(true);
    }
  }, [user, form, formInitialized]);

  // Watch skills to toggle other skills field
  const selectedSkills = form.watch('skills') || [];
  
  useEffect(() => {
    setShowOtherSkills(selectedSkills.includes('other'));
  }, [selectedSkills]);

  // Handle photo file selection
  const handlePhotoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file size (5MB limit)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Photo size must be under 5MB');
      return;
    }

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      toast.error('Please upload a valid image file (JPEG, PNG, WebP)');
      return;
    }

    setPhotoFile(file);
    
    // Create preview
    const reader = new FileReader();
    reader.onload = (e) => {
      setPhotoPreview(e.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  // Remove photo
  const removePhoto = () => {
    setPhotoFile(null);
    setPhotoPreview(null);
    form.setValue('profilePhoto', '');
  };

  // Upload photo to Firebase Storage with retry mechanism
  const uploadPhoto = async (file: File, retryCount = 0): Promise<string> => {
    const maxRetries = 3;
    
    // Verify authentication
    const currentUser = auth.currentUser;
    if (!currentUser && (!user?.uid && !user?.id)) {
      throw new Error('User not authenticated. Please log in and try again.');
    }
    
    // Use Firebase auth user ID first, then fallback to user prop
    const userId = currentUser?.uid || user?.uid || user?.id;
    if (!userId) {
      throw new Error('User ID not available');
    }
    
    // Wait for auth to be ready if needed
    if (!currentUser && retryCount === 0) {
      await new Promise(resolve => setTimeout(resolve, 1000));
      return uploadPhoto(file, retryCount + 1);
    }
    
    // Create a unique filename with timestamp
    const timestamp = Date.now();
    const fileExtension = file.name.split('.').pop() || 'jpg';
    const fileName = `${timestamp}_profile.${fileExtension}`;
    const filePath = `profile-pictures/${userId}/${fileName}`;
    
    console.log('Uploading file:', {
      fileName,
      filePath,
      fileSize: file.size,
      fileType: file.type,
      userId
    });
    
    return new Promise((resolve, reject) => {
      try {
        const fileRef = storageRef(storage, filePath);
        
        // Set custom metadata
        const metadata = {
          contentType: file.type,
          customMetadata: {
            'uploadedBy': userId,
            'uploadedAt': new Date().toISOString()
          }
        };
        
        const uploadTask = uploadBytesResumable(fileRef, file, metadata);

        uploadTask.on(
          'state_changed',
          (snapshot) => {
            const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
            console.log('Upload progress:', progress + '%');
          },
          async (error) => {
             console.error('Photo upload error:', {
               code: error.code,
               message: error.message,
               serverResponse: error.serverResponse,
               retryCount
             });
             
             // Retry logic for certain errors
             if (retryCount < maxRetries && (
               error.code === 'storage/unknown' || 
               error.code === 'storage/retry-limit-exceeded' ||
               error.message.includes('412')
             )) {
               console.log(`Retrying upload (attempt ${retryCount + 1}/${maxRetries})...`);
               try {
                 // Wait before retry with exponential backoff
                 await new Promise(resolve => setTimeout(resolve, Math.pow(2, retryCount) * 1000));
                 
                 // Refresh auth token before retry
                 if (currentUser) {
                   await currentUser.getIdToken(true);
                 }
                 
                 const result = await uploadPhoto(file, retryCount + 1);
                 resolve(result);
                 return;
               } catch (retryError) {
                 console.error('Retry failed:', retryError);
               }
             }
             
             // Provide more specific error messages
             let errorMessage = 'Failed to upload photo';
             if (error.code === 'storage/unauthorized') {
               errorMessage = 'You do not have permission to upload files. Please check your account permissions.';
             } else if (error.code === 'storage/canceled') {
               errorMessage = 'Upload was canceled';
             } else if (error.code === 'storage/unknown' || error.message.includes('412')) {
               errorMessage = 'Upload failed due to server error. Please try again in a few moments.';
             } else if (error.code === 'storage/retry-limit-exceeded') {
               errorMessage = 'Upload failed after multiple attempts. Please check your internet connection and try again later.';
             }
             
             reject(new Error(errorMessage));
           },
          async () => {
            try {
              console.log('Upload completed, getting download URL...');
              const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
              console.log('Download URL obtained:', downloadURL);
              resolve(downloadURL);
            } catch (error) {
              console.error('Error getting download URL:', error);
              reject(new Error('Upload completed but failed to get download URL'));
            }
          }
        );
      } catch (error) {
        console.error('Error initializing upload:', error);
        reject(new Error('Failed to initialize upload'));
      }
    });
  };

  const onSubmit = async (data: EditProfileForm) => {
    if (!user) {
      toast.error("User information not available");
      return;
    }
    
    try {
      setIsLoading(true);
      
      // Handle photo upload if a new photo is selected
      let profilePhotoUrl = data.profilePhoto || '';
      if (photoFile) {
        setUploadingPhoto(true);
        try {
          profilePhotoUrl = await uploadPhoto(photoFile);
          toast.success('Profile photo uploaded successfully!');
        } catch (error) {
          console.error('Photo upload error:', error);
          toast.error('Failed to upload photo, but profile will be updated without it.');
          // Continue with profile update even if photo upload fails
        } finally {
          setUploadingPhoto(false);
        }
      }
      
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
      
      const profileData = {
        name: data.name,
        phone: data.phone || undefined,
        dateOfBirth: data.dateOfBirth ? new Date(data.dateOfBirth) : undefined,
        country: data.country || undefined,
        city: data.city || undefined,
        bio: data.bio || undefined,
        website: data.website || undefined,
        linkedIn: data.linkedIn || undefined,
        twitter: data.twitter || undefined,
        github: data.github || undefined,
        education: data.education || undefined,
        experience: data.experience || undefined,
        interests: data.interests || undefined,
        preferredLanguage: data.preferredLanguage || undefined,
        timezone: data.timezone || undefined,
        skills: processedSkills,
        profilePhoto: profilePhotoUrl || undefined,
        profileCompleted: isCompleting ? true : undefined
      };
      
      console.log("Updating profile with:", profileData);
      
      await updateProfile(profileData);
      
      // Clear photo file after successful upload
      if (photoFile) {
        setPhotoFile(null);
      }
      
      toast.success('Profile updated successfully!');
      
      // Call onSuccess callback if provided
      if (onSuccess) {
        onSuccess();
      }
    } catch (error) {
      console.error("Profile update error:", error);
      toast.error('Failed to update profile. Please try again.');
    } finally {
      setIsLoading(false);
      setUploadingPhoto(false);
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

        {/* Profile Photo Section */}
        <div className="space-y-4">
          <h3 className="text-lg font-medium">Profile Photo</h3>
          <div className="flex items-center space-x-4">
            <div className="relative">
              {photoPreview ? (
                <div className="relative w-24 h-24 rounded-full overflow-hidden border-2 border-gray-200">
                  <Image
                    src={photoPreview}
                    alt="Profile preview"
                    fill
                    className="object-cover"
                  />
                  <button
                    type="button"
                    onClick={removePhoto}
                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ) : (
                <div className="w-24 h-24 rounded-full bg-gray-100 border-2 border-dashed border-gray-300 flex items-center justify-center">
                  <Camera className="w-8 h-8 text-gray-400" />
                </div>
              )}
            </div>
            <div className="flex-1">
              <input
                type="file"
                id="photo-upload"
                accept="image/jpeg,image/jpg,image/png,image/webp"
                onChange={handlePhotoChange}
                className="hidden"
              />
              <label
                htmlFor="photo-upload"
                className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 cursor-pointer transition-colors"
              >
                <Upload className="w-4 h-4 mr-2" />
                {photoPreview ? 'Change Photo' : 'Upload Photo'}
              </label>
              <p className="text-sm text-gray-500 mt-1">
                Upload a photo (JPEG, PNG, WebP) under 5MB
              </p>
              {uploadingPhoto && (
                <p className="text-sm text-blue-600 mt-1">Uploading photo...</p>
              )}
            </div>
          </div>
        </div>

        {/* Personal Information Section */}
        <div className="space-y-4">
          <h3 className="text-lg font-medium">Personal Information</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="phone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Phone Number</FormLabel>
                  <FormControl>
                    <Input placeholder="+1 (555) 123-4567" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="dateOfBirth"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Date of Birth</FormLabel>
                  <FormControl>
                    <Input type="date" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="country"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Country</FormLabel>
                  <FormControl>
                    <Input placeholder="United States" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="city"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>City</FormLabel>
                  <FormControl>
                    <Input placeholder="New York" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          
          <FormField
            control={form.control}
            name="bio"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Bio</FormLabel>
                <FormControl>
                  <Textarea 
                    placeholder="Tell us about yourself..." 
                    className="min-h-[100px]"
                    {...field} 
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Social Links Section */}
        <div className="space-y-4">
          <h3 className="text-lg font-medium">Social Links</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="website"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Website</FormLabel>
                  <FormControl>
                    <Input placeholder="https://yourwebsite.com" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="linkedIn"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>LinkedIn</FormLabel>
                  <FormControl>
                    <Input placeholder="https://linkedin.com/in/yourprofile" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="twitter"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Twitter</FormLabel>
                  <FormControl>
                    <Input placeholder="https://twitter.com/yourusername" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="github"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>GitHub</FormLabel>
                  <FormControl>
                    <Input placeholder="https://github.com/yourusername" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </div>

        {/* Education & Experience Section */}
        <div className="space-y-4">
          <h3 className="text-lg font-medium">Education & Experience</h3>
          
          <FormField
            control={form.control}
            name="education"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Education</FormLabel>
                <FormControl>
                  <Textarea 
                    placeholder="Your educational background..." 
                    className="min-h-[80px]"
                    {...field} 
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="experience"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Work Experience</FormLabel>
                <FormControl>
                  <Textarea 
                    placeholder="Your work experience..." 
                    className="min-h-[80px]"
                    {...field} 
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Preferences Section */}
        <div className="space-y-4">
          <h3 className="text-lg font-medium">Preferences</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="preferredLanguage"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Preferred Language</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select language" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="en">English</SelectItem>
                      <SelectItem value="es">Spanish</SelectItem>
                      <SelectItem value="fr">French</SelectItem>
                      <SelectItem value="de">German</SelectItem>
                      <SelectItem value="it">Italian</SelectItem>
                      <SelectItem value="pt">Portuguese</SelectItem>
                      <SelectItem value="zh">Chinese</SelectItem>
                      <SelectItem value="ja">Japanese</SelectItem>
                      <SelectItem value="ko">Korean</SelectItem>
                      <SelectItem value="ar">Arabic</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="timezone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Timezone</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select timezone" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="UTC-12">UTC-12 (Baker Island)</SelectItem>
                      <SelectItem value="UTC-11">UTC-11 (American Samoa)</SelectItem>
                      <SelectItem value="UTC-10">UTC-10 (Hawaii)</SelectItem>
                      <SelectItem value="UTC-9">UTC-9 (Alaska)</SelectItem>
                      <SelectItem value="UTC-8">UTC-8 (Pacific Time)</SelectItem>
                      <SelectItem value="UTC-7">UTC-7 (Mountain Time)</SelectItem>
                      <SelectItem value="UTC-6">UTC-6 (Central Time)</SelectItem>
                      <SelectItem value="UTC-5">UTC-5 (Eastern Time)</SelectItem>
                      <SelectItem value="UTC-4">UTC-4 (Atlantic Time)</SelectItem>
                      <SelectItem value="UTC-3">UTC-3 (Argentina)</SelectItem>
                      <SelectItem value="UTC-2">UTC-2 (South Georgia)</SelectItem>
                      <SelectItem value="UTC-1">UTC-1 (Azores)</SelectItem>
                      <SelectItem value="UTC+0">UTC+0 (London)</SelectItem>
                      <SelectItem value="UTC+1">UTC+1 (Central Europe)</SelectItem>
                      <SelectItem value="UTC+2">UTC+2 (Eastern Europe)</SelectItem>
                      <SelectItem value="UTC+3">UTC+3 (Moscow)</SelectItem>
                      <SelectItem value="UTC+4">UTC+4 (Dubai)</SelectItem>
                      <SelectItem value="UTC+5">UTC+5 (Pakistan)</SelectItem>
                      <SelectItem value="UTC+6">UTC+6 (Bangladesh)</SelectItem>
                      <SelectItem value="UTC+7">UTC+7 (Thailand)</SelectItem>
                      <SelectItem value="UTC+8">UTC+8 (China)</SelectItem>
                      <SelectItem value="UTC+9">UTC+9 (Japan)</SelectItem>
                      <SelectItem value="UTC+10">UTC+10 (Australia East)</SelectItem>
                      <SelectItem value="UTC+11">UTC+11 (Solomon Islands)</SelectItem>
                      <SelectItem value="UTC+12">UTC+12 (New Zealand)</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </div>

        {/* Interests Section */}
        <div className="space-y-4">
          <h3 className="text-lg font-medium">Interests</h3>
          
          <FormField
            control={form.control}
            name="interests"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Interests</FormLabel>
                <FormControl>
                  <Textarea 
                    placeholder="Your interests and hobbies..." 
                    className="min-h-[80px]"
                    value={Array.isArray(field.value) ? field.value.join(', ') : field.value || ''}
                    onChange={(e) => field.onChange(e.target.value.split(',').map(s => s.trim()).filter(s => s))}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        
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
          {isLoading 
            ? (isCompleting ? 'Completing profile...' : 'Saving changes...') 
            : (showCompleteButton ? 'Complete Profile' : 'Save Changes')}
        </Button>
      </form>
    </Form>
  );
}