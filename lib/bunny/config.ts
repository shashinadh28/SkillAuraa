// Bunny.net Stream API Configuration with fallbacks
const BUNNY_API_KEY = process.env.BUNNY_STREAM_ACCESS_KEY || process.env.BUNNY_API_KEY!;
const BUNNY_VIDEO_LIBRARY_ID = process.env.BUNNY_STREAM_LIBRARY_ID || process.env.BUNNY_VIDEO_LIBRARY_ID!;
const BUNNY_CDN_HOSTNAME = process.env.BUNNY_CDN_HOSTNAME || 'vz-686607d9-dcc.b-cdn.net';

export const bunnyConfig = {
  apiKey: BUNNY_API_KEY,
  videoLibraryId: BUNNY_VIDEO_LIBRARY_ID,
  cdnHostname: BUNNY_CDN_HOSTNAME,
  apiBaseUrl: 'https://video.bunnycdn.com',
};

// Types for Bunny.net video data
export interface BunnyVideoData {
  videoId: string;
  title: string;
  status: number;
  duration?: number;
  width?: number;
  height?: number;
  thumbnailUrl?: string;
  playlistUrl?: string;
}

// Helper function to create a video upload
export async function createVideoUpload(title: string) {
  try {
    const response = await fetch(`${bunnyConfig.apiBaseUrl}/library/${bunnyConfig.videoLibraryId}/videos`, {
      method: 'POST',
      headers: {
        'AccessKey': bunnyConfig.apiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        title: title,
      }),
    });

    if (!response.ok) {
      throw new Error(`Failed to create video: ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error creating Bunny video upload:', error);
    throw error;
  }
}

// Helper function to get video info
export async function getVideo(videoId: string) {
  try {
    const response = await fetch(`${bunnyConfig.apiBaseUrl}/library/${bunnyConfig.videoLibraryId}/videos/${videoId}`, {
      headers: {
        'AccessKey': bunnyConfig.apiKey,
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to get video: ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error retrieving Bunny video:', error);
    throw error;
  }
}

// Helper function to delete a video
export async function deleteVideo(videoId: string) {
  try {
    const response = await fetch(`${bunnyConfig.apiBaseUrl}/library/${bunnyConfig.videoLibraryId}/videos/${videoId}`, {
      method: 'DELETE',
      headers: {
        'AccessKey': bunnyConfig.apiKey,
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to delete video: ${response.statusText}`);
    }

    return true;
  } catch (error) {
    console.error('Error deleting Bunny video:', error);
    throw error;
  }
}

