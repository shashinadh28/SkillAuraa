import type { NextApiRequest, NextApiResponse } from 'next';
import { bunnyConfig } from '@/lib/bunny/config';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET' && req.method !== 'DELETE') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { videoId } = req.query;

    if (!videoId || typeof videoId !== 'string') {
      return res.status(400).json({ error: 'Video ID is required' });
    }

    if (req.method === 'GET') {
      console.log('Fetching Bunny video details for:', videoId);

      const response = await fetch(`${bunnyConfig.apiBaseUrl}/library/${bunnyConfig.videoLibraryId}/videos/${videoId}`, {
        headers: {
          'AccessKey': bunnyConfig.apiKey,
        },
      });

      if (!response.ok) {
        if (response.status === 404) {
          return res.status(404).json({
            error: 'Video not found',
            details: 'This video has been deleted or does not exist',
            videoId: videoId
          });
        }
        
        const errorText = await response.text();
        console.error('Bunny API error:', response.status, errorText);
        return res.status(response.status).json({
          error: 'Failed to fetch video',
          details: errorText,
          videoId: videoId
        });
      }

      const videoData = await response.json();
      console.log('Video details:', videoData);

      // Get the correct CDN hostname from video data or use fallback
      let cdnHostname = bunnyConfig.cdnHostname;
      
      // Try to get the correct hostname from video data
      if (videoData.mp4Url) {
        try {
          const urlObj = new URL(videoData.mp4Url);
          cdnHostname = urlObj.hostname;
          console.log('Using CDN hostname from video data:', cdnHostname);
        } catch (e) {
          console.log('Could not extract CDN hostname from mp4Url, using config');
        }
      }
      
      // Generate multiple URL options for maximum compatibility
      const playlistUrl = `https://${cdnHostname}/${videoData.guid}/playlist.m3u8`;
      const mp4Url = videoData.mp4Url || `https://${cdnHostname}/${videoData.guid}/play_720p.mp4`;
      const iframeUrl = `https://iframe.mediadelivery.net/embed/${bunnyConfig.videoLibraryId}/${videoData.guid}?autoplay=false`;

      return res.status(200).json({ 
         videoId: videoData.guid, 
         title: videoData.title, 
         status: videoData.status, 
         duration: videoData.length, 
         width: videoData.width, 
         height: videoData.height, 
         thumbnailUrl: videoData.thumbnailUrl, 
         playlistUrl: playlistUrl,
         mp4Url: mp4Url,
         iframeUrl: iframeUrl,
         cdnHostname: cdnHostname,
         createdAt: videoData.dateUploaded, 
       });
    }

    if (req.method === 'DELETE') {
      console.log('Deleting Bunny video:', videoId);
      
      const response = await fetch(`${bunnyConfig.apiBaseUrl}/library/${bunnyConfig.videoLibraryId}/videos/${videoId}`, {
        method: 'DELETE',
        headers: {
          'AccessKey': bunnyConfig.apiKey,
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Failed to delete Bunny video:', errorText);
        return res.status(response.status).json({
          error: 'Failed to delete video',
          details: errorText,
          videoId: videoId
        });
      }
      
      console.log('Bunny video deleted successfully:', videoId);
      
      return res.status(200).json({
        message: 'Video deleted successfully',
        videoId: videoId,
      });
    }

  } catch (error: any) {
    console.error('Bunny video operation failed:', videoId, error.message);
    
    // Determine if this is a network/connection error or an actual missing video
    if (error.code === 'ENOTFOUND' || error.code === 'ECONNREFUSED' || error.code === 'ETIMEDOUT') {
      return res.status(503).json({
        error: 'Service unavailable',
        details: 'Unable to connect to Bunny.net service',
        videoId: videoId,
        isServiceError: true
      });
    }
    
    // For other errors, we'll return a generic error rather than assuming the video is deleted
    return res.status(500).json({
      error: 'Video operation failed',
      details: error.message || 'An unexpected error occurred',
      videoId: videoId
    });
  }
}
