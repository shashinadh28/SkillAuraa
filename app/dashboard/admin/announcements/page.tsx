"use client";

import { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { useAnnouncements, Announcement, AnnouncementAudience, AnnouncementPriority, AnnouncementStatus } from '@/hooks/use-announcements';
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
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
  Bell,
  Megaphone,
  User,
  Calendar,
  Info,
  CheckCircle,
  Users,
  BookOpen,
  PenTool,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  X
} from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';

export default function AnnouncementsPage() {
  const { user } = useAuth();
  const { getAllAnnouncements, createAnnouncement, deleteAnnouncement, loading: hookLoading } = useAnnouncements();
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [filteredAnnouncements, setFilteredAnnouncements] = useState<Announcement[]>([]);
  const [audienceFilter, setAudienceFilter] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [sortField, setSortField] = useState<string>('createdAt');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [loading, setLoading] = useState<boolean>(true);
  const [dialogOpen, setDialogOpen] = useState<boolean>(false);
  const hasFetchedRef = useRef(false);
  const [newAnnouncement, setNewAnnouncement] = useState<Partial<Announcement>>({
    title: '',
    message: '',
    audience: 'all',
    priority: 'medium',
    status: 'active'
  });

  const fetchAnnouncements = async () => {
    try {
      setLoading(true);
      const announcementsData = await getAllAnnouncements();
      setAnnouncements(announcementsData);
      setFilteredAnnouncements(announcementsData);
      hasFetchedRef.current = true;
    } catch (error) {
      console.error('Error fetching announcements:', error);
      toast.error('Failed to load announcements');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.id && !hasFetchedRef.current) {
      fetchAnnouncements();
    }
  }, [user]);

  useEffect(() => {
    // Filter and sort announcements
    let filtered = [...announcements];
    
    // Apply audience filter
    if (audienceFilter && audienceFilter !== 'all-audiences') {
      filtered = filtered.filter(announcement => announcement.audience === audienceFilter);
    }
    
    // Apply status filter
    if (statusFilter && statusFilter !== 'all-statuses') {
      filtered = filtered.filter(announcement => announcement.status === statusFilter);
    }
    
    // Sort announcements
    filtered.sort((a, b) => {
      if (sortField === 'createdAt') {
        return sortDirection === 'asc' 
          ? a.createdAt.getTime() - b.createdAt.getTime()
          : b.createdAt.getTime() - a.createdAt.getTime();
      } else if (sortField === 'priority') {
        const priorityOrder = { low: 1, medium: 2, high: 3 };
        return sortDirection === 'asc' 
          ? priorityOrder[a.priority] - priorityOrder[b.priority]
          : priorityOrder[b.priority] - priorityOrder[a.priority];
      }
      return 0;
    });
    
    setFilteredAnnouncements(filtered);
  }, [announcements, audienceFilter, statusFilter, sortField, sortDirection]);

  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  const renderSortIcon = (field: string) => {
    if (sortField !== field) return null;
    return sortDirection === 'asc' ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />;
  };

  const handleCreateAnnouncement = async () => {
    if (!newAnnouncement.title || !newAnnouncement.message) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      // Create the announcement in Firestore
      const announcementData = {
        title: newAnnouncement.title || '',
        message: newAnnouncement.message || '',
        audience: newAnnouncement.audience as AnnouncementAudience,
        priority: newAnnouncement.priority as AnnouncementPriority,
        expiresAt: newAnnouncement.expiresAt || null,
        createdBy: user?.name || 'Admin',
        createdById: user?.id || '',
        status: newAnnouncement.status as AnnouncementStatus
      };

      await createAnnouncement(announcementData);
      setDialogOpen(false);
      toast.success('Announcement created successfully');

      // Reset form
      setNewAnnouncement({
        title: '',
        message: '',
        audience: 'all',
        priority: 'medium',
        status: 'active'
      });
      
      // Refresh the announcements list
      fetchAnnouncements();
    } catch (error) {
      console.error('Error creating announcement:', error);
      toast.error('Failed to create announcement');
    }
  };

  const handleDeleteAnnouncement = async (id: string) => {
    try {
      await deleteAnnouncement(id);
      // Refresh the announcements list
      fetchAnnouncements();
      toast.success('Announcement deleted successfully');
    } catch (error) {
      console.error('Error deleting announcement:', error);
      toast.error('Failed to delete announcement');
    }
  };

  const getAudienceIcon = (audience: string) => {
    switch (audience) {
      case 'all':
        return <Users className="h-4 w-4 text-blue-500" />;
      case 'students':
        return <BookOpen className="h-4 w-4 text-green-500" />;
      case 'tutors':
        return <PenTool className="h-4 w-4 text-amber-500" />;
      case 'admins':
        return <User className="h-4 w-4 text-purple-500" />;
      default:
        return <Users className="h-4 w-4" />;
    }
  };

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'high':
        return <Badge className="bg-red-100 text-red-800">High</Badge>;
      case 'medium':
        return <Badge className="bg-amber-100 text-amber-800">Medium</Badge>;
      case 'low':
        return <Badge className="bg-green-100 text-green-800">Low</Badge>;
      default:
        return <Badge>Unknown</Badge>;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge className="bg-green-100 text-green-800">Active</Badge>;
      case 'scheduled':
        return <Badge className="bg-blue-100 text-blue-800">Scheduled</Badge>;
      case 'expired':
        return <Badge className="bg-gray-100 text-gray-800">Expired</Badge>;
      default:
        return <Badge>Unknown</Badge>;
    }
  };

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Announcements</h1>
          <p className="text-muted-foreground">Loading announcements...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Announcements</h1>
          <p className="text-muted-foreground">
            Create and manage platform announcements and notifications
          </p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button className="flex items-center gap-2">
              <Megaphone className="h-4 w-4" />
              <span>Create Announcement</span>
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[550px]">
            <DialogHeader>
              <DialogTitle>Create New Announcement</DialogTitle>
              <DialogDescription>
                Create a new announcement to notify users about important information
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="title">Title</Label>
                <Input
                  id="title"
                  placeholder="Enter announcement title"
                  value={newAnnouncement.title}
                  onChange={(e) => setNewAnnouncement({
                    ...newAnnouncement,
                    title: e.target.value
                  })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="message">Message</Label>
                <textarea
                  id="message"
                  placeholder="Enter announcement message"
                  className="w-full min-h-[100px] p-3 border rounded-md focus:ring-2 focus:ring-primary"
                  value={newAnnouncement.message}
                  onChange={(e) => setNewAnnouncement({
                    ...newAnnouncement,
                    message: e.target.value
                  })}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="audience">Target Audience</Label>
                  <Select
                    value={newAnnouncement.audience as string}
                    onValueChange={(value) => setNewAnnouncement({
                      ...newAnnouncement,
                      audience: value as AnnouncementAudience
                    })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select audience" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Users</SelectItem>
                      <SelectItem value="students">Students Only</SelectItem>
                      <SelectItem value="tutors">Tutors Only</SelectItem>
                      <SelectItem value="admins">Admins Only</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="priority">Priority</Label>
                  <Select
                    value={newAnnouncement.priority as string}
                    onValueChange={(value) => setNewAnnouncement({
                      ...newAnnouncement,
                      priority: value as AnnouncementPriority
                    })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select priority" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <Select
                  value={newAnnouncement.status as string}
                  onValueChange={(value) => setNewAnnouncement({
                    ...newAnnouncement,
                    status: value as AnnouncementStatus
                  })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="scheduled">Scheduled</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="expiresAt">Expiration Date (Optional)</Label>
                <Input
                  id="expiresAt"
                  type="date"
                  value={newAnnouncement.expiresAt ? new Date(newAnnouncement.expiresAt).toISOString().split('T')[0] : ''}
                  onChange={(e) => setNewAnnouncement({
                    ...newAnnouncement,
                    expiresAt: e.target.value ? new Date(e.target.value) : null
                  })}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleCreateAnnouncement}>
                Create Announcement
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Filter Announcements</CardTitle>
          <CardDescription>
            Filter announcements by audience and status
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <Label htmlFor="audienceFilter">Audience</Label>
              <Select
                value={audienceFilter}
                onValueChange={setAudienceFilter}
              >
                <SelectTrigger>
                  <SelectValue placeholder="All Audiences" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all-audiences">All Audiences</SelectItem>
                  <SelectItem value="all">All Users</SelectItem>
                  <SelectItem value="students">Students Only</SelectItem>
                  <SelectItem value="tutors">Tutors Only</SelectItem>
                  <SelectItem value="admins">Admins Only</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex-1">
              <Label htmlFor="statusFilter">Status</Label>
              <Select
                value={statusFilter}
                onValueChange={setStatusFilter}
              >
                <SelectTrigger>
                  <SelectValue placeholder="All Statuses" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all-statuses">All Statuses</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="scheduled">Scheduled</SelectItem>
                  <SelectItem value="expired">Expired</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>All Announcements</CardTitle>
          <CardDescription>
            {filteredAnnouncements.length} announcement{filteredAnnouncements.length !== 1 ? 's' : ''} found
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Announcement</TableHead>
                <TableHead
                  className="cursor-pointer"
                  onClick={() => handleSort('priority')}
                >
                  <div className="flex items-center gap-1">
                    Priority
                    {renderSortIcon('priority')}
                  </div>
                </TableHead>
                <TableHead>Audience</TableHead>
                <TableHead>Status</TableHead>
                <TableHead
                  className="cursor-pointer"
                  onClick={() => handleSort('createdAt')}
                >
                  <div className="flex items-center gap-1">
                    Created
                    {renderSortIcon('createdAt')}
                  </div>
                </TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredAnnouncements.map(announcement => (
                <TableRow key={announcement.id}>
                  <TableCell>
                    <div className="font-medium">{announcement.title}</div>
                    <div className="text-sm text-muted-foreground truncate max-w-[200px]">
                      {announcement.message}
                    </div>
                  </TableCell>
                  <TableCell>{getPriorityBadge(announcement.priority)}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      {getAudienceIcon(announcement.audience)}
                      <span className="ml-1 capitalize">{announcement.audience}</span>
                    </div>
                  </TableCell>
                  <TableCell>{getStatusBadge(announcement.status)}</TableCell>
                  <TableCell>
                    <div className="flex flex-col">
                      <span>{format(announcement.createdAt, 'MMM d, yyyy')}</span>
                      {announcement.expiresAt && (
                        <span className="text-xs text-muted-foreground">
                          Expires: {format(announcement.expiresAt, 'MMM d, yyyy')}
                        </span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button 
                          size="sm" 
                          variant="outline"
                          className="mr-2"
                        >
                          <Info className="h-4 w-4" />
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>{announcement.title}</DialogTitle>
                          <DialogDescription>
                            Created on {format(announcement.createdAt, 'MMMM d, yyyy')}
                          </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4 py-4">
                          <div>
                            <div className="font-semibold mb-1">Message:</div>
                            <p className="text-sm">{announcement.message}</p>
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <div className="font-semibold mb-1">Audience:</div>
                              <div className="flex items-center gap-1">
                                {getAudienceIcon(announcement.audience)}
                                <span className="capitalize">{announcement.audience}</span>
                              </div>
                            </div>
                            <div>
                              <div className="font-semibold mb-1">Priority:</div>
                              <div>{getPriorityBadge(announcement.priority)}</div>
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <div className="font-semibold mb-1">Created By:</div>
                              <div>{announcement.createdBy}</div>
                            </div>
                            <div>
                              <div className="font-semibold mb-1">Status:</div>
                              <div>{getStatusBadge(announcement.status)}</div>
                            </div>
                          </div>
                          {announcement.expiresAt && (
                            <div>
                              <div className="font-semibold mb-1">Expiration:</div>
                              <div className="flex items-center gap-1">
                                <Calendar className="h-4 w-4" />
                                <span>{format(announcement.expiresAt, 'MMMM d, yyyy')}</span>
                              </div>
                            </div>
                          )}
                        </div>
                      </DialogContent>
                    </Dialog>
                    <Button 
                      size="sm" 
                      variant="outline"
                      className="text-red-600 border-red-600 hover:bg-red-50"
                      onClick={() => handleDeleteAnnouncement(announcement.id)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
} 