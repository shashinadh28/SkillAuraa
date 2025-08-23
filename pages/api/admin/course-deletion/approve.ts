import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]';
import { 
  collection, 
  doc, 
  getDoc, 
  updateDoc, 
  deleteDoc,
  query,
  where,
  getDocs,
  writeBatch,
  Timestamp 
} from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import { deleteVideo } from '@/lib/bunny/config';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const session = await getServerSession(req, res, authOptions);
    
    if (!session?.user?.id) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // Check if user is admin
    const userRef = doc(db, 'users', session.user.id);
    const userDoc = await getDoc(userRef);
    
    if (!userDoc.exists() || userDoc.data().role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const { courseId, action, rejectionReason } = req.body;

    if (!courseId || !action || !['approve', 'reject'].includes(action)) {
      return res.status(400).json({ 
        error: 'Course ID and valid action (approve/reject) are required' 
      });
    }

    if (action === 'reject' && !rejectionReason) {
      return res.status(400).json({ 
        error: 'Rejection reason is required when rejecting deletion request' 
      });
    }

    // Get the deletion request
    const requestRef = doc(db, 'courseDeletionRequests', courseId);
    const requestDoc = await getDoc(requestRef);
    
    if (!requestDoc.exists()) {
      return res.status(404).json({ error: 'Deletion request not found' });
    }

    const requestData = requestDoc.data();
    
    if (requestData.status !== 'pending') {
      return res.status(400).json({ 
        error: 'This deletion request has already been processed' 
      });
    }

    // Get the course data
    const courseRef = doc(db, 'courses', courseId);
    const courseDoc = await getDoc(courseRef);
    
    if (!courseDoc.exists()) {
      return res.status(404).json({ error: 'Course not found' });
    }

    const courseData = courseDoc.data();
    const batch = writeBatch(db);

    if (action === 'approve') {
      // Delete all videos from Bunny.net
      const videoIds: string[] = [];
      
      // Extract video IDs from course modules
      if (courseData.modules && Array.isArray(courseData.modules)) {
        courseData.modules.forEach((module: any) => {
          if (module.contents && Array.isArray(module.contents)) {
            module.contents.forEach((content: any) => {
              if (content.type === 'video' && content.videoId) {
                videoIds.push(content.videoId);
              }
            });
          }
        });
      }

      // Delete videos from Bunny.net
      const videoDeletePromises = videoIds.map(async (videoId) => {
        try {
          await deleteVideo(videoId);
          console.log(`Deleted video ${videoId} from Bunny.net`);
        } catch (error) {
          console.error(`Failed to delete video ${videoId} from Bunny.net:`, error);
          // Continue with other deletions even if one fails
        }
      });

      await Promise.allSettled(videoDeletePromises);

      // Delete related data from Firestore
      // 1. Delete enrollments
      const enrollmentsQuery = query(
        collection(db, 'enrollments'),
        where('courseId', '==', courseId)
      );
      const enrollmentsSnapshot = await getDocs(enrollmentsQuery);
      enrollmentsSnapshot.docs.forEach(doc => {
        batch.delete(doc.ref);
      });

      // 2. Delete course progress
      const progressQuery = query(
        collection(db, 'progress'),
        where('courseId', '==', courseId)
      );
      const progressSnapshot = await getDocs(progressQuery);
      progressSnapshot.docs.forEach(doc => {
        batch.delete(doc.ref);
      });

      // 3. Delete course reviews/ratings
      const reviewsQuery = query(
        collection(db, 'reviews'),
        where('courseId', '==', courseId)
      );
      const reviewsSnapshot = await getDocs(reviewsQuery);
      reviewsSnapshot.docs.forEach(doc => {
        batch.delete(doc.ref);
      });

      // 4. Delete the course itself
      batch.delete(courseRef);

      // 5. Update deletion request status
      batch.update(requestRef, {
        status: 'approved',
        approvedBy: session.user.id,
        approvedByName: session.user.name,
        approvedAt: Timestamp.now(),
        videosDeleted: videoIds.length
      });

      await batch.commit();

      return res.status(200).json({
        message: 'Course deletion approved and completed successfully',
        deletedVideoCount: videoIds.length,
        courseId
      });

    } else if (action === 'reject') {
      // Update deletion request status to rejected
      await updateDoc(requestRef, {
        status: 'rejected',
        rejectedBy: session.user.id,
        rejectedByName: session.user.name,
        rejectedAt: Timestamp.now(),
        rejectionReason
      });

      // Remove deletion request flag from course
      await updateDoc(courseRef, {
        deletionRequested: false,
        deletionRequestedAt: null,
        updatedAt: Timestamp.now()
      });

      return res.status(200).json({
        message: 'Course deletion request rejected',
        courseId
      });
    }

  } catch (error) {
    console.error('Error processing deletion request:', error);
    return res.status(500).json({ 
      error: 'Failed to process deletion request' 
    });
  }
}