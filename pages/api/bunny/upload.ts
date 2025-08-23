import type { NextApiRequest, NextApiResponse } from 'next';
import formidable from 'formidable';
import fs from 'fs';

// Disable the default body parser
export const config = {
  api: {
    bodyParser: false,
  },
};

interface BunnyCreateVideoResponse {
  guid: string;
  title: string;
  status: number;
  libraryId: string;
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Environment variables - try Stream first, fallback to legacy
    const BUNNY_STREAM_LIBRARY_ID = process.env.BUNNY_STREAM_LIBRARY_ID || process.env.BUNNY_VIDEO_LIBRARY_ID;
    const BUNNY_STREAM_ACCESS_KEY = process.env.BUNNY_STREAM_ACCESS_KEY || process.env.BUNNY_API_KEY;

    if (!BUNNY_STREAM_LIBRARY_ID || !BUNNY_STREAM_ACCESS_KEY) {
      return res.status(500).json({ 
        error: 'Missing Bunny configuration',
        details: 'Please check BUNNY_STREAM_LIBRARY_ID/BUNNY_VIDEO_LIBRARY_ID and BUNNY_STREAM_ACCESS_KEY/BUNNY_API_KEY in environment variables'
      });
    }

    console.log('Using Bunny config:', { 
      libraryId: BUNNY_STREAM_LIBRARY_ID, 
      hasAccessKey: !!BUNNY_STREAM_ACCESS_KEY,
      usingLegacy: !process.env.BUNNY_STREAM_LIBRARY_ID 
    });

    // Parse the multipart form data
    const form = formidable({
      maxFileSize: 5 * 1024 * 1024 * 1024, // 5GB limit
      keepExtensions: true,
    });

    const [fields, files] = await form.parse(req);
    
    const title = Array.isArray(fields.title) ? fields.title[0] : fields.title;
    const courseId = Array.isArray(fields.courseId) ? fields.courseId[0] : fields.courseId;
    const file = Array.isArray(files.video) ? files.video[0] : files.video;

    if (!title || !file) {
      return res.status(400).json({ error: 'Title and video file are required' });
    }

    console.log('Creating Bunny Stream video for:', title, 'Size:', file.size);

    // Step 1: Create video record in Bunny Stream
    const createVideoResponse = await fetch(`https://video.bunnycdn.com/library/${BUNNY_STREAM_LIBRARY_ID}/videos`, {
      method: 'POST',
      headers: {
        'AccessKey': BUNNY_STREAM_ACCESS_KEY,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        title: title,
      }),
    });

    if (!createVideoResponse.ok) {
      const errorText = await createVideoResponse.text();
      console.error('Bunny Stream create video error:', createVideoResponse.status, errorText);
      return res.status(500).json({ 
        error: 'Failed to create video record in Bunny Stream',
        details: errorText
      });
    }

    const videoData: BunnyCreateVideoResponse = await createVideoResponse.json();
    console.log('Created Bunny Stream video:', videoData);

    // Step 2: Upload the video file binary data
    const fileBuffer = fs.readFileSync(file.filepath);

    const uploadResponse = await fetch(`https://video.bunnycdn.com/library/${BUNNY_STREAM_LIBRARY_ID}/videos/${videoData.guid}`, {
      method: 'PUT',
      headers: {
        'AccessKey': BUNNY_STREAM_ACCESS_KEY,
        'Content-Type': file.mimetype || 'video/mp4',
      },
      body: fileBuffer,
    });

    // Clean up temp file
    fs.unlinkSync(file.filepath);

    if (!uploadResponse.ok) {
      const errorText = await uploadResponse.text();
      console.error('Bunny Stream upload error:', uploadResponse.status, errorText);
      return res.status(500).json({ 
        error: 'Failed to upload video to Bunny Stream',
        details: errorText
      });
    }

    console.log('Video uploaded successfully to Bunny Stream');

    // Construct the embed URL
    const embedUrl = `https://iframe.mediadelivery.net/embed/${BUNNY_STREAM_LIBRARY_ID}/${videoData.guid}?autoplay=false`;

    // Store video metadata in Firestore (if courseId is provided)
    if (courseId) {
      try {
        const metadataResponse = await fetch(`${req.headers.origin || 'http://localhost:3000'}/api/videos/store-metadata`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            courseId: courseId,
            videoId: videoData.guid,
            title: videoData.title,
            embedUrl: embedUrl,
            status: 'ready',
            uploadedAt: new Date().toISOString(),
          }),
        });

        if (metadataResponse.ok) {
          console.log('Video metadata stored in Firestore');
        } else {
          console.warn('Failed to store video metadata, but upload was successful');
        }
      } catch (metadataError) {
        console.warn('Error storing video metadata:', metadataError);
        // Don't fail the upload if metadata storage fails
      }
    }

    // Return success response
    return res.status(200).json({
      success: true,
      videoId: videoData.guid,
      embedUrl: embedUrl,
      title: videoData.title,
      status: videoData.status,
      courseId: courseId,
      message: 'Video uploaded successfully to Bunny Stream'
    });

  } catch (error: any) {
    console.error('Error uploading video to Bunny Stream:', error);
    return res.status(500).json({
      error: 'Failed to upload video',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}