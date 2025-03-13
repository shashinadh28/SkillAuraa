"use client";

import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { User } from '@/types/user';
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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
  Filter 
} from 'lucide-react';
import { toast } from 'sonner';
import { collection, query, where, getDocs, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';

export default function TutorManagementPage() {
  const { user } = useAuth();
  const [tutors, setTutors] = useState<User[]>([]);
  const [filteredTutors, setFilteredTutors] = useState<User[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchSkill, setSearchSkill] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTutors = async () => {
      try {
        // Query Firestore for tutors
        const tutorsQuery = query(
          collection(db, 'users'),
          where('role', '==', 'tutor')
        );
        
        const tutorsSnapshot = await getDocs(tutorsQuery);
        const tutorsData = tutorsSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data() 
        })) as User[];
        
        console.log('Fetched tutors:', tutorsData);
        
        setTutors(tutorsData);
        setFilteredTutors(tutorsData);
      } catch (error) {
        console.error('Error fetching tutors:', error);
        toast.error('Failed to load tutors');
      } finally {
        setLoading(false);
      }
    };

    if (user?.id) {
      fetchTutors();
    }
  }, [user]);

  useEffect(() => {
    // Filter tutors based on search term and skill
    const filtered = tutors.filter(tutor => {
      const matchesSearch = 
        tutor.name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
        tutor.email?.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesSkill = 
        searchSkill === '' || 
        (tutor.skills && tutor.skills.some(skill => 
          skill.toLowerCase().includes(searchSkill.toLowerCase())
        ));
      
      return matchesSearch && matchesSkill;
    });
    
    setFilteredTutors(filtered);
  }, [searchTerm, searchSkill, tutors]);

  const handleApprove = async (tutorId: string) => {
    try {
      setLoading(true);
      // Update the tutor's status in Firestore
      const tutorRef = doc(db, 'users', tutorId);
      await updateDoc(tutorRef, { 
        status: 'approved',
        updatedAt: new Date()
      });
      
      // Update local state
      const updatedTutors = tutors.map(tutor => 
        tutor.id === tutorId ? { ...tutor, status: 'approved' } : tutor
      );
      
      setTutors(updatedTutors);
      toast.success('Tutor approved successfully');
    } catch (error) {
      console.error('Error approving tutor:', error);
      toast.error('Failed to approve tutor');
    } finally {
      setLoading(false);
    }
  };

  const handleReject = async (tutorId: string) => {
    try {
      setLoading(true);
      // Delete the tutor from Firestore
      const tutorRef = doc(db, 'users', tutorId);
      await deleteDoc(tutorRef);
      
      // Remove from local state
      const updatedTutors = tutors.filter(tutor => tutor.id !== tutorId);
      setTutors(updatedTutors);
      toast.success('Tutor rejected and removed');
    } catch (error) {
      console.error('Error rejecting tutor:', error);
      toast.error('Failed to reject tutor');
    } finally {
      setLoading(false);
    }
  };

  if (loading && tutors.length === 0) {
    return (
      <div className="p-6 space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Tutor Management</h1>
          <p className="text-muted-foreground">Loading tutors...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Tutor Management</h1>
        <p className="text-muted-foreground">
          Approve and manage tutors on the platform
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Search Tutors</CardTitle>
          <CardDescription>
            Find tutors by name, email, or specific skills
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="Search by name or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex-1 relative">
              <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="Filter by skill..."
                value={searchSkill}
                onChange={(e) => setSearchSkill(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>All Tutors ({filteredTutors.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Skills</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredTutors.map((tutor) => (
                <TableRow key={tutor.id}>
                  <TableCell className="font-medium">{tutor.name}</TableCell>
                  <TableCell>{tutor.email}</TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {tutor.skills?.map(skill => (
                        <Badge key={skill} variant="outline">{skill}</Badge>
                      ))}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge 
                      className={tutor.status === 'approved' ? 'bg-green-100 text-green-800' : 'bg-orange-100 text-orange-800'}
                    >
                      {tutor.status || 'pending'}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      {(!tutor.status || tutor.status === 'pending') && (
                        <>
                          <Button 
                            size="sm" 
                            onClick={() => handleApprove(tutor.id)}
                            className="bg-green-600 hover:bg-green-700"
                            disabled={loading}
                          >
                            <CheckCircle className="h-4 w-4 mr-1" /> Approve
                          </Button>
                          <Button 
                            size="sm" 
                            variant="destructive" 
                            onClick={() => handleReject(tutor.id)}
                            disabled={loading}
                          >
                            <XCircle className="h-4 w-4 mr-1" /> Reject
                          </Button>
                        </>
                      )}
                      {tutor.status === 'approved' && (
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => {
                            // View tutor details - implementation not shown
                            toast.info(`Viewing ${tutor.name}'s details`);
                          }}
                        >
                          View Details
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          
          {filteredTutors.length === 0 && (
            <div className="text-center py-8">
              <p className="text-muted-foreground">No tutors found matching your search criteria</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}