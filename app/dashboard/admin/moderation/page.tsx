"use client";

import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  MessageSquare,
  Flag,
  CheckCircle,
  XCircle,
  Eye,
  Search,
  MoreHorizontal,
  Clock,
  Filter,
  AlertTriangle,
  Shield,
  User
} from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { 
  collection,
  query,
  where,
  orderBy,
  getDocs,
  doc,
  updateDoc,
  Timestamp
} from 'firebase/firestore';
import { db } from '@/lib/firebase/config';

// Define types
interface ContentItem {
  id: string;
  content: string;
  type: 'comment' | 'discussion' | 'review';
  status: 'flagged' | 'approved' | 'rejected' | 'pending';
  courseId?: string;
  courseName?: string;
  userId: string;
  userName: string;
  userRole: 'student' | 'tutor';
  createdAt: Date;
  reportedBy?: string[];
  reportReason?: string[];
  moderatedBy?: string;
  moderatedAt?: Date;
}

export default function ContentModerationPage() {
  const { user } = useAuth();
  const [content, setContent] = useState<ContentItem[]>([]);
  const [filteredContent, setFilteredContent] = useState<ContentItem[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedContent, setSelectedContent] = useState<ContentItem | null>(null);
  const [moderationReason, setModerationReason] = useState('');
  const [reasonDialogOpen, setReasonDialogOpen] = useState(false);
  const [pendingAction, setPendingAction] = useState<'approve' | 'reject' | 'none'>('none');
  const [contentFetchedRef, setContentFetchedRef] = useState(false);

  useEffect(() => {
    // Fetch content from Firebase
    const fetchContent = async () => {
      if (!user?.id || contentFetchedRef) return;

      try {
        setLoading(true);
        const allContent: ContentItem[] = [];
        
        // Fetch comments
        const commentsQuery = query(
          collection(db, 'comments'),
          orderBy('createdAt', 'desc')
        );
        const commentsSnapshot = await getDocs(commentsQuery);
        
        // Process comments
        for (const commentDoc of commentsSnapshot.docs) {
          const data = commentDoc.data();
          
          // Get user details
          const userDoc = await getDocs(query(
            collection(db, 'users'),
            where('id', '==', data.userId)
          ));
          
          const userData = userDoc.docs[0]?.data() || {};
          
          // Get course details if courseId exists
          let courseName = '';
          if (data.courseId) {
            const courseDoc = await getDocs(query(
              collection(db, 'courses'),
              where('id', '==', data.courseId)
            ));
            
            const courseData = courseDoc.docs[0]?.data() || {};
            courseName = courseData.title || 'Unknown Course';
          }
          
          // Convert timestamps
          const createdAt = data.createdAt instanceof Timestamp 
            ? data.createdAt.toDate() 
            : new Date(data.createdAt || Date.now());
            
          const moderatedAt = data.moderatedAt instanceof Timestamp
            ? data.moderatedAt.toDate()
            : data.moderatedAt ? new Date(data.moderatedAt) : undefined;
            
          allContent.push({
            id: commentDoc.id,
            content: data.content || '',
            type: 'comment',
            status: data.status || 'pending',
            courseId: data.courseId,
            courseName: courseName,
            userId: data.userId || '',
            userName: userData.name || 'Unknown User',
            userRole: userData.role || 'student',
            createdAt: createdAt,
            reportedBy: data.reportedBy || [],
            reportReason: data.reportReason || [],
            moderatedBy: data.moderatedBy,
            moderatedAt: moderatedAt
          });
        }
        
        // Fetch discussions
        const discussionsQuery = query(
          collection(db, 'discussions'),
          orderBy('createdAt', 'desc')
        );
        const discussionsSnapshot = await getDocs(discussionsQuery);
        
        // Process discussions
        for (const discussionDoc of discussionsSnapshot.docs) {
          const data = discussionDoc.data();
          
          // Get user details
          const userDoc = await getDocs(query(
            collection(db, 'users'),
            where('id', '==', data.userId)
          ));
          
          const userData = userDoc.docs[0]?.data() || {};
          
          // Get course details if courseId exists
          let courseName = '';
          if (data.courseId) {
            const courseDoc = await getDocs(query(
              collection(db, 'courses'),
              where('id', '==', data.courseId)
            ));
            
            const courseData = courseDoc.docs[0]?.data() || {};
            courseName = courseData.title || 'Unknown Course';
          }
          
          // Convert timestamps
          const createdAt = data.createdAt instanceof Timestamp 
            ? data.createdAt.toDate() 
            : new Date(data.createdAt || Date.now());
            
          const moderatedAt = data.moderatedAt instanceof Timestamp
            ? data.moderatedAt.toDate()
            : data.moderatedAt ? new Date(data.moderatedAt) : undefined;
            
          allContent.push({
            id: discussionDoc.id,
            content: data.content || '',
            type: 'discussion',
            status: data.status || 'pending',
            courseId: data.courseId,
            courseName: courseName,
            userId: data.userId || '',
            userName: userData.name || 'Unknown User',
            userRole: userData.role || 'student',
            createdAt: createdAt,
            reportedBy: data.reportedBy || [],
            reportReason: data.reportReason || [],
            moderatedBy: data.moderatedBy,
            moderatedAt: moderatedAt
          });
        }
        
        // Fetch reviews
        const reviewsQuery = query(
          collection(db, 'reviews'),
          orderBy('createdAt', 'desc')
        );
        const reviewsSnapshot = await getDocs(reviewsQuery);
        
        // Process reviews
        for (const reviewDoc of reviewsSnapshot.docs) {
          const data = reviewDoc.data();
          
          // Get user details
          const userDoc = await getDocs(query(
            collection(db, 'users'),
            where('id', '==', data.userId)
          ));
          
          const userData = userDoc.docs[0]?.data() || {};
          
          // Get course details if courseId exists
          let courseName = '';
          if (data.courseId) {
            const courseDoc = await getDocs(query(
              collection(db, 'courses'),
              where('id', '==', data.courseId)
            ));
            
            const courseData = courseDoc.docs[0]?.data() || {};
            courseName = courseData.title || 'Unknown Course';
          }
          
          // Convert timestamps
          const createdAt = data.createdAt instanceof Timestamp 
            ? data.createdAt.toDate() 
            : new Date(data.createdAt || Date.now());
            
          const moderatedAt = data.moderatedAt instanceof Timestamp
            ? data.moderatedAt.toDate()
            : data.moderatedAt ? new Date(data.moderatedAt) : undefined;
            
          allContent.push({
            id: reviewDoc.id,
            content: data.content || data.text || '',
            type: 'review',
            status: data.status || 'pending',
            courseId: data.courseId,
            courseName: courseName,
            userId: data.userId || '',
            userName: userData.name || 'Unknown User',
            userRole: userData.role || 'student',
            createdAt: createdAt,
            reportedBy: data.reportedBy || [],
            reportReason: data.reportReason || [],
            moderatedBy: data.moderatedBy,
            moderatedAt: moderatedAt
          });
        }
        
        console.log('Fetched content:', allContent);
        setContent(allContent);
        setFilteredContent(allContent);
        setContentFetchedRef(true);
      } catch (error) {
        console.error('Error fetching content:', error);
        toast.error('Failed to load content');
      } finally {
        setLoading(false);
      }
    };

    fetchContent();
  }, [user, contentFetchedRef]);

  useEffect(() => {
    // Filter content based on search, type, and status
    let filtered = [...content];
    
    if (searchTerm) {
      const lowercasedSearch = searchTerm.toLowerCase();
      filtered = filtered.filter(
        item => 
          item.content.toLowerCase().includes(lowercasedSearch) || 
          item.userName.toLowerCase().includes(lowercasedSearch) ||
          (item.courseName && item.courseName.toLowerCase().includes(lowercasedSearch))
      );
    }
    
    if (typeFilter && typeFilter !== 'all-types') {
      filtered = filtered.filter(item => item.type === typeFilter);
    }
    
    if (statusFilter && statusFilter !== 'all-statuses') {
      filtered = filtered.filter(item => item.status === statusFilter);
    }
    
    setFilteredContent(filtered);
  }, [content, searchTerm, typeFilter, statusFilter]);

  const initiateAction = (item: ContentItem, action: 'approve' | 'reject') => {
    setSelectedContent(item);
    setPendingAction(action);
    setModerationReason('');
    setReasonDialogOpen(true);
  };

  const handleConfirmAction = async () => {
    if (!selectedContent || pendingAction === 'none') return;
    
    const newStatus = pendingAction === 'approve' ? 'approved' as const : 'rejected' as const;
    
    try {
      // Determine which collection to update based on content type
      let contentRef;
      if (selectedContent.type === 'comment') {
        contentRef = doc(db, 'comments', selectedContent.id);
      } else if (selectedContent.type === 'discussion') {
        contentRef = doc(db, 'discussions', selectedContent.id);
      } else if (selectedContent.type === 'review') {
        contentRef = doc(db, 'reviews', selectedContent.id);
      }
      
      // Update the document with new status and moderation info
      if (contentRef) {
        await updateDoc(contentRef, {
          status: newStatus,
          moderationReason: pendingAction === 'reject' ? moderationReason : null,
          moderatedBy: user?.id || 'admin',
          moderatedAt: new Date()
        });
      }
      
      // Update local state
      const updatedContent = content.map(item => 
        item.id === selectedContent.id 
          ? { 
              ...item, 
              status: newStatus,
              moderatedBy: user?.id || 'admin',
              moderatedAt: new Date()
            } 
          : item
      );
      
      setContent(updatedContent);
      setReasonDialogOpen(false);
      setModerationReason('');
      setPendingAction('none');
      toast.success(`Content ${pendingAction === 'approve' ? 'approved' : 'rejected'} successfully`);
    } catch (error) {
      console.error('Error moderating content:', error);
      toast.error('Failed to moderate content');
    }
  };

  const getContentTypeBadge = (type: string) => {
    switch (type) {
      case 'comment':
        return <Badge variant="outline" className="bg-blue-100 text-blue-800 border-blue-800">Comment</Badge>;
      case 'discussion':
        return <Badge variant="outline" className="bg-purple-100 text-purple-800 border-purple-800">Discussion</Badge>;
      case 'review':
        return <Badge variant="outline" className="bg-amber-100 text-amber-800 border-amber-800">Review</Badge>;
      default:
        return <Badge variant="outline">Unknown</Badge>;
    }
  };

  const getContentStatusBadge = (status: string) => {
    switch (status) {
      case 'approved':
        return <Badge className="bg-green-100 text-green-800">Approved</Badge>;
      case 'rejected':
        return <Badge className="bg-red-100 text-red-800">Rejected</Badge>;
      case 'flagged':
        return <Badge className="bg-amber-100 text-amber-800">Flagged</Badge>;
      case 'pending':
        return <Badge className="bg-blue-100 text-blue-800">Pending</Badge>;
      default:
        return <Badge>Unknown</Badge>;
    }
  };

  // Count stats for each category
  const contentStats = {
    total: content.length,
    flagged: content.filter(item => item.status === 'flagged').length,
    pending: content.filter(item => item.status === 'pending').length,
    approved: content.filter(item => item.status === 'approved').length,
    rejected: content.filter(item => item.status === 'rejected').length
  };

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Content Moderation</h1>
          <p className="text-muted-foreground">Loading content...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Content Moderation</h1>
        <p className="text-muted-foreground">Monitor and manage user-generated content across the platform</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Flagged Content</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Flag className="h-5 w-5 text-amber-500" />
              <p className="text-2xl font-bold">{contentStats.flagged}</p>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Pending Review</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-blue-500" />
              <p className="text-2xl font-bold">{contentStats.pending}</p>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Approved</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-500" />
              <p className="text-2xl font-bold">{contentStats.approved}</p>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Rejected</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <XCircle className="h-5 w-5 text-red-500" />
              <p className="text-2xl font-bold">{contentStats.rejected}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Filter Content</CardTitle>
          <CardDescription>
            Search and filter content by different criteria
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input 
                placeholder="Search content, user or course" 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9"
              />
            </div>
            <div className="flex flex-1 gap-4">
              <div className="w-1/2">
                <Select
                  value={typeFilter}
                  onValueChange={setTypeFilter}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="All Types" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all-types">All Types</SelectItem>
                    <SelectItem value="comment">Comments</SelectItem>
                    <SelectItem value="discussion">Discussions</SelectItem>
                    <SelectItem value="review">Reviews</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="w-1/2">
                <Select
                  value={statusFilter}
                  onValueChange={setStatusFilter}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="All Statuses" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all-statuses">All Statuses</SelectItem>
                    <SelectItem value="flagged">Flagged</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="approved">Approved</SelectItem>
                    <SelectItem value="rejected">Rejected</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="all" className="w-full">
        <TabsList className="mb-4">
          <TabsTrigger value="all">All Content</TabsTrigger>
          <TabsTrigger value="flagged">Flagged</TabsTrigger>
          <TabsTrigger value="pending">Pending</TabsTrigger>
          <TabsTrigger value="approved">Approved</TabsTrigger>
          <TabsTrigger value="rejected">Rejected</TabsTrigger>
        </TabsList>
        
        <TabsContent value="all">
          <ContentTable 
            items={filteredContent} 
            initiateAction={initiateAction} 
            getContentTypeBadge={getContentTypeBadge}
            getContentStatusBadge={getContentStatusBadge}
          />
        </TabsContent>
        
        <TabsContent value="flagged">
          <ContentTable 
            items={filteredContent.filter(item => item.status === 'flagged')} 
            initiateAction={initiateAction}
            getContentTypeBadge={getContentTypeBadge}
            getContentStatusBadge={getContentStatusBadge}
          />
        </TabsContent>
        
        <TabsContent value="pending">
          <ContentTable 
            items={filteredContent.filter(item => item.status === 'pending')} 
            initiateAction={initiateAction}
            getContentTypeBadge={getContentTypeBadge}
            getContentStatusBadge={getContentStatusBadge}
          />
        </TabsContent>
        
        <TabsContent value="approved">
          <ContentTable 
            items={filteredContent.filter(item => item.status === 'approved')} 
            initiateAction={initiateAction}
            getContentTypeBadge={getContentTypeBadge}
            getContentStatusBadge={getContentStatusBadge}
          />
        </TabsContent>
        
        <TabsContent value="rejected">
          <ContentTable 
            items={filteredContent.filter(item => item.status === 'rejected')} 
            initiateAction={initiateAction}
            getContentTypeBadge={getContentTypeBadge}
            getContentStatusBadge={getContentStatusBadge}
          />
        </TabsContent>
      </Tabs>
      
      {/* Moderation Reason Dialog */}
      <Dialog open={reasonDialogOpen} onOpenChange={setReasonDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>
              {pendingAction === 'approve' ? 'Approve Content' : 'Reject Content'}
            </DialogTitle>
            <DialogDescription>
              {pendingAction === 'approve' 
                ? 'Optionally add a note about why this content is being approved.' 
                : 'Please provide a reason for rejecting this content. This will be recorded and may be shared with the user.'}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="reason">Reason {pendingAction === 'approve' ? '(Optional)' : ''}</Label>
              <Textarea
                id="reason"
                placeholder="Enter reason here..."
                value={moderationReason}
                onChange={(e) => setModerationReason(e.target.value)}
                rows={4}
                required={pendingAction === 'reject'}
              />
            </div>
          </div>
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => {
                setReasonDialogOpen(false);
                setPendingAction('none');
              }}
            >
              Cancel
            </Button>
            <Button 
              variant={pendingAction === 'approve' ? 'default' : 'destructive'}
              onClick={handleConfirmAction}
              disabled={pendingAction === 'reject' && !moderationReason}
            >
              {pendingAction === 'approve' ? 'Approve' : 'Reject'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Content Table Component
function ContentTable({ 
  items, 
  initiateAction,
  getContentTypeBadge,
  getContentStatusBadge
}: { 
  items: ContentItem[],
  initiateAction: (item: ContentItem, action: 'approve' | 'reject') => void,
  getContentTypeBadge: (type: string) => React.ReactNode,
  getContentStatusBadge: (status: string) => React.ReactNode
}) {
  const [viewContent, setViewContent] = useState<ContentItem | null>(null);

  if (items.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center p-6 text-center">
          <Shield className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-medium">No content found</h3>
          <p className="text-muted-foreground mt-2">
            There is no content matching your current filters.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Content Moderation</CardTitle>
          <CardDescription>
            {items.length} item{items.length !== 1 ? 's' : ''} found
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Content</TableHead>
                <TableHead>User</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Course</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map(item => (
                <TableRow key={item.id}>
                  <TableCell className="max-w-[200px]">
                    <div className="font-medium truncate">
                      {item.content.length > 60 
                        ? `${item.content.substring(0, 60)}...` 
                        : item.content}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4 text-gray-400" />
                      <span>{item.userName}</span>
                    </div>
                  </TableCell>
                  <TableCell>{getContentTypeBadge(item.type)}</TableCell>
                  <TableCell>{item.courseName || 'N/A'}</TableCell>
                  <TableCell>{getContentStatusBadge(item.status)}</TableCell>
                  <TableCell>{format(item.createdAt, 'MMM d, yyyy')}</TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => setViewContent(item)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      
                      {(item.status === 'flagged' || item.status === 'pending') && (
                        <>
                          <Button 
                            variant="outline"
                            size="sm" 
                            className="text-green-600 border-green-600 hover:bg-green-50"
                            onClick={() => initiateAction(item, 'approve')}
                          >
                            <CheckCircle className="h-4 w-4" />
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm"
                            className="text-red-600 border-red-600 hover:bg-red-50"
                            onClick={() => initiateAction(item, 'reject')}
                          >
                            <XCircle className="h-4 w-4" />
                          </Button>
                        </>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Content Detail Dialog */}
      <Dialog open={!!viewContent} onOpenChange={() => setViewContent(null)}>
        {viewContent && (
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Content Details</DialogTitle>
              <DialogDescription>
                Created on {format(viewContent.createdAt, 'MMMM d, yyyy')}
              </DialogDescription>
            </DialogHeader>
            <div className="py-4 space-y-4">
              <div className="space-y-2">
                <h4 className="text-sm font-semibold">Content:</h4>
                <p className="text-sm border p-3 rounded-md bg-muted/50">{viewContent.content}</p>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="text-sm font-semibold">Type:</h4>
                  <div>{getContentTypeBadge(viewContent.type)}</div>
                </div>
                <div>
                  <h4 className="text-sm font-semibold">Status:</h4>
                  <div>{getContentStatusBadge(viewContent.status)}</div>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="text-sm font-semibold">User:</h4>
                  <p>{viewContent.userName} ({viewContent.userRole})</p>
                </div>
                <div>
                  <h4 className="text-sm font-semibold">Course:</h4>
                  <p>{viewContent.courseName || 'N/A'}</p>
                </div>
              </div>
              
              {viewContent.reportedBy && viewContent.reportedBy.length > 0 && (
                <div>
                  <h4 className="text-sm font-semibold">Reported By:</h4>
                  <p>{viewContent.reportedBy.length} user(s)</p>
                  {viewContent.reportReason && (
                    <div className="mt-2">
                      <h4 className="text-sm font-semibold">Reasons:</h4>
                      <ul className="list-disc list-inside text-sm">
                        {viewContent.reportReason.map((reason, index) => (
                          <li key={index}>{reason}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
              
              {viewContent.moderatedBy && (
                <div>
                  <h4 className="text-sm font-semibold">Moderated By:</h4>
                  <p>{viewContent.moderatedBy}</p>
                  {viewContent.moderatedAt && (
                    <p className="text-xs text-muted-foreground">
                      on {format(viewContent.moderatedAt, 'MMMM d, yyyy')}
                    </p>
                  )}
                </div>
              )}
            </div>
            <DialogFooter className="flex justify-end gap-2">
              {(viewContent.status === 'flagged' || viewContent.status === 'pending') && (
                <>
                  <Button 
                    onClick={() => {
                      initiateAction(viewContent, 'approve');
                      setViewContent(null);
                    }}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    Approve
                  </Button>
                  <Button 
                    variant="destructive"
                    onClick={() => {
                      initiateAction(viewContent, 'reject');
                      setViewContent(null);
                    }}
                  >
                    Reject
                  </Button>
                </>
              )}
            </DialogFooter>
          </DialogContent>
        )}
      </Dialog>
    </>
  );
} 