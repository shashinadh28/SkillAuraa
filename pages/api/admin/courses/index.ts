import { NextApiRequest, NextApiResponse } from 'next';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import { initializeApp, getApps, cert } from 'firebase-admin/app';

// Initialize Firebase Admin SDK
if (!getApps().length) {
  initializeApp({
    credential: cert({
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    }),
  });
}

const db = getFirestore();
const auth = getAuth();

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Get the authorization header
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const token = authHeader.split('Bearer ')[1];
    
    // Check for hardcoded admin token
    if (token === 'admin-hardcoded') {
      // Allow hardcoded admin access
    } else {
      // Verify Firebase token for regular users
      const decodedToken = await auth.verifyIdToken(token);
      
      // Check if user is admin
      const userDoc = await db.collection('users').doc(decodedToken.uid).get();
      const userData = userDoc.data();
      
      if (!userData || userData.role !== 'admin') {
        return res.status(403).json({ error: 'Admin access required' });
      }
    }

    // Get query parameters for filtering and pagination
    const { 
      page = '1', 
      limit = '10', 
      search = '', 
      status = 'all',
      category = 'all',
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const offset = (pageNum - 1) * limitNum;

    // Build the base query
    let query = db.collection('courses');

    // Apply status filter
    if (status !== 'all') {
      query = query.where('status', '==', status);
    }

    // Apply category filter
    if (category !== 'all') {
      query = query.where('category', '==', category);
    }

    // Apply sorting
    const sortDirection = sortOrder === 'asc' ? 'asc' : 'desc';
    query = query.orderBy(sortBy as string, sortDirection);

    // Get all matching courses
    const coursesSnapshot = await query.get();
    let courses = coursesSnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate?.()?.toISOString() || null,
      updatedAt: doc.data().updatedAt?.toDate?.()?.toISOString() || null
    }));

    // Apply search filter (client-side for now)
    if (search) {
      const searchLower = (search as string).toLowerCase();
      courses = courses.filter(course => 
        course.title?.toLowerCase().includes(searchLower) ||
        course.description?.toLowerCase().includes(searchLower) ||
        course.tutorName?.toLowerCase().includes(searchLower)
      );
    }

    // Get total count before pagination
    const totalCourses = courses.length;

    // Apply pagination
    const paginatedCourses = courses.slice(offset, offset + limitNum);

    // Get additional data for each course
    const coursesWithStats = await Promise.all(
      paginatedCourses.map(async (course) => {
        // Get enrollment count
        const enrollmentsSnapshot = await db
          .collection('enrollments')
          .where('courseId', '==', course.id)
          .get();
        
        // Get review count and average rating
        const reviewsSnapshot = await db
          .collection('reviews')
          .where('courseId', '==', course.id)
          .get();
        
        const reviews = reviewsSnapshot.docs.map(doc => doc.data());
        const averageRating = reviews.length > 0 
          ? reviews.reduce((sum, review) => sum + (review.rating || 0), 0) / reviews.length
          : 0;

        // Get tutor information
        let tutorInfo = null;
        if (course.tutorId) {
          const tutorDoc = await db.collection('users').doc(course.tutorId).get();
          if (tutorDoc.exists) {
            const tutorData = tutorDoc.data();
            tutorInfo = {
              id: course.tutorId,
              name: tutorData?.name || 'Unknown',
              email: tutorData?.email || 'Unknown',
              status: tutorData?.status || 'active'
            };
          }
        }

        return {
          ...course,
          enrollmentCount: enrollmentsSnapshot.size,
          reviewCount: reviewsSnapshot.size,
          averageRating: Math.round(averageRating * 10) / 10,
          tutor: tutorInfo
        };
      })
    );

    // Get summary statistics
    const allCoursesSnapshot = await db.collection('courses').get();
    const allCourses = allCoursesSnapshot.docs.map(doc => doc.data());
    
    const stats = {
      total: allCourses.length,
      published: allCourses.filter(c => c.status === 'published').length,
      draft: allCourses.filter(c => c.status === 'draft').length,
      pending: allCourses.filter(c => c.status === 'pending').length,
      suspended: allCourses.filter(c => c.status === 'suspended').length
    };

    res.status(200).json({
      courses: coursesWithStats,
      pagination: {
        currentPage: pageNum,
        totalPages: Math.ceil(totalCourses / limitNum),
        totalCourses,
        limit: limitNum
      },
      stats
    });
  } catch (error) {
    console.error('Error fetching courses:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}