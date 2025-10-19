'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  BookOpen,
  Search,
  Eye,
  Trash2,
  AlertTriangle,
  Users,
  Calendar,
  DollarSign,
  Star,
  Filter,
} from 'lucide-react';
import { collection, getDocs, doc, getDoc, query, where, orderBy, writeBatch, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import { deleteVideo } from '@/lib/bunny/config';
import { toast } from 'sonner';

interface Course {
  id: string;
  title: string;
  description: string;
  tutorId: string;
  tutorName: string;
  tutorEmail: string;
  status: 'draft' | 'pending' | 'approved' | 'published' | 'rejected' | 'archived';
  price: number;
  enrolledStudents: number;
  rating: number;
  reviewCount: number;
  createdAt: any;
  updatedAt: any;
  modules?: any[];
  category?: string;
  level?: string;
}

interface CourseStats {
  total: number;
  published: number;
  pending: number;
  draft: number;
  archived: number;
}

export default function AdminCoursesPage() {
  const { user } = useAuth();
  const [courses, setCourses] = useState<Course[]>([]);
  const [stats, setStats] = useState<CourseStats>({ total: 0, published: 0, pending: 0, draft: 0, archived: 0 });
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'draft' | 'pending' | 'approved' | 'published' | 'rejected' | 'archived'>('all');
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletionReason, setDeletionReason] = useState('');
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    if (user?.role === 'admin') {
      loadCourses();
    }
  }, [user]);

  const loadCourses = async () => {
    try {
      setLoading(true);
      const coursesRef = collection(db, 'courses');
      const coursesQuery = query(coursesRef, orderBy('createdAt', 'desc'));
      const snapshot = await getDocs(coursesQuery);
      
      const coursesData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate?.() || new Date(),
        updatedAt: doc.data().updatedAt?.toDate?.() || new Date(),
      })) as Course[];
      
      setCourses(coursesData);
      
      // Calculate stats
      const newStats = {
        total: coursesData.length,
        published: coursesData.filter(c => c.status === 'published' || c.status === 'approved').length,
        pending: coursesData.filter(c => c.status === 'pending').length,
        draft: coursesData.filter(c => c.status === 'draft').length,
        archived: coursesData.filter(c => c.status === 'archived').length,
      };
      setStats(newStats);
    } catch (error) {
      console.error('Error loading courses:', error);
      toast.error('Failed to load courses');
    } finally {
      setLoading(false);
    }
  };

  const handleViewCourse = (course: Course) => {
    setSelectedCourse(course);
    setViewDialogOpen(true);
  };

  const handleDeleteCourse = (course: Course) => {
    setSelectedCourse(course);
    setDeletionReason('');
    setDeleteDialogOpen(true);
  };

  const confirmDeleteCourse = async () => {
    if (!selectedCourse || !deletionReason.trim()) {
      toast.error('Please provide a reason for deletion');
      return;
    }

    try {
      setProcessing(true);
      
      // Get course data to extract video IDs
      const courseRef = doc(db, 'courses', selectedCourse.id);
      const courseDoc = await getDoc(courseRef);
      
      if (!courseDoc.exists()) {
        toast.error('Course not found');
        return;
      }

      const courseData = courseDoc.data();
      const modules = courseData.modules || [];
      
      // Extract video IDs from all modules
      const videoIds: string[] = [];
      modules.forEach((module: any) => {
        if (module.contents) {
          module.contents.forEach((content: any) => {
            if (content.type === 'video' && content.videoId) {
              videoIds.push(content.videoId);
            }
          });
        }
      });

      // Delete videos from Bunny.net
      for (const videoId of videoIds) {
        try {
          await deleteVideo(videoId);
        } catch (error) {
          console.error(`Failed to delete video ${videoId}:`, error);
        }
      }

      // Create batch operation for Firestore deletions
      const batch = writeBatch(db);

      // 1. Delete course enrollments
      const enrollmentsQuery = query(
        collection(db, 'enrollments'),
        where('courseId', '==', selectedCourse.id)
      );
      const enrollmentsSnapshot = await getDocs(enrollmentsQuery);
      enrollmentsSnapshot.docs.forEach(doc => {
        batch.delete(doc.ref);
      });

      // 2. Delete course progress
      const progressQuery = query(
        collection(db, 'progress'),
        where('courseId', '==', selectedCourse.id)
      );
      const progressSnapshot = await getDocs(progressQuery);
      progressSnapshot.docs.forEach(doc => {
        batch.delete(doc.ref);
      });

      // 3. Delete course reviews/ratings
      const reviewsQuery = query(
        collection(db, 'reviews'),
        where('courseId', '==', selectedCourse.id)
      );
      const reviewsSnapshot = await getDocs(reviewsQuery);
      reviewsSnapshot.docs.forEach(doc => {
        batch.delete(doc.ref);
      });

      // 4. Delete the course itself
      batch.delete(courseRef);

      // 5. Log the admin deletion action
      const adminLogRef = doc(collection(db, 'adminLogs'));
      batch.set(adminLogRef, {
        action: 'direct_course_deletion',
        adminId: user?.id,
        adminName: user?.name,
        courseId: selectedCourse.id,
        courseTitle: selectedCourse.title,
        tutorId: selectedCourse.tutorId,
        tutorName: selectedCourse.tutorName,
        reason: deletionReason,
        videosDeleted: videoIds.length,
        enrolledStudents: selectedCourse.enrolledStudents || 0,
        timestamp: Timestamp.now(),
      });

      await batch.commit();

      toast.success(`Course "${selectedCourse.title}" deleted successfully`);
      setDeleteDialogOpen(false);
      setSelectedCourse(null);
      setDeletionReason('');
      loadCourses(); // Reload the courses list
    } catch (error) {
      console.error('Error deleting course:', error);
      toast.error('Failed to delete course');
    } finally {
      setProcessing(false);
    }
  };

  const filteredCourses = courses.filter(course => {
    const matchesSearch = course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         course.tutorName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         course.tutorEmail.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || course.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      draft: { color: 'bg-gray-100 text-gray-800', label: 'Draft' },
      pending: { color: 'bg-yellow-100 text-yellow-800', label: 'Pending' },
      approved: { color: 'bg-green-100 text-green-800', label: 'Approved' },
      published: { color: 'bg-blue-100 text-blue-800', label: 'Published' },
      rejected: { color: 'bg-red-100 text-red-800', label: 'Rejected' },
      archived: { color: 'bg-purple-100 text-purple-800', label: 'Archived' },
    };
    
    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.draft;
    return <Badge className={config.color}>{config.label}</Badge>;
  };

  if (user?.role !== 'admin') {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <AlertTriangle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold mb-2">Access Denied</h2>
          <p className="text-gray-600">You don't have permission to access this page.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-3 sm:p-6 space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold">Course Management</h1>
          <p className="text-gray-600 mt-1 text-sm sm:text-base">Manage all courses on the platform</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 sm:gap-4">
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm font-medium text-gray-600">Total Courses</p>
                <p className="text-lg sm:text-2xl font-bold">{stats.total}</p>
              </div>
              <BookOpen className="w-6 h-6 sm:w-8 sm:h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm font-medium text-gray-600">Published</p>
                <p className="text-lg sm:text-2xl font-bold">{stats.published}</p>
              </div>
              <BookOpen className="w-6 h-6 sm:w-8 sm:h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm font-medium text-gray-600">Pending</p>
                <p className="text-lg sm:text-2xl font-bold">{stats.pending}</p>
              </div>
              <BookOpen className="w-6 h-6 sm:w-8 sm:h-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm font-medium text-gray-600">Draft</p>
                <p className="text-lg sm:text-2xl font-bold">{stats.draft}</p>
              </div>
              <BookOpen className="w-6 h-6 sm:w-8 sm:h-8 text-gray-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm font-medium text-gray-600">Archived</p>
                <p className="text-lg sm:text-2xl font-bold">{stats.archived}</p>
              </div>
              <BookOpen className="w-6 h-6 sm:w-8 sm:h-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-3 sm:p-4">
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  placeholder="Search courses, tutors, or emails..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <Select value={statusFilter} onValueChange={(value: any) => setStatusFilter(value)}>
                <SelectTrigger className="w-full sm:w-40">
                  <Filter className="w-4 h-4 mr-2" />
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="published">Published</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem value="archived">Archived</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

       {/* Courses Table */}
       <Card>
         <CardHeader>
           <CardTitle className="text-lg sm:text-xl">Courses ({filteredCourses.length})</CardTitle>
         </CardHeader>
         <CardContent className="p-0">
           {loading ? (
             <div className="text-center py-8">
               <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
               <p className="text-gray-600">Loading courses...</p>
             </div>
           ) : filteredCourses.length === 0 ? (
             <div className="text-center py-8">
               <BookOpen className="w-12 h-12 text-gray-400 mx-auto mb-4" />
               <h3 className="text-lg font-medium text-gray-900 mb-2">No courses found</h3>
               <p className="text-gray-600">No courses match your current filters.</p>
             </div>
           ) : (
             <div className="overflow-x-auto">
               <Table>
                 <TableHeader>
                   <TableRow>
                     <TableHead className="min-w-[200px]">Course</TableHead>
                     <TableHead className="min-w-[150px]">Tutor</TableHead>
                     <TableHead className="min-w-[100px]">Status</TableHead>
                     <TableHead className="min-w-[100px]">Students</TableHead>
                     <TableHead className="min-w-[100px]">Price</TableHead>
                     <TableHead className="min-w-[120px]">Rating</TableHead>
                     <TableHead className="min-w-[120px]">Created</TableHead>
                     <TableHead className="min-w-[120px]">Actions</TableHead>
                   </TableRow>
                 </TableHeader>
                 <TableBody>
                   {filteredCourses.map((course) => (
                     <TableRow key={course.id}>
                       <TableCell>
                         <div>
                           <p className="font-medium text-sm sm:text-base">{course.title}</p>
                           <p className="text-xs sm:text-sm text-gray-600 truncate max-w-xs">{course.description}</p>
                         </div>
                       </TableCell>
                       <TableCell>
                         <div>
                           <p className="font-medium text-sm sm:text-base">{course.tutorName}</p>
                           <p className="text-xs sm:text-sm text-gray-600">{course.tutorEmail}</p>
                         </div>
                       </TableCell>
                       <TableCell>{getStatusBadge(course.status)}</TableCell>
                       <TableCell>
                         <div className="flex items-center">
                           <Users className="w-3 h-3 sm:w-4 sm:h-4 mr-1 text-gray-400" />
                           <span className="text-sm">{course.enrolledStudents || 0}</span>
                         </div>
                       </TableCell>
                       <TableCell>
                         <div className="flex items-center">
                           <DollarSign className="w-3 h-3 sm:w-4 sm:h-4 mr-1 text-gray-400" />
                           <span className="text-sm">₹{course.price || 0}</span>
                         </div>
                       </TableCell>
                       <TableCell>
                         <div className="flex items-center">
                           <Star className="w-3 h-3 sm:w-4 sm:h-4 mr-1 text-yellow-400" />
                           <span className="text-sm">{course.rating?.toFixed(1) || '0.0'} ({course.reviewCount || 0})</span>
                         </div>
                       </TableCell>
                       <TableCell>
                         <div className="flex items-center">
                           <Calendar className="w-3 h-3 sm:w-4 sm:h-4 mr-1 text-gray-400" />
                           <span className="text-sm">{course.createdAt.toLocaleDateString()}</span>
                         </div>
                       </TableCell>
                       <TableCell>
                         <div className="flex gap-1 sm:gap-2">
                           <Button
                             variant="outline"
                             size="sm"
                             onClick={() => handleViewCourse(course)}
                           >
                             <Eye className="w-3 h-3 sm:w-4 sm:h-4" />
                           </Button>
                           <Button
                             variant="destructive"
                             size="sm"
                             onClick={() => handleDeleteCourse(course)}
                           >
                             <Trash2 className="w-3 h-3 sm:w-4 sm:h-4" />
                           </Button>
                         </div>
                       </TableCell>
                     </TableRow>
                   ))}
                 </TableBody>
               </Table>
             </div>
           )}
         </CardContent>
       </Card>

       {/* View Course Dialog */}
       <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
         <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
           <DialogHeader>
             <DialogTitle className="text-lg sm:text-xl">Course Details</DialogTitle>
             <DialogDescription className="text-sm sm:text-base">
               View detailed information about this course.
             </DialogDescription>
           </DialogHeader>
           {selectedCourse && (
             <div className="space-y-4">
               <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                 <div>
                   <Label className="text-xs sm:text-sm font-medium text-gray-600">Course Title</Label>
                   <p className="mt-1 text-sm sm:text-base">{selectedCourse.title}</p>
                 </div>
                 <div>
                   <Label className="text-xs sm:text-sm font-medium text-gray-600">Status</Label>
                   <div className="mt-1">{getStatusBadge(selectedCourse.status)}</div>
                 </div>
                 <div>
                   <Label className="text-xs sm:text-sm font-medium text-gray-600">Tutor Name</Label>
                   <p className="mt-1 text-sm sm:text-base">{selectedCourse.tutorName}</p>
                 </div>
                 <div>
                   <Label className="text-xs sm:text-sm font-medium text-gray-600">Tutor Email</Label>
                   <p className="mt-1 text-sm sm:text-base">{selectedCourse.tutorEmail}</p>
                 </div>
                 <div>
                   <Label className="text-xs sm:text-sm font-medium text-gray-600">Price</Label>
                   <p className="mt-1 text-sm sm:text-base">₹{selectedCourse.price || 0}</p>
                 </div>
                 <div>
                   <Label className="text-xs sm:text-sm font-medium text-gray-600">Enrolled Students</Label>
                   <p className="mt-1 text-sm sm:text-base">{selectedCourse.enrolledStudents || 0}</p>
                 </div>
                 <div>
                   <Label className="text-xs sm:text-sm font-medium text-gray-600">Rating</Label>
                   <p className="mt-1 text-sm sm:text-base">{selectedCourse.rating?.toFixed(1) || '0.0'} ({selectedCourse.reviewCount || 0} reviews)</p>
                 </div>
                 <div>
                   <Label className="text-xs sm:text-sm font-medium text-gray-600">Created</Label>
                   <p className="mt-1 text-sm sm:text-base">{selectedCourse.createdAt.toLocaleDateString()}</p>
                 </div>
               </div>
               <div>
                 <Label className="text-xs sm:text-sm font-medium text-gray-600">Description</Label>
                 <p className="mt-1 text-xs sm:text-sm">{selectedCourse.description}</p>
               </div>
               <div>
                 <Label className="text-xs sm:text-sm font-medium text-gray-600">Modules</Label>
                 <p className="mt-1 text-xs sm:text-sm">{selectedCourse.modules?.length || 0} modules</p>
               </div>
             </div>
           )}
           <DialogFooter>
             <Button variant="outline" onClick={() => setViewDialogOpen(false)} className="text-sm">
               Close
             </Button>
           </DialogFooter>
         </DialogContent>
       </Dialog>

      {/* Delete Course Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Course</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to permanently delete "{selectedCourse?.title}"? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="deletion-reason">Reason for Deletion *</Label>
              <Textarea
                id="deletion-reason"
                placeholder="Please provide a reason for deleting this course..."
                value={deletionReason}
                onChange={(e) => setDeletionReason(e.target.value)}
                className="mt-2"
                rows={3}
              />
            </div>
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-start space-x-2">
                <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                <div className="text-sm text-red-800">
                  <p className="font-medium mb-1">This will permanently:</p>
                  <ul className="list-disc list-inside space-y-1 text-xs">
                    <li>Delete all course videos from Bunny.net</li>
                    <li>Remove all student enrollments and progress</li>
                    <li>Delete all course reviews and ratings</li>
                    <li>Remove the course from the platform</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={processing}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDeleteCourse}
              disabled={processing || !deletionReason.trim()}
              className="bg-red-600 hover:bg-red-700"
            >
              {processing ? 'Deleting...' : 'Delete Course'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}