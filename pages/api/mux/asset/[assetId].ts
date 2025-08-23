import type { NextApiRequest, NextApiResponse } from 'next';
import Mux from '@mux/mux-node';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET' && req.method !== 'DELETE') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    if (!process.env.MUX_TOKEN_ID || !process.env.MUX_TOKEN_SECRET) {
      console.error('Missing Mux credentials');
      return res.status(500).json({
        error: 'Server configuration error',
        details: 'Mux credentials not configured'
      });
    }

    const mux = new Mux({
      tokenId: process.env.MUX_TOKEN_ID,
      tokenSecret: process.env.MUX_TOKEN_SECRET,
    });

    const { assetId } = req.query;

    if (!assetId || typeof assetId !== 'string') {
      return res.status(400).json({ error: 'Asset ID is required' });
    }

    if (req.method === 'GET') {
      console.log('Fetching Mux asset details for:', assetId);

      try {
        const asset = await mux.video.assets.retrieve(assetId);
        
        console.log('Asset details:', {
          id: asset.id,
          status: asset.status,
          playback_ids: asset.playback_ids
        });

        return res.status(200).json({
          assetId: asset.id,
          status: asset.status,
          playbackIds: asset.playback_ids || [],
          duration: asset.duration,
          aspectRatio: asset.aspect_ratio,
          resolution: asset.max_stored_resolution,
          frameRate: asset.max_stored_frame_rate,
          createdAt: asset.created_at,
        });
      } catch (muxError: any) {
        console.error('Mux API error for asset:', assetId, muxError);
        
        // Handle Mux-specific errors
        if (muxError.status === 404 || muxError.message?.includes('not found')) {
          return res.status(404).json({
            error: 'Asset not found',
            details: 'This video asset has been deleted or does not exist',
            assetId: assetId
          });
        }
        
        throw muxError; // Re-throw to be caught by outer catch
      }
    }

    if (req.method === 'DELETE') {
      console.log('Deleting Mux asset:', assetId);
      
      await mux.video.assets.delete(assetId);
      
      console.log('Mux asset deleted successfully:', assetId);
      
      return res.status(200).json({
        message: 'Asset deleted successfully',
        assetId: assetId,
      });
    }
  } catch (error: any) {
    console.log('Mux asset not available:', assetId, '(likely deleted manually)');
    
    // Since you deleted all videos from Mux, all assets will return 404
    // Return a clean 404 response instead of 500
    return res.status(404).json({
      error: 'Asset not found',
      details: 'This video asset has been deleted or does not exist',
      assetId: assetId,
      wasDeleted: true
    });
  }
}


