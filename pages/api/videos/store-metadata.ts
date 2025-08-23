import type { NextApiRequest, NextApiResponse } from 'next';
import { db } from '@/lib/firebase/config';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

interface VideoMetadata {
  courseId: string;
  videoId: string;
  title: string;
  embedUrl?: string;
  duration?: number;
  status: 'uploading' | 'processing' | 'ready' | 'error';
  uploadedBy?: string;
  uploadedAt?: any;
  moduleId?: string;
  lessonOrder?: number;
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const {
      courseId,
      videoId,
      title,
      embedUrl,
      duration,
      status = 'ready',
      uploadedBy,
      moduleId,
      lessonOrder
    }: VideoMetadata = req.body;

    // Validate required fields
    if (!courseId || !videoId || !title) {
      return res.status(400).json({ 
        error: 'Missing required fields',
        details: 'courseId, videoId, and title are required'
      });
    }

    console.log('Storing video metadata:', { courseId, videoId, title });

    // Prepare video metadata for Firestore
    const videoMetadata: VideoMetadata = {
      courseId,
      videoId,
      title,
      embedUrl: embedUrl || `https://iframe.mediadelivery.net/embed/${process.env.BUNNY_STREAM_LIBRARY_ID}/${videoId}?autoplay=false`,
      duration: duration || null,
      status,
      uploadedBy: uploadedBy || null,
      uploadedAt: serverTimestamp(),
      moduleId: moduleId || null,
      lessonOrder: lessonOrder || null,
    };

    // Store in Firestore
    const docRef = await addDoc(collection(db, 'videos'), videoMetadata);

    console.log('Video metadata stored successfully:', docRef.id);

    return res.status(200).json({
      success: true,
      documentId: docRef.id,
      videoMetadata: {
        ...videoMetadata,
        uploadedAt: new Date().toISOString(), // Convert timestamp for response
      },
      message: 'Video metadata stored successfully'
    });

  } catch (error: any) {
    console.error('Error storing video metadata:', error);
    return res.status(500).json({
      error: 'Failed to store video metadata',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}
