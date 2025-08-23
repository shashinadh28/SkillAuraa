"use client";

import { useState, useEffect } from 'react';
import { PlayCircle, Loader2 } from 'lucide-react';

interface ReliableVideoPlayerProps {
  videoId: string;
  title?: string;
  className?: string;
}

export function ReliableVideoPlayer({
  videoId,
  title,
  className = ""
}: ReliableVideoPlayerProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string>('');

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
    const setupVideo = () => {
      if (!videoId) {
        setHasError(true);
        setErrorMessage('No video ID provided');
        setIsLoading(false);
        return;
      }

      const cleanVideoId = extractVideoId(videoId);
      
      if (!cleanVideoId) {
        setHasError(true);
        setErrorMessage('Invalid video ID format');
        setIsLoading(false);
        return;
      }

      const libraryId = process.env.NEXT_PUBLIC_BUNNY_STREAM_LIBRARY_ID;
      if (!libraryId) {
        setHasError(true);
        setErrorMessage('Bunny.net library not configured. Please set NEXT_PUBLIC_BUNNY_STREAM_LIBRARY_ID');
        setIsLoading(false);
        return;
      }

      console.log('Setting up reliable video player for:', cleanVideoId);
      
      // Use a timeout to simulate iframe loading
      const timer = setTimeout(() => {
        setIsLoading(false);
      }, 1500);

      return () => clearTimeout(timer);
    };

    setupVideo();
  }, [videoId]);

  const handleIframeLoad = () => {
    console.log('Iframe loaded successfully');
    setIsLoading(false);
    setHasError(false);
  };

  const handleIframeError = () => {
    console.error('Iframe failed to load');
    setIsLoading(false);
    setHasError(true);
    setErrorMessage('Failed to load video player');
  };

  if (hasError) {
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
            {!process.env.NEXT_PUBLIC_BUNNY_STREAM_LIBRARY_ID 
              ? 'Bunny.net library not configured' 
              : 'Video may still be processing'}
          </p>
        </div>
      </div>
    );
  }

  const libraryId = process.env.NEXT_PUBLIC_BUNNY_STREAM_LIBRARY_ID;
  const cleanVideoId = extractVideoId(videoId);
  const iframeUrl = `https://iframe.mediadelivery.net/embed/${libraryId}/${cleanVideoId}?autoplay=false&preload=true`;

  return (
    <div className={`relative ${className}`}>
      {/* Loading overlay */}
      {isLoading && (
        <div className="absolute inset-0 bg-slate-100 rounded-lg flex items-center justify-center z-10">
          <div className="text-center">
            <Loader2 className="w-8 h-8 text-blue-500 animate-spin mx-auto mb-2" />
            <p className="text-sm text-slate-600">Loading video player...</p>
            <p className="text-xs text-slate-400 mt-1">Setting up Bunny.net player</p>
          </div>
        </div>
      )}

      {/* Bunny.net iframe player - most reliable method */}
      <div className="aspect-video rounded-lg overflow-hidden bg-black">
        <iframe
          src={iframeUrl}
          className="w-full h-full"
          frameBorder="0"
          scrolling="no"
          allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture"
          allowFullScreen
          title={title || 'Video Player'}
          onLoad={handleIframeLoad}
          onError={handleIframeError}
          loading="eager"
        />
      </div>

      {/* Video title overlay */}
      {title && !isLoading && (
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-4 rounded-b-lg">
          <h4 className="text-white text-sm font-medium truncate">{title}</h4>
        </div>
      )}
    </div>
  );
}

export default ReliableVideoPlayer;
