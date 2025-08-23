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
  if (req.method !== 'DELETE') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Get the authorization header
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const token = authHeader.split('Bearer ')[1];
    const decodedToken = await auth.verifyIdToken(token);
    
    // Check if user is admin
    const userDoc = await db.collection('users').doc(decodedToken.uid).get();
    const userData = userDoc.data();
    
    if (!userData || userData.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const { courseId, reason } = req.body;

    if (!courseId) {
      return res.status(400).json({ error: 'Course ID is required' });
    }

    // Get course details before deletion
    const courseDoc = await db.collection('courses').doc(courseId).get();
    if (!courseDoc.exists) {
      return res.status(404).json({ error: 'Course not found' });
    }

    const courseData = courseDoc.data();
    
    // Start a batch operation
    const batch = db.batch();

    // Delete the course
    batch.delete(db.collection('courses').doc(courseId));

    // Delete all enrollments for this course
    const enrollmentsSnapshot = await db
      .collection('enrollments')
      .where('courseId', '==', courseId)
      .get();
    
    enrollmentsSnapshot.docs.forEach(doc => {
      batch.delete(doc.ref);
    });

    // Delete all progress records for this course
    const progressSnapshot = await db
      .collection('progress')
      .where('courseId', '==', courseId)
      .get();
    
    progressSnapshot.docs.forEach(doc => {
      batch.delete(doc.ref);
    });

    // Delete all reviews for this course
    const reviewsSnapshot = await db
      .collection('reviews')
      .where('courseId', '==', courseId)
      .get();
    
    reviewsSnapshot.docs.forEach(doc => {
      batch.delete(doc.ref);
    });

    // Log the deletion action
    batch.set(db.collection('admin_actions').doc(), {
      type: 'course_deletion',
      adminId: decodedToken.uid,
      adminEmail: decodedToken.email,
      courseId,
      courseTitle: courseData?.title || 'Unknown',
      tutorId: courseData?.tutorId,
      reason: reason || 'Direct admin deletion',
      timestamp: new Date(),
      metadata: {
        enrollmentCount: enrollmentsSnapshot.size,
        reviewCount: reviewsSnapshot.size,
        progressRecordCount: progressSnapshot.size
      }
    });

    // Commit the batch
    await batch.commit();

    // TODO: Delete videos from Bunny.net
    // This would require implementing the Bunny.net API integration
    // For now, we'll log this as a pending action
    if (courseData?.videos && courseData.videos.length > 0) {
      await db.collection('pending_video_deletions').add({
        courseId,
        courseTitle: courseData.title,
        videos: courseData.videos,
        deletedAt: new Date(),
        deletedBy: decodedToken.uid,
        reason: 'Course deleted by admin'
      });
    }

    res.status(200).json({ 
      message: 'Course deleted successfully',
      deletedRecords: {
        enrollments: enrollmentsSnapshot.size,
        reviews: reviewsSnapshot.size,
        progressRecords: progressSnapshot.size
      }
    });
  } catch (error) {
    console.error('Error deleting course:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}