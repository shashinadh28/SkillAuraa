"use client";

import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  User,
  Mail,
  Calendar,
  MapPin,
  Phone,
  Globe,
  BookOpen,
  GraduationCap,
  Award,
  Clock,
  Activity,
  Shield,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Users,
  Star,
  TrendingUp,
  Eye,
  Download
} from 'lucide-react';
import { format } from 'date-fns';
import { collection, query, where, getDocs, doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import { toast } from 'sonner';

interface UserData {
  id: string;
  name: string;
  email: string;
  role: 'student' | 'tutor' | 'admin';
  status: 'active' | 'suspended' | 'banned' | 'pending' | 'rejected' | 'approved';
  createdAt: Date;
  lastLogin?: Date;
  profileImage?: string;
  profilePhoto?: string;
  // Extended registration information
  phone?: string;
  dateOfBirth?: Date;
  country?: string;
  city?: string;
  bio?: string;
  website?: string;
  linkedIn?: string;
  twitter?: string;
  github?: string;
  education?: string;
  experience?: string;
  interests?: string[];
  preferredLanguage?: string;
  timezone?: string;
  emailVerified?: boolean;
  phoneVerified?: boolean;
  twoFactorEnabled?: boolean;
  marketingOptIn?: boolean;
  lastPasswordChange?: Date;
  loginCount?: number;
  registrationSource?: string;
  referralCode?: string;
  referredBy?: string;
}

interface EnrollmentData {
  id: string;
  courseId: string;
  courseTitle: string;
  enrolledAt: Date;
  progress: number;
  completed: boolean;
  lastAccessed?: Date;
}

interface CourseData {
  id: string;
  title: string;
  description: string;
  status: string;
  createdAt: Date;
  enrollmentCount: number;
  rating: number;
  reviewCount: number;
}

interface UserDetailsDialogProps {
  user: UserData | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function UserDetailsDialog({ user, open, onOpenChange }: UserDetailsDialogProps) {
  const [loading, setLoading] = useState(false);
  const [enrollments, setEnrollments] = useState<EnrollmentData[]>([]);
  const [courses, setCourses] = useState<CourseData[]>([]);
  const [activityStats, setActivityStats] = useState({
    totalLogins: 0,
    avgSessionDuration: 0,
    lastActiveDate: null as Date | null,
    coursesCompleted: 0,
    certificatesEarned: 0,
    totalWatchTime: 0
  });

  useEffect(() => {
    if (user && open) {
      loadUserDetails();
    }
  }, [user, open]);

  const loadUserDetails = async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      // Load enrollments for students
      if (user.role === 'student') {
        const enrollmentsQuery = query(
          collection(db, 'enrollments'),
          where('userId', '==', user.id)
        );
        const enrollmentsSnapshot = await getDocs(enrollmentsQuery);
        const enrollmentsData = await Promise.all(
          enrollmentsSnapshot.docs.map(async (enrollmentDoc) => {
            const enrollmentData = enrollmentDoc.data();
            // Get course details
            const courseDoc = await getDoc(doc(db, 'courses', enrollmentData.courseId));
            const courseData = courseDoc.exists() ? courseDoc.data() : null;
            
            return {
              id: enrollmentDoc.id,
              courseId: enrollmentData.courseId,
              courseTitle: courseData?.title || 'Unknown Course',
              enrolledAt: enrollmentData.enrolledAt?.toDate() || new Date(),
              progress: enrollmentData.progress || 0,
              completed: enrollmentData.completed || false,
              lastAccessed: enrollmentData.lastAccessed?.toDate()
            };
          })
        );
        setEnrollments(enrollmentsData);
      }

      // Load courses for tutors
      if (user.role === 'tutor') {
        const coursesQuery = query(
          collection(db, 'courses'),
          where('tutorId', '==', user.id)
        );
        const coursesSnapshot = await getDocs(coursesQuery);
        const coursesData = await Promise.all(
          coursesSnapshot.docs.map(async (courseDoc) => {
            const courseData = courseDoc.data();
            
            // Get enrollment count
            const enrollmentsQuery = query(
              collection(db, 'enrollments'),
              where('courseId', '==', courseDoc.id)
            );
            const enrollmentsSnapshot = await getDocs(enrollmentsQuery);
            
            // Get reviews
            const reviewsQuery = query(
              collection(db, 'reviews'),
              where('courseId', '==', courseDoc.id)
            );
            const reviewsSnapshot = await getDocs(reviewsQuery);
            const reviews = reviewsSnapshot.docs.map(doc => doc.data());
            const avgRating = reviews.length > 0 
              ? reviews.reduce((sum, review) => sum + (review.rating || 0), 0) / reviews.length
              : 0;

            return {
              id: courseDoc.id,
              title: courseData.title || 'Untitled Course',
              description: courseData.description || '',
              status: courseData.status || 'draft',
              createdAt: courseData.createdAt?.toDate() || new Date(),
              enrollmentCount: enrollmentsSnapshot.size,
              rating: Math.round(avgRating * 10) / 10,
              reviewCount: reviewsSnapshot.size
            };
          })
        );
        setCourses(coursesData);
      }

      // Calculate activity stats
      const completedCourses = enrollments.filter(e => e.completed).length;
      setActivityStats({
        totalLogins: user.loginCount || 0,
        avgSessionDuration: 0, // Would need session tracking
        lastActiveDate: user.lastLogin || null,
        coursesCompleted: completedCourses,
        certificatesEarned: completedCourses, // Assuming 1:1 ratio
        totalWatchTime: 0 // Would need video tracking
      });
    } catch (error) {
      console.error('Error loading user details:', error);
      toast.error('Failed to load user details');
    } finally {
      setLoading(false);
    }
  };

  const getUserRoleBadge = (role: string) => {
    const variants = {
      student: 'default',
      tutor: 'secondary',
      admin: 'destructive'
    } as const;
    
    return (
      <Badge variant={variants[role as keyof typeof variants] || 'default'}>
        {role.charAt(0).toUpperCase() + role.slice(1)}
      </Badge>
    );
  };

  const getUserStatusBadge = (status: string) => {
    const config = {
      active: { variant: 'default' as const, icon: CheckCircle, color: 'text-green-600' },
      suspended: { variant: 'secondary' as const, icon: AlertTriangle, color: 'text-yellow-600' },
      banned: { variant: 'destructive' as const, icon: XCircle, color: 'text-red-600' },
      pending: { variant: 'outline' as const, icon: Clock, color: 'text-blue-600' }
    };
    
    const statusConfig = config[status as keyof typeof config] || config.active;
    const Icon = statusConfig.icon;
    
    return (
      <Badge variant={statusConfig.variant} className="flex items-center gap-1">
        <Icon className={`h-3 w-3 ${statusConfig.color}`} />
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  if (!user) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full overflow-hidden">
              <img 
                src={user.profilePhoto || user.profileImage || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=6366f1&color=ffffff`} 
                alt={user.name}
                className="w-full h-full object-cover"
              />
            </div>
            <div>
              <h2 className="text-xl font-semibold">{user.name}</h2>
              <div className="flex items-center gap-2 mt-1">
                {getUserRoleBadge(user.role)}
                {getUserStatusBadge(user.status)}
              </div>
            </div>
          </DialogTitle>
          <DialogDescription>
            Comprehensive user information and activity details
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="max-h-[70vh]">
          <Tabs defaultValue="profile" className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="profile">Profile</TabsTrigger>
              <TabsTrigger value="activity">Activity</TabsTrigger>
              <TabsTrigger value="courses">
                {user.role === 'student' ? 'Enrollments' : 'Courses'}
              </TabsTrigger>
              <TabsTrigger value="security">Security</TabsTrigger>
            </TabsList>

            <TabsContent value="profile" className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Basic Information */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <User className="h-5 w-5" />
                      Basic Information
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-medium text-muted-foreground">Full Name</label>
                        <p className="font-medium">{user.name}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-muted-foreground">Email</label>
                        <p className="font-medium break-all">{user.email}</p>
                      </div>
                    </div>
                    
                    {user.phone && (
                      <div>
                        <label className="text-sm font-medium text-muted-foreground">Phone</label>
                        <p className="font-medium">{user.phone}</p>
                      </div>
                    )}
                    
                    {user.dateOfBirth && (
                      <div>
                        <label className="text-sm font-medium text-muted-foreground">Date of Birth</label>
                        <p className="font-medium">{format(user.dateOfBirth, 'MMMM d, yyyy')}</p>
                      </div>
                    )}
                    
                    <div className="grid grid-cols-2 gap-4">
                      {user.country && (
                        <div>
                          <label className="text-sm font-medium text-muted-foreground">Country</label>
                          <p className="font-medium">{user.country}</p>
                        </div>
                      )}
                      {user.city && (
                        <div>
                          <label className="text-sm font-medium text-muted-foreground">City</label>
                          <p className="font-medium">{user.city}</p>
                        </div>
                      )}
                    </div>
                    
                    {user.bio && (
                      <div>
                        <label className="text-sm font-medium text-muted-foreground">Bio</label>
                        <p className="text-sm">{user.bio}</p>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Registration Details */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Calendar className="h-5 w-5" />
                      Registration Details
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Joined Date</label>
                      <p className="font-medium">{format(user.createdAt, 'MMMM d, yyyy \\at h:mm a')}</p>
                    </div>
                    
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Last Login</label>
                      <p className="font-medium">
                        {user.lastLogin ? format(user.lastLogin, 'MMMM d, yyyy \\at h:mm a') : 'Never logged in'}
                      </p>
                    </div>
                    
                    {user.registrationSource && (
                      <div>
                        <label className="text-sm font-medium text-muted-foreground">Registration Source</label>
                        <p className="font-medium">{user.registrationSource}</p>
                      </div>
                    )}
                    
                    {user.referredBy && (
                      <div>
                        <label className="text-sm font-medium text-muted-foreground">Referred By</label>
                        <p className="font-medium">{user.referredBy}</p>
                      </div>
                    )}
                    
                    {user.preferredLanguage && (
                      <div>
                        <label className="text-sm font-medium text-muted-foreground">Preferred Language</label>
                        <p className="font-medium">{user.preferredLanguage}</p>
                      </div>
                    )}
                    
                    {user.timezone && (
                      <div>
                        <label className="text-sm font-medium text-muted-foreground">Timezone</label>
                        <p className="font-medium">{user.timezone}</p>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Social Links */}
                {(user.website || user.linkedIn || user.twitter || user.github) && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Globe className="h-5 w-5" />
                        Social Links
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {user.website && (
                        <div className="flex items-center gap-2">
                          <Globe className="h-4 w-4 text-muted-foreground" />
                          <a href={user.website} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                            {user.website}
                          </a>
                        </div>
                      )}
                      {user.linkedIn && (
                        <div className="flex items-center gap-2">
                          <span className="text-muted-foreground text-sm">LinkedIn:</span>
                          <a href={user.linkedIn} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                            {user.linkedIn}
                          </a>
                        </div>
                      )}
                      {user.twitter && (
                        <div className="flex items-center gap-2">
                          <span className="text-muted-foreground text-sm">Twitter:</span>
                          <a href={user.twitter} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                            {user.twitter}
                          </a>
                        </div>
                      )}
                      {user.github && (
                        <div className="flex items-center gap-2">
                          <span className="text-muted-foreground text-sm">GitHub:</span>
                          <a href={user.github} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                            {user.github}
                          </a>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )}

                {/* Professional Information */}
                {(user.education || user.experience || user.interests) && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <GraduationCap className="h-5 w-5" />
                        Professional Information
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {user.education && (
                        <div>
                          <label className="text-sm font-medium text-muted-foreground">Education</label>
                          <p className="text-sm">{user.education}</p>
                        </div>
                      )}
                      {user.experience && (
                        <div>
                          <label className="text-sm font-medium text-muted-foreground">Experience</label>
                          <p className="text-sm">{user.experience}</p>
                        </div>
                      )}
                      {user.interests && user.interests.length > 0 && (
                        <div>
                          <label className="text-sm font-medium text-muted-foreground">Interests</label>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {user.interests.map((interest, index) => (
                              <Badge key={index} variant="outline" className="text-xs">
                                {interest}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )}
              </div>
            </TabsContent>

            <TabsContent value="activity" className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Total Logins</p>
                        <p className="text-2xl font-bold">{activityStats.totalLogins}</p>
                      </div>
                      <Activity className="h-8 w-8 text-blue-500" />
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Courses Completed</p>
                        <p className="text-2xl font-bold">{activityStats.coursesCompleted}</p>
                      </div>
                      <Award className="h-8 w-8 text-green-500" />
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Certificates Earned</p>
                        <p className="text-2xl font-bold">{activityStats.certificatesEarned}</p>
                      </div>
                      <Star className="h-8 w-8 text-yellow-500" />
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="courses" className="space-y-6">
              {user.role === 'student' ? (
                <Card>
                  <CardHeader>
                    <CardTitle>Course Enrollments</CardTitle>
                    <CardDescription>All courses this student is enrolled in</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {loading ? (
                      <div className="text-center py-4">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                      </div>
                    ) : enrollments.length > 0 ? (
                      <div className="space-y-4">
                        {enrollments.map((enrollment) => (
                          <div key={enrollment.id} className="flex items-center justify-between p-4 border rounded-lg">
                            <div className="flex-1">
                              <h4 className="font-medium">{enrollment.courseTitle}</h4>
                              <p className="text-sm text-muted-foreground">
                                Enrolled: {format(enrollment.enrolledAt, 'MMM d, yyyy')}
                              </p>
                              {enrollment.lastAccessed && (
                                <p className="text-sm text-muted-foreground">
                                  Last accessed: {format(enrollment.lastAccessed, 'MMM d, yyyy')}
                                </p>
                              )}
                            </div>
                            <div className="text-right">
                              <div className="flex items-center gap-2">
                                <span className="text-sm font-medium">{enrollment.progress}%</span>
                                {enrollment.completed && (
                                  <Badge variant="default" className="bg-green-100 text-green-800">
                                    Completed
                                  </Badge>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-center text-muted-foreground py-4">No course enrollments found</p>
                    )}
                  </CardContent>
                </Card>
              ) : (
                <Card>
                  <CardHeader>
                    <CardTitle>Created Courses</CardTitle>
                    <CardDescription>All courses created by this tutor</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {loading ? (
                      <div className="text-center py-4">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                      </div>
                    ) : courses.length > 0 ? (
                      <div className="space-y-4">
                        {courses.map((course) => (
                          <div key={course.id} className="flex items-center justify-between p-4 border rounded-lg">
                            <div className="flex-1">
                              <h4 className="font-medium">{course.title}</h4>
                              <p className="text-sm text-muted-foreground line-clamp-2">{course.description}</p>
                              <p className="text-sm text-muted-foreground">
                                Created: {format(course.createdAt, 'MMM d, yyyy')}
                              </p>
                            </div>
                            <div className="text-right space-y-1">
                              <Badge variant={course.status === 'published' ? 'default' : 'secondary'}>
                                {course.status}
                              </Badge>
                              <div className="text-sm text-muted-foreground">
                                <div className="flex items-center gap-1">
                                  <Users className="h-3 w-3" />
                                  {course.enrollmentCount} students
                                </div>
                                <div className="flex items-center gap-1">
                                  <Star className="h-3 w-3" />
                                  {course.rating} ({course.reviewCount} reviews)
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-center text-muted-foreground py-4">No courses found</p>
                    )}
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="security" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Shield className="h-5 w-5" />
                    Security Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center gap-2">
                        <Mail className="h-4 w-4" />
                        <span className="text-sm">Email Verified</span>
                      </div>
                      {user.emailVerified ? (
                        <CheckCircle className="h-4 w-4 text-green-600" />
                      ) : (
                        <XCircle className="h-4 w-4 text-red-600" />
                      )}
                    </div>
                    
                    <div className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center gap-2">
                        <Phone className="h-4 w-4" />
                        <span className="text-sm">Phone Verified</span>
                      </div>
                      {user.phoneVerified ? (
                        <CheckCircle className="h-4 w-4 text-green-600" />
                      ) : (
                        <XCircle className="h-4 w-4 text-red-600" />
                      )}
                    </div>
                    
                    <div className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center gap-2">
                        <Shield className="h-4 w-4" />
                        <span className="text-sm">Two-Factor Auth</span>
                      </div>
                      {user.twoFactorEnabled ? (
                        <CheckCircle className="h-4 w-4 text-green-600" />
                      ) : (
                        <XCircle className="h-4 w-4 text-red-600" />
                      )}
                    </div>
                    
                    <div className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center gap-2">
                        <Mail className="h-4 w-4" />
                        <span className="text-sm">Marketing Emails</span>
                      </div>
                      {user.marketingOptIn ? (
                        <CheckCircle className="h-4 w-4 text-green-600" />
                      ) : (
                        <XCircle className="h-4 w-4 text-red-600" />
                      )}
                    </div>
                  </div>
                  
                  {user.lastPasswordChange && (
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Last Password Change</label>
                      <p className="font-medium">{format(user.lastPasswordChange, 'MMMM d, yyyy \\at h:mm a')}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}