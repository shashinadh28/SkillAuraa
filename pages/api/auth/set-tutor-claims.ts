import type { NextApiRequest, NextApiResponse } from 'next';
import admin from 'firebase-admin';
import { getServerSession } from 'next-auth';

// Initialize Firebase Admin SDK if not already initialized
if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert({
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    }),
  });
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { uid, role } = req.body;

    if (!uid || !role) {
      return res.status(400).json({ error: 'Missing uid or role' });
    }

    // Verify the user exists in Firestore and has the correct role
    const db = admin.firestore();
    const userDoc = await db.collection('users').doc(uid).get();

    if (!userDoc.exists) {
      return res.status(404).json({ error: 'User not found' });
    }

    const userData = userDoc.data();
    if (!userData || (userData.role !== 'tutor' && userData.role !== 'admin')) {
      return res.status(403).json({ error: 'User is not a tutor or admin' });
    }

    // Set Firebase Auth custom claims
    const customClaims = {
      role: userData.role,
      tutor: userData.role === 'tutor' || userData.role === 'admin',
      admin: userData.role === 'admin',
    };

    await admin.auth().setCustomUserClaims(uid, customClaims);

    console.log(`Set custom claims for user ${uid}:`, customClaims);

    return res.status(200).json({ 
      message: 'Custom claims set successfully',
      claims: customClaims
    });
  } catch (error) {
    console.error('Error setting custom claims:', error);
    return res.status(500).json({ 
      error: 'Failed to set custom claims',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}
