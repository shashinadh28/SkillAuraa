import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]';
import { 
  collection, 
  doc, 
  getDoc, 
  query,
  orderBy,
  getDocs,
  where
} from 'firebase/firestore';
import { db } from '@/lib/firebase/config';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'GET') {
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

    const { status } = req.query;

    // Build query based on status filter
    let q;
    if (status && status !== 'all') {
      q = query(
        collection(db, 'courseDeletionRequests'),
        where('status', '==', status),
        orderBy('requestedAt', 'desc')
      );
    } else {
      q = query(
        collection(db, 'courseDeletionRequests'),
        orderBy('requestedAt', 'desc')
      );
    }

    const querySnapshot = await getDocs(q);
    const requests = querySnapshot.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        requestedAt: data.requestedAt?.toDate() || new Date(),
        approvedAt: data.approvedAt?.toDate() || null,
        rejectedAt: data.rejectedAt?.toDate() || null,
      };
    });

    // Get summary statistics
    const stats = {
      total: requests.length,
      pending: requests.filter(r => r.status === 'pending').length,
      approved: requests.filter(r => r.status === 'approved').length,
      rejected: requests.filter(r => r.status === 'rejected').length,
    };

    return res.status(200).json({
      requests,
      stats
    });

  } catch (error) {
    console.error('Error fetching deletion requests:', error);
    return res.status(500).json({ 
      error: 'Failed to fetch deletion requests' 
    });
  }
}