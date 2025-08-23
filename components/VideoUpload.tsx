import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Upload, Video, CheckCircle } from 'lucide-react';

interface VideoUploadProps {
  courseId: string;
  onUploadComplete: (videoId: string, playlistUrl?: string) => void;
  onUploadError: (error: string) => void;
}

export function VideoUpload({ courseId, onUploadComplete, onUploadError }: VideoUploadProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadComplete, setUploadComplete] = useState(false);
  const [uploadedFileName, setUploadedFileName] = useState<string>('');
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  // Debug logging
  useEffect(() => {
    console.log('VideoUpload state:', { uploading, uploadProgress, hasFile: !!selectedFile, uploadComplete });
  }, [uploading, uploadProgress, selectedFile, uploadComplete]);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Clear any previous errors
    setError(null);

    // Validate file size (5GB limit for Bunny.net)
    if (file.size > 1024 * 1024 * 1024 * 5) {
      const errorMsg = 'File size exceeds 5GB limit';
      setError(errorMsg);
      onUploadError(errorMsg);
      return;
    }

    // Validate file type - Bunny.net supports many video formats
    const allowedTypes = [
      'video/mp4', 'video/mov', 'video/avi', 'video/mkv', 
      'video/webm', 'video/wmv', 'video/flv', 'video/m4v'
    ];
    if (!allowedTypes.includes(file.type)) {
      const errorMsg = 'Invalid file type. Please upload a valid video file';
      setError(errorMsg);
      onUploadError(errorMsg);
      return;
    }

    setSelectedFile(file);
    setUploadComplete(false); // Reset completion state when new file is selected
    setError(null); // Clear any previous errors
  };

  const startUpload = async () => {
    if (!selectedFile) return;

    console.log('Starting Bunny upload for file:', selectedFile.name);
    setUploadedFileName(selectedFile.name);
    setUploading(true);
    setUploadProgress(0);
    setUploadComplete(false);
    
    try {
      console.log('Starting Bunny Stream upload for file:', selectedFile.name);
      
      // Create FormData with video file and metadata
      const formData = new FormData();
      formData.append('video', selectedFile);  // Note: 'video' not 'file'
      formData.append('title', selectedFile.name);
      formData.append('courseId', courseId);

      // Upload directly to the new Bunny Stream API with progress tracking
      const uploadPromise = new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();

        // Track upload progress
        xhr.upload.addEventListener('progress', (e) => {
          if (e.lengthComputable) {
            const percentComplete = (e.loaded / e.total) * 100;
            setUploadProgress(Math.round(percentComplete));
            console.log('Upload progress:', Math.round(percentComplete) + '%');
          }
        });

        xhr.addEventListener('load', () => {
          if (xhr.status === 200) {
            try {
              const result = JSON.parse(xhr.responseText);
              resolve(result);
            } catch (error) {
              reject(new Error('Invalid response from server'));
            }
          } else {
            try {
              const errorResponse = JSON.parse(xhr.responseText);
              reject(new Error(errorResponse.error || `Upload failed with status: ${xhr.status}`));
            } catch {
              reject(new Error(`Upload failed with status: ${xhr.status}`));
            }
          }
        });

        xhr.addEventListener('error', () => {
          reject(new Error('Network error during upload'));
        });

        xhr.open('POST', '/api/bunny/upload');
        xhr.send(formData);
      });

      const uploadResult = await uploadPromise;
      console.log('Video uploaded successfully:', uploadResult.videoId);
      setUploadProgress(100);
      setUploadComplete(true);
      setUploading(false);
      
      // Get embed URL from upload response
      const playlistUrl = uploadResult.embedUrl;
      
      // Call the parent component's callback with the video ID and playlist URL
      onUploadComplete(uploadResult.videoId, playlistUrl);
      
      // Clear selected file after a delay to show success message
      setTimeout(() => {
        setSelectedFile(null);
        setUploadComplete(false);
        setUploadedFileName('');
      }, 3000);
      
    } catch (err: any) {
      console.error('Bunny upload failed:', err);
      const errorMsg = err.message || 'Upload failed';
      setError(errorMsg);
      setUploading(false);
      setUploadProgress(0);
      setUploadComplete(false);
      onUploadError(errorMsg);
    }
  };

  return (
    <div className="space-y-4">
      <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 hover:border-blue-500 transition-colors">
        <div className="flex flex-col items-center justify-center space-y-4">
          <div className="p-3 bg-blue-50 rounded-full">
            <Video className="w-8 h-8 text-blue-500" />
          </div>
          <div className="text-center">
            <h3 className="text-lg font-semibold">Upload Video</h3>
            <p className="text-sm text-gray-500 mt-1">
              MP4, MOV, AVI, MKV, WebM, WMV, FLV, M4V (Max. 2GB)
            </p>
          </div>
          
          <input
            type="file"
            accept="video/*"
            onChange={handleFileUpload}
            disabled={uploading}
            className="block w-full text-sm text-gray-500
              file:mr-4 file:py-2 file:px-4
              file:rounded-full file:border-0
              file:text-sm file:font-semibold
              file:bg-blue-50 file:text-blue-700
              hover:file:bg-blue-100
              cursor-pointer disabled:opacity-50"
            id="video-upload"
          />
        </div>
      </div>

      {selectedFile && !uploading && (
        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
          <div className="flex items-center space-x-3">
            <Video className="w-5 h-5 text-blue-500" />
            <div>
              <p className="text-sm font-medium">{selectedFile.name}</p>
              <p className="text-xs text-gray-500">
                {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
              </p>
            </div>
          </div>
          <Button
            onClick={startUpload}
            className="flex items-center space-x-2"
          >
            <Upload className="w-4 h-4" />
            <span>Start Upload</span>
          </Button>
        </div>
      )}
      
      {uploading && !uploadComplete && (
        <div className="space-y-3 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex items-center justify-between">
            <h4 className="font-medium text-blue-900">Uploading to Bunny.net...</h4>
            <span className="text-sm font-semibold text-blue-700">{uploadProgress}%</span>
          </div>
          <Progress value={uploadProgress} className="w-full h-2" />
          <div className="flex items-center justify-between text-sm text-blue-600">
            <span>Uploading {selectedFile?.name}</span>
            <span>{uploadProgress === 100 ? 'Processing...' : 'Uploading...'}</span>
          </div>
        </div>
      )}

      {uploadComplete && (
        <div className="space-y-3 p-4 bg-green-50 border border-green-200 rounded-lg">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <CheckCircle className="w-5 h-5 text-green-600" />
              <h4 className="font-medium text-green-900">Upload Successful!</h4>
            </div>
            <span className="text-sm font-semibold text-green-700">100%</span>
          </div>
          <Progress value={100} className="w-full h-2 bg-green-100" />
          <div className="flex items-center justify-between text-sm text-green-600">
            <span>"{uploadedFileName}" uploaded to Bunny.net</span>
            <span>✅ Complete</span>
          </div>
          <p className="text-xs text-green-500 text-center">
            Your video is now processing and will be available shortly.
          </p>
        </div>
      )}

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-sm text-red-600">{error}</p>
        </div>
      )}
    </div>
  );
} 