import type { NextApiRequest, NextApiResponse } from 'next';
import { mux } from '@/lib/mux/config';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { type, data } = req.body;

    // Handle different webhook events
    switch (type) {
      case 'video.upload.asset_created':
        // Upload completed and asset was created
        console.log('Mux asset created:', data);
        break;
        
      case 'video.asset.ready':
        // Asset is ready for playback
        console.log('Mux asset ready:', data);
        
        // If you need to update the database with playback info
        // You can add logic here to find the content document and update it
        // with the asset ID and playback ID
        break;
        
      case 'video.asset.errored':
        // Asset processing failed
        console.error('Mux asset error:', data);
        break;
        
      default:
        console.log('Unhandled Mux webhook event:', type);
    }

    return res.status(200).json({ received: true });
  } catch (error) {
    console.error('Error handling Mux webhook:', error);
    return res.status(500).json({ 
      error: 'Webhook processing failed',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}

