import { useState, useEffect } from 'react';
import { PlayCircle, AlertCircle, Loader2 } from 'lucide-react';

interface LessonPlayerProps {
  videoId: string;
  title?: string;
  className?: string;
  autoplay?: boolean;
  onPlay?: () => void;
  onPause?: () => void;
  onEnded?: () => void;
}

export function LessonPlayer({
  videoId,
  title = 'Video Lesson',
  className = '',
  autoplay = false,
  onPlay,
  onPause,
  onEnded,
}: LessonPlayerProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Get library ID from environment
  const libraryId = process.env.NEXT_PUBLIC_BUNNY_STREAM_LIBRARY_ID;

  useEffect(() => {
    // Validate required props and environment variables
    if (!videoId) {
      setHasError(true);
      setErrorMessage('No video ID provided');
      setIsLoading(false);
      return;
    }

    if (!libraryId) {
      setHasError(true);
      setErrorMessage('Bunny Stream library ID not configured');
      setIsLoading(false);
      return;
    }

    // Reset states when videoId changes
    setIsLoading(true);
    setHasError(false);
    setErrorMessage('');

    // Simulate loading time for iframe
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 2000);

    return () => clearTimeout(timer);
  }, [videoId, libraryId]);

  // Construct the Bunny Stream embed URL
  const embedUrl = libraryId && videoId 
    ? `https://iframe.mediadelivery.net/embed/${libraryId}/${videoId}?autoplay=${autoplay ? 'true' : 'false'}`
    : '';

  // Handle iframe load events
  const handleIframeLoad = () => {
    setIsLoading(false);
    setHasError(false);
  };

  const handleIframeError = () => {
    setIsLoading(false);
    setHasError(true);
    setErrorMessage('Failed to load video player');
  };

  // Error state
  if (hasError || !embedUrl) {
    return (
      <div className={`bg-slate-100 rounded-lg flex items-center justify-center min-h-[300px] ${className}`}>
        <div className="text-center p-8">
          <div className="w-16 h-16 bg-slate-200 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-8 h-8 text-slate-400" />
          </div>
          <h3 className="text-slate-600 font-semibold mb-2">Video Unavailable</h3>
          <p className="text-sm text-slate-500 mb-2">
            {errorMessage || 'This video cannot be played at this time'}
          </p>
          {videoId && (
            <p className="text-xs text-slate-400 mt-2">
              Video ID: {videoId}
            </p>
          )}
          <p className="text-xs text-slate-400 mt-1">
            Please check if the video is still processing or contact support
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative ${className}`}>
      {/* Loading overlay */}
      {isLoading && (
        <div className="absolute inset-0 bg-slate-100 rounded-lg flex items-center justify-center z-10">
          <div className="text-center">
            <Loader2 className="w-8 h-8 text-blue-500 animate-spin mx-auto mb-2" />
            <p className="text-sm text-slate-600">Loading video player...</p>
          </div>
        </div>
      )}

      {/* Bunny Stream iframe player */}
      <div className="aspect-video rounded-lg overflow-hidden bg-black">
        <iframe
          src={embedUrl}
          className="w-full h-full"
          frameBorder="0"
          scrolling="no"
          allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture"
          allowFullScreen
          title={title}
          onLoad={handleIframeLoad}
          onError={handleIframeError}
          loading="lazy"
        />
      </div>

      {/* Video title overlay (optional) */}
      {title && !isLoading && (
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-4 rounded-b-lg">
          <h4 className="text-white text-sm font-medium truncate">{title}</h4>
        </div>
      )}
    </div>
  );
}

// Alternative minimal player component for simple use cases
export function SimpleLessonPlayer({ videoId, className = '' }: { videoId: string; className?: string }) {
  const libraryId = process.env.NEXT_PUBLIC_BUNNY_STREAM_LIBRARY_ID || process.env.NEXT_PUBLIC_BUNNY_VIDEO_LIBRARY_ID;
  
  // Helper function to extract video ID
  const extractVideoId = (input: string): string => {
    if (!input) return '';
    const guidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (guidPattern.test(input)) return input;
    const iframeMatch = input.match(/iframe\.mediadelivery\.net\/embed\/\d+\/([^\?]+)/);
    if (iframeMatch) return iframeMatch[1];
    const playlistMatch = input.match(/\/([^/]+)\/playlist\.m3u8$/);
    if (playlistMatch) return playlistMatch[1];
    return input;
  };
  
  const cleanVideoId = extractVideoId(videoId);

  if (!cleanVideoId || !libraryId) {
    return (
      <div className={`bg-slate-100 rounded-lg flex items-center justify-center min-h-[200px] ${className}`}>
        <div className="text-center p-4">
          <PlayCircle className="w-8 h-8 text-slate-400 mx-auto mb-2" />
          <p className="text-sm text-slate-500">Video not available</p>
          <p className="text-xs text-slate-400 mt-1">
            {videoId ? `Video ID: ${cleanVideoId}` : 'No video ID provided'}
          </p>
        </div>
      </div>
    );
  }

  const embedUrl = `https://iframe.mediadelivery.net/embed/${libraryId}/${cleanVideoId}?autoplay=false`;

  return (
    <div className={`aspect-video rounded-lg overflow-hidden ${className}`}>
      <iframe
        src={embedUrl}
        className="w-full h-full"
        frameBorder="0"
        allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture"
        allowFullScreen
        loading="lazy"
      />
    </div>
  );
}

export default LessonPlayer;
