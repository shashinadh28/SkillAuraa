"use client"
import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { useCourses } from '@/hooks/use-courses';
import { Course } from '@/types/course';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { 
  BookOpen, 
  Clock,
  DollarSign,
  Star,
  Search,
  Filter,
  Users,
  Award,
  TrendingUp,
  Heart,
  Play,
  ChevronDown,
  Grid3X3,
  List
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';

export default function CoursesPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const { getAllCourses, getTutorCourses } = useCourses();
  
  const [courses, setCourses] = useState<Course[]>([]);
  const [searchTerm, setSearchTerm] = useState(searchParams.get('search') || '');
  const [selectedCategory, setSelectedCategory] = useState<string>(searchParams.get('category') || 'all');
  const [selectedLevel, setSelectedLevel] = useState<string>('all');
  const [priceRange, setPriceRange] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string>('popular');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    const storedUserId = localStorage.getItem('userId');
    if (storedUserId) {
      loadCourses(storedUserId);
    } else if (user?.id) {
      loadCourses(user.id);
    }
  }, [user]);

  const loadCourses = async (userId: string) => {
    try {
      setLoading(true);
      if (!userId) {
        console.error('User is not authenticated');
        setLoading(false);
        return;
      }
      const availableCourses = await getAllCourses();
      const filteredCourses = availableCourses.filter(
        course => course.status === 'published' || course.status === 'approved'
      );
      console.log("Available courses for students:", filteredCourses);
      setCourses(filteredCourses);
    } catch (error) {
      console.error('Error loading courses:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredAndSortedCourses = courses
    .filter(course => {
      const matchesSearch = course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           course.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           course.tutorName?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = selectedCategory === 'all' || course.category.toLowerCase() === selectedCategory;
      const matchesLevel = selectedLevel === 'all' || course.level === selectedLevel;
      const matchesPrice = priceRange === 'all' || 
                          (priceRange === 'free' && course.price === 0) ||
                          (priceRange === 'paid' && course.price > 0);
      
      return matchesSearch && matchesCategory && matchesLevel && matchesPrice;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'popular':
          return (b.enrolledStudents || 0) - (a.enrolledStudents || 0);
        case 'newest':
          return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
        case 'price-low':
          return (a.price || 0) - (b.price || 0);
        case 'price-high':
          return (b.price || 0) - (a.price || 0);
        case 'rating':
          return (b.rating || 0) - (a.rating || 0);
        default:
          return 0;
      }
    });

  const categories = ['Programming', 'Design', 'Business', 'Marketing', 'Photography', 'Music', 'Health & Fitness'];

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mx-auto mb-4"></div>
          <p className="text-lg font-medium text-gray-600">Loading amazing courses...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-blue-600 via-purple-600 to-blue-800 text-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-16">
          <motion.div 
            className="text-center max-w-4xl mx-auto"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-4 sm:mb-6 bg-gradient-to-r from-white to-blue-100 bg-clip-text text-transparent">
              Explore Courses
            </h1>
            <p className="text-base sm:text-lg md:text-xl lg:text-2xl text-blue-100 mb-6 sm:mb-8 leading-relaxed px-4">
              Discover new skills, advance your career, and unlock your potential with our world-class courses
            </p>
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center items-center">
              <Badge variant="secondary" className="bg-white/20 text-white border-white/30 px-3 sm:px-4 py-2 text-sm">
                <TrendingUp className="w-4 h-4 mr-2" />
                {courses.length}+ Courses Available
              </Badge>
              <Badge variant="secondary" className="bg-white/20 text-white border-white/30 px-3 sm:px-4 py-2 text-sm">
                <Users className="w-4 h-4 mr-2" />
                {courses.reduce((acc, course) => acc + (course.enrolledStudents || 0), 0)}+ Students Learning
              </Badge>
            </div>
          </motion.div>
        </div>
      </div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Search and Filters */}
        <motion.div 
          className="bg-white rounded-xl sm:rounded-2xl shadow-lg border border-gray-100 p-4 sm:p-6 mb-6 sm:mb-8 -mt-6 sm:-mt-8 relative z-10"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          {/* Main Search Bar */}
          <div className="flex flex-col lg:flex-row gap-3 sm:gap-4 mb-4 sm:mb-6">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 sm:left-4 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4 sm:h-5 sm:w-5" />
                <Input
                  placeholder="Search for courses, instructors, or topics..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 sm:pl-12 h-12 sm:h-14 text-base sm:text-lg border-gray-200 focus:border-blue-500 rounded-lg sm:rounded-xl"
                />
              </div>
            </div>
            <Button 
              variant="outline" 
              onClick={() => setShowFilters(!showFilters)}
              className="h-12 sm:h-14 px-4 sm:px-6 border-gray-200 hover:bg-gray-50 rounded-lg sm:rounded-xl text-sm sm:text-base"
            >
              <Filter className="w-4 h-4 sm:w-5 sm:h-5 mr-2" />
              Filters
              <ChevronDown className={`w-4 h-4 ml-2 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
            </Button>
          </div>

          {/* Filters */}
          {showFilters && (
            <motion.div 
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 p-3 sm:p-4 bg-gray-50 rounded-lg sm:rounded-xl"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
            >
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger className="h-12 bg-white border-gray-200">
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories.map(category => (
                    <SelectItem key={category} value={category.toLowerCase()}>{category}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              
              <Select value={selectedLevel} onValueChange={setSelectedLevel}>
                <SelectTrigger className="h-12 bg-white border-gray-200">
                  <SelectValue placeholder="Level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Levels</SelectItem>
                  <SelectItem value="beginner">Beginner</SelectItem>
                  <SelectItem value="intermediate">Intermediate</SelectItem>
                  <SelectItem value="advanced">Advanced</SelectItem>
                </SelectContent>
              </Select>
              
              <Select value={priceRange} onValueChange={setPriceRange}>
                <SelectTrigger className="h-12 bg-white border-gray-200">
                  <SelectValue placeholder="Price" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Prices</SelectItem>
                  <SelectItem value="free">Free</SelectItem>
                  <SelectItem value="paid">Paid</SelectItem>
                </SelectContent>
              </Select>
              
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="h-12 bg-white border-gray-200">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="popular">Most Popular</SelectItem>
                  <SelectItem value="newest">Newest</SelectItem>
                  <SelectItem value="rating">Highest Rated</SelectItem>
                  <SelectItem value="price-low">Price: Low to High</SelectItem>
                  <SelectItem value="price-high">Price: High to Low</SelectItem>
                </SelectContent>
              </Select>
            </motion.div>
          )}

          {/* Results and View Toggle */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mt-4 sm:mt-6 pt-4 sm:pt-6 border-t border-gray-100 gap-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-4">
              <p className="text-gray-600 font-medium text-sm sm:text-base">
                {filteredAndSortedCourses.length} courses found
              </p>
              {searchTerm && (
                <Badge variant="secondary" className="bg-blue-100 text-blue-800 text-xs sm:text-sm">
                  Searching: "{searchTerm}"
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
              <Button
                variant={viewMode === 'grid' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setViewMode('grid')}
                className="h-8 sm:h-10 px-3 sm:px-4 flex-1 sm:flex-none"
              >
                <Grid3X3 className="w-4 h-4" />
                <span className="ml-2 sm:hidden">Grid</span>
              </Button>
              <Button
                variant={viewMode === 'list' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setViewMode('list')}
                className="h-8 sm:h-10 px-3 sm:px-4 flex-1 sm:flex-none"
              >
                <List className="w-4 h-4" />
                <span className="ml-2 sm:hidden">List</span>
              </Button>
            </div>
          </div>
        </motion.div>

        {/* Course Grid/List */}
        <motion.div 
          className={viewMode === 'grid' ? 'grid gap-4 sm:gap-6 lg:gap-8 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4' : 'space-y-4 sm:space-y-6'}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.4 }}
        >
          {filteredAndSortedCourses.map((course, index) => (
            <motion.div
              key={course.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
            >
              <Link href={`/courses/${course.id}`}>
                <Card className={`group hover:shadow-2xl transition-all duration-300 cursor-pointer h-full border-0 shadow-md hover:-translate-y-1 sm:hover:-translate-y-2 bg-white overflow-hidden ${
                  viewMode === 'list' ? 'flex flex-col sm:flex-row' : ''
                }`}>
                  <div className={`relative ${viewMode === 'list' ? 'w-full sm:w-80 flex-shrink-0 aspect-video sm:aspect-auto' : 'aspect-video'}`}>
                    <Image
                      src={course.thumbnail}
                      alt={course.title}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300 flex items-center justify-center">
                      <Play className="w-8 h-8 sm:w-12 sm:h-12 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    </div>
                    <div className="absolute top-2 sm:top-4 left-2 sm:left-4">
                      <Badge className="bg-white/90 text-gray-800 hover:bg-white text-xs sm:text-sm">
                        {course.level}
                      </Badge>
                    </div>
                    {course.price === 0 && (
                      <div className="absolute top-2 sm:top-4 right-2 sm:right-4">
                        <Badge className="bg-green-500 text-white text-xs sm:text-sm">
                          FREE
                        </Badge>
                      </div>
                    )}
                  </div>
                  
                  <div className="p-4 sm:p-6 flex-1">
                    <div className="mb-2 sm:mb-3">
                      <Badge variant="outline" className="text-xs font-medium text-blue-600 border-blue-200">
                        {course.category}
                      </Badge>
                    </div>
                    
                    <CardTitle className="text-base sm:text-lg font-bold mb-2 sm:mb-3 line-clamp-2 group-hover:text-blue-600 transition-colors">
                      {course.title}
                    </CardTitle>
                    
                    <CardDescription className="text-gray-600 mb-3 sm:mb-4 line-clamp-2 text-sm sm:text-base">
                      {course.description}
                    </CardDescription>
                    
                    <div className="flex items-center mb-3 sm:mb-4 text-xs sm:text-sm text-gray-500">
                      <div className="flex items-center mr-4">
                        <Users className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
                        <span className="truncate">{course.tutorName || 'Instructor'}</span>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between mb-3 sm:mb-4">
                      <div className="flex items-center text-xs sm:text-sm text-gray-500">
                        <Clock className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
                        {course.duration} mins
                      </div>
                      <div className="flex items-center text-xs sm:text-sm text-gray-500">
                        <Users className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
                        {course.enrolledStudents || 0} students
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <div className="flex items-center mr-2">
                          {[...Array(5)].map((_, i) => (
                            <Star 
                              key={i} 
                              className={`w-3 h-3 sm:w-4 sm:h-4 ${
                                i < Math.floor(course.rating || 4.5) 
                                  ? 'text-yellow-400 fill-current' 
                                  : 'text-gray-300'
                              }`} 
                            />
                          ))}
                        </div>
                        <span className="text-xs sm:text-sm font-medium text-gray-700">
                          {(course.rating || 4.5).toFixed(1)}
                        </span>
                      </div>
                      
                      <div className="text-right">
                        {course.price === 0 ? (
                          <span className="text-lg sm:text-2xl font-bold text-green-600">Free</span>
                        ) : (
                          <div>
                            <span className="text-lg sm:text-2xl font-bold text-gray-900">
                              ${course.price}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </Card>
              </Link>
            </motion.div>
          ))}
        </motion.div>

        {/* No Results */}
        {filteredAndSortedCourses.length === 0 && (
          <motion.div 
            className="text-center py-12 sm:py-16"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="bg-white rounded-xl sm:rounded-2xl p-8 sm:p-12 shadow-lg border border-gray-100 max-w-md mx-auto">
              <BookOpen className="mx-auto h-12 w-12 sm:h-16 sm:w-16 text-gray-400 mb-4 sm:mb-6" />
              <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mb-3 sm:mb-4">No courses found</h3>
              <p className="text-gray-600 mb-4 sm:mb-6 text-sm sm:text-base">
                We couldn't find any courses matching your criteria. Try adjusting your search or filters.
              </p>
              <Button 
                onClick={() => {
                  setSearchTerm('');
                  setSelectedCategory('all');
                  setSelectedLevel('all');
                  setPriceRange('all');
                }}
                className="bg-blue-600 hover:bg-blue-700 text-sm sm:text-base"
              >
                Clear All Filters
              </Button>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}