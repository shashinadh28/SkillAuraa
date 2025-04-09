"use client";

import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { useNotifications } from '@/hooks/use-notifications';
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle,
  CardFooter
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { 
  Search, 
  CheckCircle, 
  XCircle,
  Eye,
  Clock,
  AlertCircle,
  Filter,
  BookOpen,
  ArrowLeft,
  ChevronUp,
  ChevronDown,
  Video,
  FileText,
  HelpCircle,
  ExternalLink,
  ClipboardList
} from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { Textarea } from '@/components/ui/textarea';
import { 
  collection, 
  query, 
  where, 
  orderBy, 
  getDocs, 
  doc, 
  updateDoc, 
  Timestamp,
  onSnapshot,
  getDoc
} from 'firebase/firestore';
import { db } from '@/lib/firebase/config';

// Course type definition
interface Course {
  id: string;
  title: string;
  description: string;
  tutorId: string;
  tutorName: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: Date;
  updatedAt: Date;
  category: string;
  modules: Module[];
  level: 'beginner' | 'intermediate' | 'advanced';
  price: number;
  thumbnail?: string;
  rejectionReason?: string;
}

interface Module {
  id: string;
  title: string;
  description: string;
  order: number;
  contents: ModuleContent[];
}

interface ModuleContent {
  id: string;
  title: string;
  type: 'video' | 'text' | 'quiz' | 'assignment';
  content: string;
  description?: string;
  duration?: number;
  order: number;
}

export default function CourseApprovalPage() {
  const { user } = useAuth();
  const { addCourseApprovalNotification } = useNotifications();
  const [courses, setCourses] = useState<Course[]>([]);
  const [filteredCourses, setFilteredCourses] = useState<Course[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all-categories');
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('pending');
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [categories, setCategories] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        setLoading(true);
        const coursesRef = collection(db, 'courses');
        const q = query(
          coursesRef,
          where('status', 'in', ['pending', 'approved', 'rejected'])
        );
        const querySnapshot = await getDocs(q);
        const coursesData = querySnapshot.docs.map(doc => {
          const data = doc.data();
          return {
            id: doc.id,
            ...data,
            createdAt: data.createdAt?.toDate() || new Date(),
            updatedAt: data.updatedAt?.toDate() || new Date()
          };
        }) as Course[];
        setCourses(coursesData);
      } catch (error) {
        console.error('Error fetching courses:', error);
        toast.error('Failed to fetch courses');
      } finally {
        setLoading(false);
      }
    };

    fetchCourses();
  }, []);

  useEffect(() => {
    let filtered = [...courses];
    
    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(course =>
        course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        course.tutorName.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    // Filter by category
    if (categoryFilter !== 'all-categories') {
      filtered = filtered.filter(course => course.category === categoryFilter);
    }
    
    // Filter by status based on active tab
    if (activeTab === 'pending') {
      filtered = filtered.filter(course => course.status === 'pending');
    } else if (activeTab === 'approved') {
      filtered = filtered.filter(course => course.status === 'approved');
    } else if (activeTab === 'rejected') {
      filtered = filtered.filter(course => course.status === 'rejected');
    }
    
    setFilteredCourses(filtered);
  }, [courses, searchTerm, categoryFilter, activeTab]);

  const handleTabChange = (value: string) => {
    setActiveTab(value);
    setSearchTerm('');
    setCategoryFilter('');
  };

  const handleApprove = async (courseId: string) => {
    try {
      setIsLoading(true);
      const courseRef = doc(db, 'courses', courseId);
      await updateDoc(courseRef, {
        status: 'approved',
        updatedAt: new Date()
      });
      
      // Update local state
      setCourses(prevCourses => 
        prevCourses.map(course => 
          course.id === courseId 
            ? { ...course, status: 'approved', updatedAt: new Date() }
            : course
        )
      );
      
      toast.success('Course approved successfully');
    } catch (error) {
      console.error('Error approving course:', error);
      toast.error('Failed to approve course');
    } finally {
      setIsLoading(false);
    }
  };

  const handleReject = async (courseId: string, reason: string) => {
    try {
      setIsLoading(true);
      const courseRef = doc(db, 'courses', courseId);
      await updateDoc(courseRef, {
        status: 'rejected',
        rejectionReason: reason,
        updatedAt: new Date()
      });
      
      // Update local state
      setCourses(prevCourses => 
        prevCourses.map(course => 
          course.id === courseId 
            ? { ...course, status: 'rejected', rejectionReason: reason, updatedAt: new Date() }
            : course
        )
      );
      
      toast.success('Course rejected successfully');
    } catch (error) {
      console.error('Error rejecting course:', error);
      toast.error('Failed to reject course');
    } finally {
      setIsLoading(false);
    }
  };

  const statusCounts = {
    pending: courses.filter(course => course.status === 'pending').length,
    approved: courses.filter(course => course.status === 'approved').length,
    rejected: courses.filter(course => course.status === 'rejected').length
  };

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Course Approval</h1>
          <p className="text-muted-foreground">Loading courses...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold">Course Approval System</h1>
        <p className="text-muted-foreground">
          Review and approve courses submitted by tutors
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Course Overview</CardTitle>
            <CardDescription>
              Manage course approvals and rejections
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{courses.length}</div>
            <p className="text-xs text-muted-foreground">
              Total courses submitted
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Pending</CardTitle>
            <CardDescription>
              Courses awaiting review
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {courses.filter(course => course.status === 'pending').length}
            </div>
            <p className="text-xs text-muted-foreground">
              Pending approval
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Approved</CardTitle>
            <CardDescription>
              Courses ready for students
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {courses.filter(course => course.status === 'approved').length}
            </div>
            <p className="text-xs text-muted-foreground">
              Ready to publish
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Rejected</CardTitle>
            <CardDescription>
              Courses needing revision
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {courses.filter(course => course.status === 'rejected').length}
            </div>
            <p className="text-xs text-muted-foreground">
              Sent back to tutors
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-4">
        <div>
          <h2 className="text-xl font-bold">Filter Courses</h2>
          <p className="text-muted-foreground">
            Search for specific courses or filter by category
          </p>
        </div>
        
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Search by title or tutor..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <div>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="border rounded-md px-3 py-2 w-full md:w-auto"
            >
              <option value="all-categories">All Categories</option>
              {categories.map((category) => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {!selectedCourse ? (
        <Tabs value={activeTab} onValueChange={handleTabChange}>
          <TabsList className="mb-4">
            <TabsTrigger value="pending">
              Pending ({courses.filter(course => course.status === 'pending').length})
            </TabsTrigger>
            <TabsTrigger value="approved">
              Approved ({courses.filter(course => course.status === 'approved').length})
            </TabsTrigger>
            <TabsTrigger value="rejected">
              Rejected ({courses.filter(course => course.status === 'rejected').length})
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="pending" className="space-y-4">
            {loading ? (
              <div className="text-center py-8">Loading courses...</div>
            ) : filteredCourses.length === 0 ? (
              <div className="text-center py-8">
                <Clock className="mx-auto h-12 w-12 text-muted-foreground" />
                <h3 className="mt-4 text-lg font-semibold">No pending courses</h3>
                <p className="text-muted-foreground">
                  All submitted courses have been reviewed
                </p>
              </div>
            ) : (
              <CourseTable courses={filteredCourses} onViewDetails={setSelectedCourse} />
            )}
          </TabsContent>
          
          <TabsContent value="approved" className="space-y-4">
            {loading ? (
              <div className="text-center py-8">Loading courses...</div>
            ) : filteredCourses.length === 0 ? (
              <div className="text-center py-8">
                <CheckCircle className="mx-auto h-12 w-12 text-muted-foreground" />
                <h3 className="mt-4 text-lg font-semibold">No approved courses</h3>
                <p className="text-muted-foreground">
                  Approved courses will appear here
                </p>
              </div>
            ) : (
              <div>
                <div className="mb-4">
                  <h3 className="text-lg font-semibold">Approved Courses</h3>
                  <p className="text-muted-foreground">
                    These courses have been approved and are ready for students
                  </p>
                </div>
                <div className="space-y-4">
                  {filteredCourses.map(course => (
                    <Card key={course.id} className="overflow-hidden">
                      <div className="flex flex-col md:flex-row">
                        {course.thumbnail && (
                          <div className="w-full md:w-48 h-32 md:h-auto overflow-hidden">
                            <img 
                              src={course.thumbnail} 
                              alt={course.title} 
                              className="w-full h-full object-cover"
                            />
                          </div>
                        )}
                        <div className="p-4 flex-grow">
                          <h3 className="text-lg font-semibold">{course.title}</h3>
                          <p className="text-sm text-muted-foreground line-clamp-2 mb-2">
                            {course.description}
                          </p>
                          <div className="flex items-center gap-2 text-sm">
                            <Badge variant="outline">{course.category}</Badge>
                            <span className="text-muted-foreground">{course.level}</span>
                            <span className="text-muted-foreground">•</span>
                            <span className="text-muted-foreground">Tutor: {course.tutorName}</span>
                          </div>
                          <p className="text-sm mt-2">
                            Approved on: {format(course.updatedAt, 'MMM d, yyyy')}
                          </p>
                        </div>
                        <div className="p-4 flex items-center">
                          <Button 
                            variant="outline" 
                            onClick={() => setSelectedCourse(course)}
                          >
                            <Eye className="h-4 w-4 mr-2" />
                            View Details
                          </Button>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            )}
          </TabsContent>
          
          <TabsContent value="rejected" className="space-y-4">
            {loading ? (
              <div className="text-center py-8">Loading courses...</div>
            ) : filteredCourses.length === 0 ? (
              <div className="text-center py-8">
                <AlertCircle className="mx-auto h-12 w-12 text-muted-foreground" />
                <h3 className="mt-4 text-lg font-semibold">No rejected courses</h3>
                <p className="text-muted-foreground">
                  Rejected courses will appear here
                </p>
              </div>
            ) : (
              <div>
                <div className="mb-4">
                  <h3 className="text-lg font-semibold">Rejected Courses</h3>
                  <p className="text-muted-foreground">
                    These courses need revision before they can be approved
                  </p>
                </div>
                <div className="space-y-4">
                  {filteredCourses.map(course => (
                    <Card key={course.id} className="overflow-hidden border-red-100">
                      <div className="flex flex-col md:flex-row">
                        {course.thumbnail && (
                          <div className="w-full md:w-48 h-32 md:h-auto overflow-hidden">
                            <img 
                              src={course.thumbnail} 
                              alt={course.title} 
                              className="w-full h-full object-cover"
                            />
                          </div>
                        )}
                        <div className="p-4 flex-grow">
                          <h3 className="text-lg font-semibold">{course.title}</h3>
                          <p className="text-sm text-muted-foreground line-clamp-2 mb-2">
                            {course.description}
                          </p>
                          <div className="flex items-center gap-2 text-sm">
                            <Badge variant="outline">{course.category}</Badge>
                            <span className="text-muted-foreground">{course.level}</span>
                            <span className="text-muted-foreground">•</span>
                            <span className="text-muted-foreground">Tutor: {course.tutorName}</span>
                          </div>
                          <div className="mt-2 text-sm">
                            <p className="font-medium text-red-600">Reason for rejection:</p>
                            <p className="text-muted-foreground">{course.rejectionReason}</p>
                          </div>
                        </div>
                        <div className="p-4 flex items-center">
                          <Button 
                            variant="outline" 
                            onClick={() => setSelectedCourse(course)}
                          >
                            <Eye className="h-4 w-4 mr-2" />
                            View Details
                          </Button>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            )}
          </TabsContent>
        </Tabs>
      ) : (
        <CourseDetailView 
          course={selectedCourse} 
          onBack={() => setSelectedCourse(null)}
          onApprove={() => handleApprove(selectedCourse.id)}
          onReject={(reason) => handleReject(selectedCourse.id, reason)}
          rejectionReason={rejectionReason}
          setRejectionReason={setRejectionReason}
        />
      )}
    </div>
  );
}

function CourseTable({ 
  courses, 
  onViewDetails 
}: { 
  courses: Course[], 
  onViewDetails: (course: Course) => void 
}) {
  if (!courses.length) {
    return (
      <div className="py-8 text-center text-muted-foreground">
        No courses found matching your criteria
      </div>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Course Title</TableHead>
          <TableHead>Tutor</TableHead>
          <TableHead>Category</TableHead>
          <TableHead>Submitted</TableHead>
          <TableHead>Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {courses.map(course => (
          <TableRow key={course.id}>
            <TableCell>
              <div className="font-medium">{course.title}</div>
              <div className="text-sm text-muted-foreground truncate max-w-[200px]">
                {course.description}
              </div>
            </TableCell>
            <TableCell>{course.tutorName}</TableCell>
            <TableCell>
              <Badge variant="outline">{course.category}</Badge>
            </TableCell>
            <TableCell>
              {course.createdAt instanceof Date 
                ? format(course.createdAt, 'MMM d, yyyy')
                : format(new Date(course.createdAt), 'MMM d, yyyy')}
            </TableCell>
            <TableCell>
              <Button 
                size="sm" 
                variant="outline"
                onClick={() => onViewDetails(course)}
              >
                <Eye className="h-4 w-4 mr-1" /> View Details
              </Button>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

interface CourseDetailViewProps {
  course: Course;
  onBack: () => void;
  onApprove: () => void;
  onReject: (reason: string) => void;
  rejectionReason: string;
  setRejectionReason: (reason: string) => void;
}

function CourseDetailView({ 
  course, 
  onBack, 
  onApprove, 
  onReject,
  rejectionReason,
  setRejectionReason
}: CourseDetailViewProps) {
  const [expandedModule, setExpandedModule] = useState<string | null>(null);

  // Ensure modules is always an array
  const modules = course.modules || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center mb-4">
        <Button variant="ghost" size="icon" onClick={onBack}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <h2 className="text-2xl font-semibold ml-2">Course Review</h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Course overview card */}
        <Card className="col-span-1">
          <CardHeader>
            <CardTitle>Course Overview</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {course.thumbnail && (
              <div className="mb-4">
                <img 
                  src={course.thumbnail} 
                  alt={course.title} 
                  className="w-full h-40 object-cover rounded-md" 
                />
              </div>
            )}
            <h3 className="text-xl font-semibold">{course.title}</h3>
            <p className="text-muted-foreground">{course.description}</p>
            
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div>
                <p className="font-medium">Tutor</p>
                <p>{course.tutorName}</p>
              </div>
              <div>
                <p className="font-medium">Category</p>
                <p>{course.category}</p>
              </div>
              <div>
                <p className="font-medium">Level</p>
                <p className="capitalize">{course.level}</p>
              </div>
              <div>
                <p className="font-medium">Price</p>
                <p>₹{course.price?.toLocaleString() || '0'}</p>
              </div>
              <div>
                <p className="font-medium">Modules</p>
                <p>{modules.length}</p>
              </div>
              <div>
                <p className="font-medium">Created</p>
                <p>{format(course.createdAt, 'dd MMM yyyy')}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Course content card */}
        <Card className="col-span-1 lg:col-span-2">
          <CardHeader>
            <CardTitle>Course Content</CardTitle>
            <CardDescription>
              Review all modules and content for this course
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 max-h-[600px] overflow-y-auto">
            {modules.length > 0 ? (
              modules.map((module) => (
                <div key={module.id} className="border rounded-md">
                  <div 
                    className="p-4 bg-muted/30 flex justify-between items-center cursor-pointer"
                    onClick={() => setExpandedModule(expandedModule === module.id ? null : module.id)}
                  >
                    <div>
                      <h3 className="font-medium">Module {module.order}: {module.title}</h3>
                      <p className="text-sm text-muted-foreground">{module.description}</p>
                    </div>
                    <div>
                      {expandedModule === module.id ? (
                        <ChevronUp className="h-5 w-5" />
                      ) : (
                        <ChevronDown className="h-5 w-5" />
                      )}
                    </div>
                  </div>
                  
                  {expandedModule === module.id && module.contents && (
                    <div className="p-4 border-t space-y-4">
                      {module.contents.map((content) => (
                        <div key={content.id} className="border-b pb-4 last:border-0 last:pb-0">
                          <div className="flex items-center gap-2">
                            {content.type === 'video' && <Video className="h-4 w-4" />}
                            {content.type === 'text' && <FileText className="h-4 w-4" />}
                            {content.type === 'quiz' && <HelpCircle className="h-4 w-4" />}
                            {content.type === 'assignment' && <ClipboardList className="h-4 w-4" />}
                            <h4 className="font-medium">{content.title}</h4>
                            <Badge variant="outline" className="ml-auto">
                              {content.type}
                              {content.duration && ` • ${content.duration} min`}
                            </Badge>
                          </div>
                          
                          {content.description && (
                            <p className="text-sm text-muted-foreground mt-1">{content.description}</p>
                          )}
                          
                          {content.type === 'text' && (
                            <div className="mt-2 p-3 bg-muted/30 rounded-md text-sm">
                              <p className="whitespace-pre-wrap">{content.content}</p>
                            </div>
                          )}
                          
                          {content.type === 'video' && (
                            <div className="mt-2">
                              <Button variant="outline" size="sm">
                                <ExternalLink className="h-4 w-4 mr-2" />
                                View Video
                              </Button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                No modules have been added to this course yet.
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Approval actions */}
      <Card>
        <CardHeader>
          <CardTitle>Approval Decision</CardTitle>
          <CardDescription>
            Review the course content carefully before making a decision
          </CardDescription>
        </CardHeader>
        <CardContent>
          {course.status === 'pending' && (
            <div className="space-y-4">
              <div className="flex flex-col space-y-2">
                <label htmlFor="rejectionReason" className="text-sm font-medium">
                  Rejection Reason (required if rejecting)
                </label>
                <Textarea
                  id="rejectionReason"
                  placeholder="Provide clear feedback for the tutor on why the course was rejected"
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  rows={4}
                />
              </div>
              
              <div className="flex justify-end space-x-2">
                <Button
                  variant="destructive"
                  onClick={() => onReject(rejectionReason)}
                >
                  <XCircle className="h-4 w-4 mr-2" />
                  Reject Course
                </Button>
                <Button onClick={() => onApprove()}>
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Approve Course
                </Button>
              </div>
            </div>
          )}

          {course.status === 'approved' && (
            <div className="bg-green-50 p-4 rounded-md border border-green-200">
              <div className="flex items-center text-green-700">
                <CheckCircle className="h-5 w-5 mr-2" />
                <p className="font-medium">This course has been approved</p>
              </div>
            </div>
          )}

          {course.status === 'rejected' && (
            <div className="bg-red-50 p-4 rounded-md border border-red-200">
              <div className="flex items-center text-red-700">
                <XCircle className="h-5 w-5 mr-2" />
                <p className="font-medium">This course was rejected</p>
              </div>
              {course.rejectionReason && (
                <div className="mt-2 text-sm text-red-700">
                  <p className="font-medium">Reason:</p>
                  <p>{course.rejectionReason}</p>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
} 