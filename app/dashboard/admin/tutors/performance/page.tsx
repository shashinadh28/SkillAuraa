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
  Star, 
  Users as UsersIcon, 
  BarChart, 
  MessageSquare,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { toast } from 'sonner';
import {
  collection,
  query,
  where,
  getDocs,
  doc,
  getDoc
} from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import {
  BarChart as BarChartComponent,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer
} from 'recharts';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

// Mock data - Replace with real API calls in production
const mockTutorPerformance = [
  {
    id: '1',
    name: 'John Smith',
    email: 'john.smith@example.com',
    averageRating: 4.8,
    totalStudents: 245,
    completionRate: 85,
    courses: [
      { id: 'c1', title: 'Web Development Fundamentals', students: 120, rating: 4.9, completionRate: 87 },
      { id: 'c2', title: 'Advanced React', students: 85, rating: 4.7, completionRate: 82 },
      { id: 'c3', title: 'Node.js Masterclass', students: 40, rating: 4.6, completionRate: 79 }
    ],
    reviews: [
      { id: 'r1', text: 'Amazing instructor, very clear explanations', rating: 5, studentName: 'Alex P.' },
      { id: 'r2', text: 'Great content, but sometimes moves too quickly', rating: 4, studentName: 'Sarah M.' }
    ]
  },
  {
    id: '2',
    name: 'Emily Johnson',
    email: 'emily.johnson@example.com',
    averageRating: 4.6,
    totalStudents: 187,
    completionRate: 78,
    courses: [
      { id: 'c4', title: 'Data Science Fundamentals', students: 95, rating: 4.5, completionRate: 76 },
      { id: 'c5', title: 'Python for Beginners', students: 92, rating: 4.7, completionRate: 82 }
    ],
    reviews: [
      { id: 'r3', text: 'Emily explains complex concepts in simple terms', rating: 5, studentName: 'Mike T.' },
      { id: 'r4', text: 'Excellent course structure and assignments', rating: 4, studentName: 'Lisa R.' }
    ]
  },
  {
    id: '3',
    name: 'Michael Chen',
    email: 'michael.chen@example.com',
    averageRating: 4.9,
    totalStudents: 315,
    completionRate: 92,
    courses: [
      { id: 'c6', title: 'Machine Learning Fundamentals', students: 150, rating: 4.9, completionRate: 94 },
      { id: 'c7', title: 'AI for Developers', students: 165, rating: 4.8, completionRate: 91 }
    ],
    reviews: [
      { id: 'r5', text: 'The best instructor I\'ve ever had!', rating: 5, studentName: 'David L.' },
      { id: 'r6', text: 'Excellent course, wish it was longer', rating: 5, studentName: 'Emma S.' }
    ]
  }
];

export default function TutorPerformancePage() {
  const { user } = useAuth();
  const [tutors, setTutors] = useState(mockTutorPerformance);
  const [filteredTutors, setFilteredTutors] = useState(mockTutorPerformance);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortField, setSortField] = useState('averageRating');
  const [sortDirection, setSortDirection] = useState('desc');
  const [loading, setLoading] = useState(true);
  const [selectedTutor, setSelectedTutor] = useState(null);

  useEffect(() => {
    // In a real app, fetch tutor performance data from the server
    const fetchTutorPerformance = async () => {
      try {
        // This is where you would make API calls to get real data
        // For now, we use the mock data
        
        // Example of what a real fetch might look like:
        /* 
        const tutorsQuery = query(collection(db, 'users'), where('role', '==', 'tutor'));
        const tutorsSnapshot = await getDocs(tutorsQuery);
        
        const tutorData = await Promise.all(tutorsSnapshot.docs.map(async (docSnapshot) => {
          const tutorId = docSnapshot.id;
          const tutorData = docSnapshot.data();
          
          // Get courses taught by this tutor
          const coursesQuery = query(collection(db, 'courses'), where('tutorId', '==', tutorId));
          const coursesSnapshot = await getDocs(coursesQuery);
          const courses = coursesSnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
          }));
          
          // Get reviews for this tutor
          const reviewsQuery = query(collection(db, 'reviews'), where('tutorId', '==', tutorId));
          const reviewsSnapshot = await getDocs(reviewsQuery);
          const reviews = reviewsSnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
          }));
          
          // Calculate average rating, total students, completion rate
          const averageRating = calculateAverageRating(reviews);
          const totalStudents = calculateTotalStudents(courses);
          const completionRate = calculateCompletionRate(courses);
          
          return {
            id: tutorId,
            name: tutorData.name,
            email: tutorData.email,
            averageRating,
            totalStudents,
            completionRate,
            courses,
            reviews
          };
        }));
        
        setTutors(tutorData);
        */
        
        // For demo, just use mock data and simulate a delay
        setTimeout(() => {
          setTutors(mockTutorPerformance);
          setFilteredTutors(mockTutorPerformance);
          setLoading(false);
        }, 500);
        
      } catch (error) {
        console.error('Error fetching tutor performance:', error);
        toast.error('Failed to load tutor performance data');
        setLoading(false);
      }
    };

    if (user?.id) {
      fetchTutorPerformance();
    }
  }, [user]);

  useEffect(() => {
    // Filter tutors based on search term
    const filtered = tutors.filter(tutor => 
      tutor.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      tutor.email.toLowerCase().includes(searchTerm.toLowerCase())
    );
    
    // Sort tutors
    const sorted = [...filtered].sort((a, b) => {
      if (sortDirection === 'asc') {
        // Use type assertion to tell TypeScript that we know what we're doing
        return (a as any)[sortField] - (b as any)[sortField];
      } else {
        return (b as any)[sortField] - (a as any)[sortField];
      }
    });
    
    setFilteredTutors(sorted);
  }, [searchTerm, tutors, sortField, sortDirection]);

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  const renderSortIcon = (field) => {
    if (sortField !== field) return null;
    return sortDirection === 'asc' ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />;
  };

  const formatRating = (rating) => {
    return (
      <div className="flex items-center gap-1">
        <span>{rating.toFixed(1)}</span>
        <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
      </div>
    );
  };

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Tutor Performance</h1>
          <p className="text-muted-foreground">Loading performance data...</p>
        </div>
      </div>
    );
  }

  const handleViewTutorDetails = (tutor) => {
    setSelectedTutor(tutor);
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Tutor Performance Dashboard</h1>
        <p className="text-muted-foreground">
          Monitor tutor performance, ratings, and student engagement
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Search Tutors</CardTitle>
          <CardDescription>
            Find tutors by name or email
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Search tutors..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {selectedTutor ? (
        <TutorDetailView 
          tutor={selectedTutor} 
          onBack={() => setSelectedTutor(null)} 
        />
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Tutor Performance Overview</CardTitle>
            <CardDescription>
              Click on a tutor to view detailed performance metrics
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Tutor</TableHead>
                  <TableHead 
                    className="cursor-pointer"
                    onClick={() => handleSort('averageRating')}
                  >
                    <div className="flex items-center gap-1">
                      Average Rating
                      {renderSortIcon('averageRating')}
                    </div>
                  </TableHead>
                  <TableHead 
                    className="cursor-pointer"
                    onClick={() => handleSort('totalStudents')}
                  >
                    <div className="flex items-center gap-1">
                      Students
                      {renderSortIcon('totalStudents')}
                    </div>
                  </TableHead>
                  <TableHead 
                    className="cursor-pointer"
                    onClick={() => handleSort('completionRate')}
                  >
                    <div className="flex items-center gap-1">
                      Completion Rate
                      {renderSortIcon('completionRate')}
                    </div>
                  </TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredTutors.map((tutor) => (
                  <TableRow key={tutor.id}>
                    <TableCell>
                      <div>
                        <div className="font-medium">{tutor.name}</div>
                        <div className="text-sm text-muted-foreground">{tutor.email}</div>
                      </div>
                    </TableCell>
                    <TableCell>
                      {formatRating(tutor.averageRating)}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <UsersIcon className="h-4 w-4 text-muted-foreground" />
                        <span>{tutor.totalStudents}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <BarChart className="h-4 w-4 text-muted-foreground" />
                        <span>{tutor.completionRate}%</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Button 
                        size="sm" 
                        onClick={() => handleViewTutorDetails(tutor)}
                      >
                        View Details
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function TutorDetailView({ tutor, onBack }) {
  const courseData = tutor.courses.map(course => ({
    name: course.title,
    students: course.students,
    rating: course.rating,
    completionRate: course.completionRate
  }));

  return (
    <div className="space-y-6">
      <Button variant="outline" onClick={onBack}>
        Back to Tutors
      </Button>
      
      <Card>
        <CardHeader>
          <CardTitle>{tutor.name}</CardTitle>
          <CardDescription>{tutor.email}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Average Rating</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold flex items-center gap-2">
                  {tutor.averageRating.toFixed(1)}
                  <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Total Students</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold flex items-center gap-2">
                  {tutor.totalStudents}
                  <UsersIcon className="h-5 w-5 text-primary" />
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Completion Rate</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold flex items-center gap-2">
                  {tutor.completionRate}%
                  <BarChart className="h-5 w-5 text-primary" />
                </div>
              </CardContent>
            </Card>
          </div>
          
          <div>
            <h3 className="text-lg font-medium mb-4">Course Performance</h3>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChartComponent
                  data={courseData}
                  margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                >
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar 
                    dataKey="students" 
                    name="Students" 
                    fill="#3b82f6" 
                  />
                  <Bar 
                    dataKey="completionRate" 
                    name="Completion Rate (%)" 
                    fill="#10b981" 
                  />
                </BarChartComponent>
              </ResponsiveContainer>
            </div>
          </div>
          
          <div>
            <h3 className="text-lg font-medium mb-4">Courses ({tutor.courses.length})</h3>
            <div className="space-y-4">
              {tutor.courses.map(course => (
                <Card key={course.id}>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-md">{course.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <div className="text-sm text-muted-foreground">Students</div>
                        <div className="font-medium">{course.students}</div>
                      </div>
                      <div>
                        <div className="text-sm text-muted-foreground">Rating</div>
                        <div className="font-medium flex items-center gap-1">
                          {course.rating.toFixed(1)}
                          <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                        </div>
                      </div>
                      <div>
                        <div className="text-sm text-muted-foreground">Completion</div>
                        <div className="font-medium">{course.completionRate}%</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
          
          <div>
            <h3 className="text-lg font-medium mb-4">Student Reviews</h3>
            <Accordion type="single" collapsible>
              {tutor.reviews.map(review => (
                <AccordionItem key={review.id} value={review.id}>
                  <AccordionTrigger>
                    <div className="flex items-center gap-2">
                      <div className="flex">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star 
                            key={i} 
                            className={`h-4 w-4 ${i < review.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} 
                          />
                        ))}
                      </div>
                      <span>by {review.studentName}</span>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="p-2">
                      <p className="italic">"{review.text}"</p>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </CardContent>
      </Card>
    </div>
  );
} 