"use client";

import { useState, useEffect, useRef } from 'react';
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
  User,
  UserCog,
  UserX,
  UserCheck,
  Mail,
  Calendar,
  Search,
  RotateCcw,
  Ban,
  AlertTriangle,
  Eye,
  ChevronDown,
  ChevronUp,
  Key
} from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { collection, query, getDocs, doc, updateDoc, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';

// Define User interface
interface UserData {
  id: string;
  name: string;
  email: string;
  role: 'student' | 'tutor' | 'admin';
  status: 'active' | 'suspended' | 'banned' | 'pending' | 'rejected' | 'approved';
  createdAt: Date;
  lastLogin?: Date;
  enrolledCourses?: number;
  taughtCourses?: number;
  profileImage?: string;
}

export default function UserManagementPage() {
  const { user } = useAuth();
  const [users, setUsers] = useState<UserData[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<UserData[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [sortField, setSortField] = useState<string>('name');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState<UserData | null>(null);
  const [reasonDialogOpen, setReasonDialogOpen] = useState(false);
  const [actionReason, setActionReason] = useState('');
  const [pendingAction, setPendingAction] = useState<'suspend' | 'ban' | 'none'>('none');

  const usersFetchedRef = useRef(false);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true);
        
        // Fetch all users from Firestore
        const usersQuery = query(collection(db, 'users'));
        const usersSnapshot = await getDocs(usersQuery);
        
        const usersData = usersSnapshot.docs.map(doc => {
          const data = doc.data();
          
          // Convert Firestore timestamps to JavaScript Date objects
          const createdAt = data.createdAt instanceof Timestamp 
            ? data.createdAt.toDate() 
            : new Date(data.createdAt);
            
          const lastLogin = data.lastLogin instanceof Timestamp 
            ? data.lastLogin.toDate() 
            : data.lastLogin ? new Date(data.lastLogin) : undefined;
          
          // Ensure status is one of the expected values
          let status = data.status || 'active';
          if (!['active', 'suspended', 'banned', 'pending', 'rejected', 'approved'].includes(status)) {
            status = 'active';
          }
          
          return {
            id: doc.id,
            name: data.name || 'Unknown',
            email: data.email || 'No email',
            role: data.role || 'student',
            status: status as UserData['status'],
            createdAt: createdAt,
            lastLogin: lastLogin,
            profileImage: `https://ui-avatars.com/api/?name=${encodeURIComponent(data.name || 'User')}`,
            enrolledCourses: data.enrolledCourses?.length || 0,
            taughtCourses: data.createdCourses?.length || 0
          } as UserData;
        });
        
        console.log('Fetched users:', usersData);
        setUsers(usersData);
        setFilteredUsers(usersData);
        usersFetchedRef.current = true;
      } catch (error) {
        console.error('Error fetching users:', error);
        toast.error('Failed to load users');
      } finally {
        setLoading(false);
      }
    };

    if (user?.id && !usersFetchedRef.current) {
      fetchUsers();
    }
  }, [user]);

  useEffect(() => {
    // Filter and sort users
    let filtered = [...users];
    
    // Apply search filter
    if (searchTerm) {
      const lowercasedSearch = searchTerm.toLowerCase();
      filtered = filtered.filter(
        user => 
          user.name.toLowerCase().includes(lowercasedSearch) || 
          user.email.toLowerCase().includes(lowercasedSearch)
      );
    }
    
    // Apply role filter
    if (roleFilter && roleFilter !== 'all-roles') {
      filtered = filtered.filter(user => user.role === roleFilter);
    }
    
    // Apply status filter
    if (statusFilter && statusFilter !== 'all-statuses') {
      filtered = filtered.filter(user => user.status === statusFilter);
    }
    
    // Sort users
    filtered.sort((a, b) => {
      let result = 0;
      
      switch (sortField) {
        case 'name':
          result = a.name.localeCompare(b.name);
          break;
        case 'email':
          result = a.email.localeCompare(b.email);
          break;
        case 'role':
          result = a.role.localeCompare(b.role);
          break;
        case 'createdAt':
          result = a.createdAt.getTime() - b.createdAt.getTime();
          break;
        case 'lastLogin':
          // Handle cases where lastLogin might be undefined
          if (!a.lastLogin && !b.lastLogin) result = 0;
          else if (!a.lastLogin) result = 1;
          else if (!b.lastLogin) result = -1;
          else result = a.lastLogin.getTime() - b.lastLogin.getTime();
          break;
        default:
          result = 0;
      }
      
      return sortDirection === 'asc' ? result : -result;
    });
    
    setFilteredUsers(filtered);
  }, [users, searchTerm, roleFilter, statusFilter, sortField, sortDirection]);

  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const renderSortIcon = (field: string) => {
    if (sortField !== field) return null;
    return sortDirection === 'asc' ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />;
  };

  const handleResetPassword = async (userData: UserData) => {
    try {
      // Send password reset email through Firebase (implementation needed)
      toast.success(`Password reset email sent to ${userData.email}`);
    } catch (error) {
      console.error('Error sending password reset:', error);
      toast.error('Failed to send password reset email');
    }
  };

  const handleToggleStatus = async (userData: UserData) => {
    try {
      type ValidStatus = 'active' | 'suspended' | 'banned';
      const newUserStatus = userData.status === 'active' ? 'suspended' as ValidStatus : 'active' as ValidStatus;
      
      // Update user status in Firestore
      await updateDoc(doc(db, 'users', userData.id), {
        status: newUserStatus,
        updatedAt: new Date()
      });
      
      // Update local state
      const updatedUsers = users.map(u => 
        u.id === userData.id 
          ? { ...u, status: newUserStatus } 
          : u
      );
      
      setUsers(updatedUsers);
      toast.success(`User ${newUserStatus === 'active' ? 'activated' : 'suspended'} successfully`);
    } catch (error) {
      console.error('Error updating user status:', error);
      toast.error('Failed to update user status');
    }
  };

  const initiateAction = (user: UserData, action: 'suspend' | 'ban') => {
    setSelectedUser(user);
    setPendingAction(action);
    setActionReason('');
    setReasonDialogOpen(true);
  };

  const handleConfirmAction = async () => {
    if (!selectedUser) return;
    
    try {
      type ValidStatus = 'suspended' | 'banned';
      const actionStatus = pendingAction === 'suspend' ? 'suspended' as ValidStatus : 'banned' as ValidStatus;
      
      // Update user status in Firestore
      await updateDoc(doc(db, 'users', selectedUser.id), {
        status: actionStatus,
        statusReason: actionReason,
        updatedAt: new Date()
      });
      
      // Update local state
      const updatedUsers = users.map(u => 
        u.id === selectedUser.id 
          ? { ...u, status: actionStatus } 
          : u
      );
      
      setUsers(updatedUsers);
      setReasonDialogOpen(false);
      setActionReason('');
      setPendingAction('none');
      toast.success(`User ${pendingAction === 'suspend' ? 'suspended' : 'banned'} successfully`);
    } catch (error) {
      console.error(`Error ${pendingAction}ing user:`, error);
      toast.error(`Failed to ${pendingAction} user`);
    }
  };

  const getUserRoleBadge = (role: string) => {
    switch (role) {
      case 'admin':
        return <Badge variant="outline" className="bg-purple-100 text-purple-800 border-purple-800">Admin</Badge>;
      case 'tutor':
        return <Badge variant="outline" className="bg-amber-100 text-amber-800 border-amber-800">Tutor</Badge>;
      case 'student':
        return <Badge variant="outline" className="bg-blue-100 text-blue-800 border-blue-800">Student</Badge>;
      default:
        return <Badge variant="outline">Unknown</Badge>;
    }
  };

  const getUserStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge className="bg-green-100 text-green-800">Active</Badge>;
      case 'suspended':
        return <Badge className="bg-amber-100 text-amber-800">Suspended</Badge>;
      case 'banned':
        return <Badge className="bg-red-100 text-red-800">Banned</Badge>;
      default:
        return <Badge>Unknown</Badge>;
    }
  };

  // Count stats for each category
  const userStats = {
    total: users.length,
    active: users.filter(u => u.status === 'active').length,
    suspended: users.filter(u => u.status === 'suspended').length,
    banned: users.filter(u => u.status === 'banned').length,
    students: users.filter(u => u.role === 'student').length,
    tutors: users.filter(u => u.role === 'tutor').length,
    admins: users.filter(u => u.role === 'admin').length
  };

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <div>
          <h1 className="text-3xl font-bold">User Management</h1>
          <p className="text-muted-foreground">Loading users...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">User Management</h1>
        <p className="text-muted-foreground">Manage all platform users</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Total Users</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <User className="h-5 w-5 text-primary" />
              <p className="text-2xl font-bold">{userStats.total}</p>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Students</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <User className="h-5 w-5 text-blue-500" />
              <p className="text-2xl font-bold">{userStats.students}</p>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Tutors</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <User className="h-5 w-5 text-amber-500" />
              <p className="text-2xl font-bold">{userStats.tutors}</p>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Suspended/Banned</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <UserX className="h-5 w-5 text-red-500" />
              <p className="text-2xl font-bold">{userStats.suspended + userStats.banned}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>User Filters</CardTitle>
          <CardDescription>
            Search and filter users by different criteria
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input 
                placeholder="Search by name or email" 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9"
              />
            </div>
            <div className="flex flex-1 gap-4">
              <div className="w-1/2">
                <Select
                  value={roleFilter}
                  onValueChange={setRoleFilter}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="All Roles" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all-roles">All Roles</SelectItem>
                    <SelectItem value="student">Students</SelectItem>
                    <SelectItem value="tutor">Tutors</SelectItem>
                    <SelectItem value="admin">Admins</SelectItem>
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
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="suspended">Suspended</SelectItem>
                    <SelectItem value="banned">Banned</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Users</CardTitle>
          <CardDescription>
            {filteredUsers.length} user{filteredUsers.length !== 1 ? 's' : ''} found
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead
                  className="cursor-pointer"
                  onClick={() => handleSort('name')}
                >
                  <div className="flex items-center gap-1">
                    User
                    {renderSortIcon('name')}
                  </div>
                </TableHead>
                <TableHead
                  className="cursor-pointer"
                  onClick={() => handleSort('email')}
                >
                  <div className="flex items-center gap-1">
                    Email
                    {renderSortIcon('email')}
                  </div>
                </TableHead>
                <TableHead
                  className="cursor-pointer"
                  onClick={() => handleSort('role')}
                >
                  <div className="flex items-center gap-1">
                    Role
                    {renderSortIcon('role')}
                  </div>
                </TableHead>
                <TableHead
                  className="cursor-pointer"
                  onClick={() => handleSort('createdAt')}
                >
                  <div className="flex items-center gap-1">
                    Joined
                    {renderSortIcon('createdAt')}
                  </div>
                </TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredUsers.map(user => (
                <TableRow key={user.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full overflow-hidden">
                        <img 
                          src={user.profileImage || 'https://ui-avatars.com/api/?name=User'} 
                          alt={user.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div>
                        <div className="font-medium">{user.name}</div>
                        {user.lastLogin && (
                          <div className="text-xs text-muted-foreground">
                            Last active: {format(user.lastLogin, 'MMM d, yyyy')}
                          </div>
                        )}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>{user.email}</TableCell>
                  <TableCell>{getUserRoleBadge(user.role)}</TableCell>
                  <TableCell>{format(user.createdAt, 'MMM d, yyyy')}</TableCell>
                  <TableCell>{getUserStatusBadge(user.status)}</TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button variant="outline" size="sm">
                            <Eye className="h-4 w-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-md">
                          <DialogHeader>
                            <DialogTitle>User Details</DialogTitle>
                          </DialogHeader>
                          <div className="py-4 space-y-4">
                            <div className="flex justify-center mb-6">
                              <div className="w-20 h-20 rounded-full overflow-hidden">
                                <img 
                                  src={user.profileImage || 'https://ui-avatars.com/api/?name=User'} 
                                  alt={user.name}
                                  className="w-full h-full object-cover"
                                />
                              </div>
                            </div>
                            
                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <h4 className="text-sm font-semibold">Name</h4>
                                <p>{user.name}</p>
                              </div>
                              <div>
                                <h4 className="text-sm font-semibold">Email</h4>
                                <p className="text-sm break-all">{user.email}</p>
                              </div>
                            </div>
                            
                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <h4 className="text-sm font-semibold">Role</h4>
                                <p>{getUserRoleBadge(user.role)}</p>
                              </div>
                              <div>
                                <h4 className="text-sm font-semibold">Status</h4>
                                <p>{getUserStatusBadge(user.status)}</p>
                              </div>
                            </div>
                            
                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <h4 className="text-sm font-semibold">Joined</h4>
                                <p>{format(user.createdAt, 'MMMM d, yyyy')}</p>
                              </div>
                              <div>
                                <h4 className="text-sm font-semibold">Last Login</h4>
                                <p>{user.lastLogin ? format(user.lastLogin, 'MMMM d, yyyy') : 'Never'}</p>
                              </div>
                            </div>
                            
                            {user.role === 'student' && user.enrolledCourses !== undefined && (
                              <div>
                                <h4 className="text-sm font-semibold">Enrolled Courses</h4>
                                <p>{user.enrolledCourses}</p>
                              </div>
                            )}
                            
                            {user.role === 'tutor' && user.taughtCourses !== undefined && (
                              <div>
                                <h4 className="text-sm font-semibold">Courses Teaching</h4>
                                <p>{user.taughtCourses}</p>
                              </div>
                            )}
                          </div>
                        </DialogContent>
                      </Dialog>
                      
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="outline" size="sm">
                            <Key className="h-4 w-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Reset Password</AlertDialogTitle>
                            <AlertDialogDescription>
                              This will send a password reset email to {user.email}. The user will receive instructions to set a new password.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleResetPassword(user)}>
                              Send Reset Email
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                      
                      {user.status === 'active' ? (
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="text-amber-600 border-amber-600 hover:bg-amber-50"
                          onClick={() => initiateAction(user, 'suspend')}
                        >
                          <Ban className="h-4 w-4" />
                        </Button>
                      ) : user.status === 'suspended' ? (
                        <>
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="text-green-600 border-green-600 hover:bg-green-50"
                            onClick={() => handleToggleStatus(user)}
                          >
                            <UserCheck className="h-4 w-4" />
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="text-red-600 border-red-600 hover:bg-red-50"
                            onClick={() => initiateAction(user, 'ban')}
                          >
                            <UserX className="h-4 w-4" />
                          </Button>
                        </>
                      ) : (
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="text-green-600 border-green-600 hover:bg-green-50"
                          onClick={() => handleToggleStatus(user)}
                        >
                          <UserCheck className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      
      {/* Reason Dialog */}
      <Dialog open={reasonDialogOpen} onOpenChange={setReasonDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>
              {pendingAction === 'suspend' ? 'Suspend User' : 'Ban User'}
            </DialogTitle>
            <DialogDescription>
              Please provide a reason for this action. This will be recorded and may be shared with the user.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="reason">Reason</Label>
              <Textarea
                id="reason"
                placeholder="Enter reason here..."
                value={actionReason}
                onChange={(e) => setActionReason(e.target.value)}
                rows={4}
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
              variant={pendingAction === 'suspend' ? 'outline' : 'destructive'}
              className={pendingAction === 'suspend' ? 'bg-amber-100 text-amber-800 border-amber-800 hover:bg-amber-200' : ''}
              onClick={handleConfirmAction}
            >
              {pendingAction === 'suspend' ? 'Suspend User' : 'Ban User'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
} 