"use client";

import { useState, useCallback } from 'react';

interface MuxUploadResponse {
  uploadUrl: string;
  uploadId: string;
}

interface MuxUploadOptions {
  onProgress?: (progress: number) => void;
  onComplete?: (assetId: string, playbackId?: string) => void;
  onError?: (error: string) => void;
}

export function useMux() {
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  // Force component re-render by updating state
  const updateUploadState = useCallback((isUploading: boolean, progress?: number) => {
    console.log('Updating upload state:', { isUploading, progress });
    setUploading(isUploading);
    if (progress !== undefined) {
      setUploadProgress(progress);
    }
  }, []);

  const createUploadUrl = async (): Promise<MuxUploadResponse> => {
    try {
      const response = await fetch('/api/mux/upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          corsOrigin: window.location.origin,
        }),
      });

      if (!response.ok) {
        let message = 'Failed to create upload URL';
        try {
          const errJson = await response.json();
          if (errJson?.details) message += `: ${errJson.details}`;
          if (errJson?.error && !errJson.details) message += `: ${errJson.error}`;
        } catch (_) {}
        throw new Error(message);
      }

      const data = await response.json();
      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create upload URL';
      setError(errorMessage);
      throw new Error(errorMessage);
    }
  };

  const uploadVideo = async (file: File, options?: MuxUploadOptions): Promise<string> => {
    try {
      console.log('Setting uploading state to true');
      updateUploadState(true, 0);
      setError(null);

      // Step 1: Get upload URL from Mux
      console.log('Getting upload URL from Mux API...');
      const { uploadUrl, uploadId } = await createUploadUrl();

      // Step 2: Upload file directly to Mux
      console.log('Starting upload to Mux URL:', uploadUrl);
      
      const xhr = new XMLHttpRequest();
      
      return new Promise((resolve, reject) => {
        xhr.upload.addEventListener('progress', (event) => {
          if (event.lengthComputable) {
            const progress = Math.round((event.loaded / event.total) * 100);
            console.log('Upload progress:', progress + '%');
            updateUploadState(true, progress);
            options?.onProgress?.(progress);
          }
        });

        xhr.addEventListener('load', () => {
          console.log('Upload completed with status:', xhr.status);
          if (xhr.status === 201 || xhr.status === 200) {
            // Upload successful - Mux will process the video
            console.log('Upload successful, asset ID:', uploadId);
            setUploadProgress(100);
            
            // For Mux, the playback ID is the same as the asset ID initially
            // This will be updated when the asset is fully processed
            const playbackId = uploadId;
            
            options?.onComplete?.(uploadId, playbackId);
            resolve(uploadId);
          } else {
            const errorMessage = `Upload failed with status ${xhr.status}`;
            console.error('Upload failed:', errorMessage);
            setError(errorMessage);
            options?.onError?.(errorMessage);
            reject(new Error(errorMessage));
          }
        });

        xhr.addEventListener('error', (e) => {
          console.error('Upload error:', e);
          const errorMessage = 'Upload failed - network error';
          setError(errorMessage);
          options?.onError?.(errorMessage);
          reject(new Error(errorMessage));
        });

        xhr.addEventListener('loadstart', () => {
          console.log('Upload started');
          updateUploadState(true, 0);
        });

        xhr.open('PUT', uploadUrl);
        // Set proper headers for Mux upload
        xhr.setRequestHeader('Content-Type', file.type);
        xhr.send(file);
      });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Upload failed';
      setError(errorMessage);
      options?.onError?.(errorMessage);
      throw err;
    } finally {
      console.log('Upload finished, setting uploading to false');
      updateUploadState(false);
    }
  };

  const getAssetDetails = async (assetId: string) => {
    try {
      const response = await fetch(`/api/mux/asset/${assetId}`);
      if (!response.ok) {
        throw new Error('Failed to fetch asset details');
      }
      const data = await response.json();
      return data;
    } catch (err) {
      console.error('Error fetching asset details:', err);
      throw err;
    }
  };

  const getPlaybackUrl = (playbackId: string, token?: string) => {
    // For public videos (no token needed)
    if (!token) {
      return `https://stream.mux.com/${playbackId}.m3u8`;
    }
    
    // For signed/private videos
    return `https://stream.mux.com/${playbackId}.m3u8?token=${token}`;
  };

  return {
    uploading,
    uploadProgress,
    error,
    uploadVideo,
    createUploadUrl,
    getAssetDetails,
    getPlaybackUrl,
  };
}
