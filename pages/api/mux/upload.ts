import type { NextApiRequest, NextApiResponse } from 'next';
import Mux from '@mux/mux-node';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Check if environment variables are present
    if (!process.env.MUX_TOKEN_ID || !process.env.MUX_TOKEN_SECRET) {
      console.error('Missing Mux credentials. Please check your .env.local file.');
      return res.status(500).json({ 
        error: 'Server configuration error',
        details: 'Mux credentials not configured'
      });
    }

    // Initialize Mux with credentials
    const mux = new Mux({
      tokenId: process.env.MUX_TOKEN_ID,
      tokenSecret: process.env.MUX_TOKEN_SECRET,
    });

    const { corsOrigin } = req.body || {};
    const origin = process.env.NODE_ENV === 'development'
      ? '*'
      : (corsOrigin || process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000');
    
    console.log('Creating Mux upload with CORS origin:', origin);
    
    // Create a direct upload URL from Mux
    const upload = await mux.video.uploads.create({
      cors_origin: origin,
      new_asset_settings: {
        playback_policy: ['public'],
      },
    });
    
    console.log('Mux upload created successfully:', upload.id);
    
    return res.status(200).json({
      uploadUrl: upload.url,
      uploadId: upload.id,
    });
  } catch (error) {
    console.error('Error creating Mux upload URL:', error);
    
    // More detailed error logging
    if (error instanceof Error) {
      console.error('Error message:', error.message);
      console.error('Error stack:', error.stack);
    }
    
    return res.status(500).json({ 
      error: 'Failed to create upload URL',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}
