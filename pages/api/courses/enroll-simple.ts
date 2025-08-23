import { NextApiRequest, NextApiResponse } from 'next';
import admin from 'firebase-admin';

// Initialize Firebase Admin SDK
if (!admin.apps.length) {
  const serviceAccount = {
    projectId: process.env.FIREBASE_PROJECT_ID,
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
    privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
  };

  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    projectId: process.env.FIREBASE_PROJECT_ID,
  });
}

const db = admin.firestore();

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { userId, courseId, userEmail } = req.body;
    
    console.log('🔥 SIMPLE ENROLLMENT API:', { userId, courseId, userEmail });

    // Basic validation
    if (!userId || !courseId) {
      return res.status(400).json({ error: 'Missing userId or courseId' });
    }

    // Check if already enrolled
    const enrollmentsRef = db.collection('enrollments');
    const existingEnrollment = await enrollmentsRef
      .where('userId', '==', userId)
      .where('courseId', '==', courseId)
      .limit(1)
      .get();

    if (!existingEnrollment.empty) {
      return res.status(400).json({ error: 'Already enrolled in this course' });
    }

    // Use Firestore batch for atomic operations
    const batch = db.batch();

    // Create enrollment document
    const enrollmentRef = db.collection('enrollments').doc();
    const enrollmentData = {
      userId,
      courseId,
      enrolledAt: admin.firestore.FieldValue.serverTimestamp(),
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    };
    batch.set(enrollmentRef, enrollmentData);

    // Create progress tracking document
    const progressRef = db.collection('courseProgress').doc();
    const progressData = {
      userId,
      courseId,
      completedModules: [],
      completedContents: [],
      overallProgress: 0,
      startedAt: admin.firestore.FieldValue.serverTimestamp(),
      lastAccessedAt: admin.firestore.FieldValue.serverTimestamp(),
    };
    batch.set(progressRef, progressData);

    // Update course enrollment count
    const courseRef = db.collection('courses').doc(courseId);
    const courseDoc = await courseRef.get();
    
    if (courseDoc.exists) {
      const currentCount = courseDoc.data()?.enrolledStudents || 0;
      batch.update(courseRef, {
        enrolledStudents: currentCount + 1,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });
    }

    // Commit all operations
    await batch.commit();

    console.log('✅ SIMPLE ENROLLMENT SUCCESSFUL');

    return res.status(200).json({ 
      success: true, 
      message: 'Successfully enrolled in course',
      enrollmentId: enrollmentRef.id,
      progressId: progressRef.id,
    });

  } catch (error) {
    console.error('❌ SIMPLE ENROLLMENT ERROR:', error);
    return res.status(500).json({ 
      error: 'Internal server error during enrollment',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}
