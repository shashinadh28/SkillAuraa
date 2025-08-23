"use client";

import { useState, useEffect, useRef } from 'react';
import { PlayCircle, Loader2 } from 'lucide-react';

interface BunnyVideoPlayerProps {
  videoId: string;
  title?: string;
  className?: string;
  poster?: string;
  onPlay?: () => void;
  onPause?: () => void;
  onEnded?: () => void;
  onTimeUpdate?: (currentTime: number) => void;
  onDurationChange?: (duration: number) => void;
}

export function BunnyVideoPlayer({
  videoId,
  title,
  className = "",
  poster,
  onPlay,
  onPause,
  onEnded,
  onTimeUpdate,
  onDurationChange
}: BunnyVideoPlayerProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [videoUrl, setVideoUrl] = useState<string>('');
  const [usedFallback, setUsedFallback] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [useIframePlayer, setUseIframePlayer] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  
  // Helper function to extract video ID from various formats
  const extractVideoId = (input: string): string => {
    if (!input) return '';
    
    // If it's already a GUID format (8-4-4-4-12)
    const guidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (guidPattern.test(input)) {
      return input;
    }
    
    // If it's an iframe URL, extract the video ID
    const iframeMatch = input.match(/iframe\.mediadelivery\.net\/embed\/\d+\/([^\?]+)/);
    if (iframeMatch) {
      return iframeMatch[1];
    }
    
    // If it's a playlist URL, extract the video ID
    const playlistMatch = input.match(/\/([^/]+)\/playlist\.m3u8$/);
    if (playlistMatch) {
      return playlistMatch[1];
    }
    
    // Otherwise, assume it's already a video ID
    return input;
  };

  useEffect(() => {
    const checkVideoStatus = async () => {
      if (!videoId) {
        setHasError(true);
        setErrorMessage('No video ID provided');
        setIsLoading(false);
        return;
      }

      // Extract clean video ID from input
      const cleanVideoId = extractVideoId(videoId);
      
      if (!cleanVideoId) {
        setHasError(true);
        setErrorMessage('Invalid video ID format');
        setIsLoading(false);
        return;
      }

      // Check if Bunny.net is configured
      const libraryId = process.env.NEXT_PUBLIC_BUNNY_STREAM_LIBRARY_ID;
      if (!libraryId) {
        console.warn('Bunny.net not configured. Trying direct iframe player with demo library.');
        // Use a demo/test setup if not configured
        await tryIframePlayer(cleanVideoId, true);
        return;
      }

      try {
        console.log('Checking Bunny video status for:', cleanVideoId);
        const response = await fetch(`/api/bunny/video/${cleanVideoId}`);
        
        if (!response.ok) {
          console.log('Video not available from API:', response.status);
          // Try iframe player as primary fallback
          await tryIframePlayer(cleanVideoId);
          return;
        }
        
        const videoData = await response.json();
        console.log('Video data:', videoData);
        
        if (videoData.error) {
          console.log('Video error from API:', videoData.error);
          // Try iframe player as primary fallback
          await tryIframePlayer(cleanVideoId);
          return;
        }
        
        // For maximum reliability, use iframe player by default
        // Bunny.net iframe player handles all the complexities internally
        console.log('Using iframe player for maximum reliability');
        await tryIframePlayer(cleanVideoId);
        
      } catch (error) {
        console.log('Error checking video from API:', error);
        // Try iframe player as primary fallback
        await tryIframePlayer(cleanVideoId);
      }
    };

    const tryIframePlayer = async (cleanVideoId: string, isDemo = false) => {
      try {
        // Use Bunny.net iframe player as fallback
        const libraryId = process.env.NEXT_PUBLIC_BUNNY_STREAM_LIBRARY_ID;
        
        if (!libraryId && !isDemo) {
          await tryDirectCdnAccess(cleanVideoId);
          return;
        }
        
        if (isDemo) {
          // Show configuration error instead of iframe when not configured
          setHasError(true);
          setErrorMessage('Bunny.net not configured. Please set up your environment variables.');
          setIsLoading(false);
          return;
        }
        
        console.log('Using iframe player fallback for video:', cleanVideoId);
        setUseIframePlayer(true);
        setUsedFallback(true);
        setIsLoading(false);
        
      } catch (error) {
        console.log('Error with iframe player:', error);
        await tryDirectCdnAccess(cleanVideoId);
      }
    };

    const tryDirectCdnAccess = async (cleanVideoId: string) => {
      try {
        // Bunny.net video URL format: https://cdn-hostname/video-id/playlist.m3u8
        const cdnHostname = process.env.NEXT_PUBLIC_BUNNY_CDN_HOSTNAME || 'vz-686607d9-dcc.b-cdn.net';
        const playlistUrl = `https://${cdnHostname}/${cleanVideoId}/playlist.m3u8`;
        console.log('Trying direct CDN access:', playlistUrl);
        
        // Check if the playlist is accessible directly
        const headResponse = await fetch(playlistUrl, { method: 'HEAD' }).catch(() => ({ ok: false }));
        
        if (headResponse.ok) {
          console.log('Direct CDN access successful');
          setVideoUrl(playlistUrl);
          setUsedFallback(true);
          setIsLoading(false);
        } else {
          console.log('Direct CDN access failed');
          setHasError(true);
          setErrorMessage('Video is being processed or not available yet');
          setIsLoading(false);
        }
      } catch (error) {
        console.log('Error in direct CDN access:', error);
        setHasError(true);
        setErrorMessage('Failed to connect to video service');
        setIsLoading(false);
      }
    };

    checkVideoStatus();
  }, [videoId]);

  if (isLoading) {
    return (
      <div className={`bg-gray-100 rounded-lg flex items-center justify-center ${className}`}>
        <div className="text-center p-8">
          <Loader2 className="w-8 h-8 text-gray-400 animate-spin mx-auto mb-4" />
          <p className="text-gray-500">Loading video...</p>
          <p className="text-sm text-gray-400 mt-2">
            Please wait a moment
          </p>
        </div>
      </div>
    );
  }

  if (hasError && !useIframePlayer) {
    return (
      <div className={`bg-slate-100 rounded-lg flex items-center justify-center ${className}`}>
        <div className="text-center p-8">
          <div className="w-16 h-16 bg-slate-200 rounded-full flex items-center justify-center mx-auto mb-4">
            <PlayCircle className="w-8 h-8 text-slate-400" />
          </div>
          <p className="text-slate-600 font-semibold">Video Content Unavailable</p>
          <p className="text-sm text-slate-500 mt-2">
            {errorMessage || 'This video cannot be accessed at this time'}
          </p>
          <p className="text-xs text-slate-400 mt-1">
            {videoId ? `Video ID: ${extractVideoId(videoId)}` : 'No video selected yet'}
          </p>
          <p className="text-xs text-slate-400 mt-1">
            Try uploading a video first or check if video is still processing
          </p>
        </div>
      </div>
    );
  }
  
  // Use iframe player if fallback is needed
  if (useIframePlayer) {
    const libraryId = process.env.NEXT_PUBLIC_BUNNY_STREAM_LIBRARY_ID;
    const cleanVideoId = extractVideoId(videoId);
    const iframeUrl = `https://iframe.mediadelivery.net/embed/${libraryId}/${cleanVideoId}?autoplay=false`;
    
    return (
      <div className={`relative ${className}`}>
        {usedFallback && (
          <div className="absolute top-0 right-0 bg-amber-100 text-amber-800 text-xs px-2 py-1 rounded-bl-lg z-10">
            Iframe Mode
          </div>
        )}
        <div className="aspect-video rounded-lg overflow-hidden bg-black">
          <iframe
            src={iframeUrl}
            className="w-full h-full"
            frameBorder="0"
            scrolling="no"
            allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture"
            allowFullScreen
            title={title}
            loading="lazy"
          />
        </div>
      </div>
    );
  }

  return (
    <div className={`relative ${className}`}>
      {usedFallback && (
        <div className="absolute top-0 right-0 bg-amber-100 text-amber-800 text-xs px-2 py-1 rounded-bl-lg z-10">
          Direct Mode
        </div>
      )}
      <video
        ref={videoRef}
        src={videoUrl}
        poster={poster}
        controls
        className="w-full h-full rounded-lg"
        onPlay={onPlay}
        onPause={onPause}
        onEnded={onEnded}
        onTimeUpdate={(e) => {
          const target = e.target as HTMLVideoElement;
          onTimeUpdate?.(target.currentTime);
        }}
        onDurationChange={(e) => {
          const target = e.target as HTMLVideoElement;
          onDurationChange?.(target.duration);
        }}
        onLoadStart={() => setIsLoading(true)}
        onCanPlay={() => setIsLoading(false)}
        onError={(error) => {
          console.error('Video playback error:', error);
          // Try iframe player as final fallback
          const cleanVideoId = extractVideoId(videoId);
          if (cleanVideoId && !useIframePlayer) {
            console.log('Video element failed, trying iframe player');
            setUseIframePlayer(true);
            setUsedFallback(true);
          } else {
            setHasError(true);
          }
          setIsLoading(false);
        }}
      >
        Your browser does not support the video tag.
      </video>
    </div>
  );
}
