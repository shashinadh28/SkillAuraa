import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { toast } from 'sonner';
import { Upload, Video, CheckCircle, X } from 'lucide-react';

interface UploadVideoFormProps {
  courseId: string;
  onUploadComplete: (videoData: {
    videoId: string;
    embedUrl: string;
    title: string;
  }) => void;
  onUploadError?: (error: string) => void;
}

interface UploadResponse {
  success: boolean;
  videoId: string;
  embedUrl: string;
  title: string;
  message: string;
}

export function UploadVideoForm({ courseId, onUploadComplete, onUploadError }: UploadVideoFormProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [title, setTitle] = useState<string>('');
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadComplete, setUploadComplete] = useState(false);
  const [uploadedVideoData, setUploadedVideoData] = useState<UploadResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Clear any previous errors
    setError(null);
    setUploadComplete(false);
    setUploadedVideoData(null);

    // Validate file size (5GB limit)
    if (file.size > 5 * 1024 * 1024 * 1024) {
      const errorMsg = 'File size exceeds 5GB limit';
      setError(errorMsg);
      onUploadError?.(errorMsg);
      return;
    }

    // Validate file type
    const allowedTypes = [
      'video/mp4', 'video/mov', 'video/avi', 'video/mkv', 
      'video/webm', 'video/wmv', 'video/flv', 'video/m4v',
      'video/quicktime', 'video/x-msvideo'
    ];
    
    if (!allowedTypes.includes(file.type)) {
      const errorMsg = 'Invalid file type. Please upload a valid video file (MP4, MOV, AVI, MKV, WebM, WMV, FLV, M4V)';
      setError(errorMsg);
      onUploadError?.(errorMsg);
      return;
    }

    setSelectedFile(file);
    // Auto-generate title from filename if not set
    if (!title) {
      const fileName = file.name.replace(/\.[^/.]+$/, ''); // Remove extension
      setTitle(fileName);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile || !title.trim()) {
      const errorMsg = 'Please select a video file and enter a title';
      setError(errorMsg);
      onUploadError?.(errorMsg);
      return;
    }

    setUploading(true);
    setUploadProgress(0);
    setError(null);

    try {
      console.log('Starting Bunny Stream upload for:', title);

      // Create FormData
      const formData = new FormData();
      formData.append('video', selectedFile);
      formData.append('title', title.trim());
      formData.append('courseId', courseId);

      // Upload with progress tracking
      const uploadPromise = new Promise<UploadResponse>((resolve, reject) => {
        const xhr = new XMLHttpRequest();

        // Track upload progress
        xhr.upload.addEventListener('progress', (e) => {
          if (e.lengthComputable) {
            const percentComplete = (e.loaded / e.total) * 90; // Reserve 10% for processing
            setUploadProgress(Math.round(percentComplete));
            console.log('Upload progress:', Math.round(percentComplete) + '%');
          }
        });

        xhr.addEventListener('load', () => {
          if (xhr.status === 200) {
            try {
              setUploadProgress(100);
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

        xhr.addEventListener('timeout', () => {
          reject(new Error('Upload timeout - please try again'));
        });

        // Set timeout to 10 minutes
        xhr.timeout = 10 * 60 * 1000;

        xhr.open('POST', '/api/bunny/upload');
        xhr.send(formData);
      });

      const result = await uploadPromise;
      
      console.log('Upload successful:', result);
      setUploadedVideoData(result);
      setUploadComplete(true);
      
      toast.success('Video uploaded successfully to Bunny Stream!');
      
      // Call parent callback
      onUploadComplete({
        videoId: result.videoId,
        embedUrl: result.embedUrl,
        title: result.title,
      });

    } catch (err: any) {
      console.error('Upload failed:', err);
      const errorMsg = err.message || 'Upload failed';
      setError(errorMsg);
      onUploadError?.(errorMsg);
      toast.error(`Upload failed: ${errorMsg}`);
    } finally {
      setUploading(false);
    }
  };

  const handleReset = () => {
    setSelectedFile(null);
    setTitle('');
    setUploadProgress(0);
    setUploadComplete(false);
    setUploadedVideoData(null);
    setError(null);
    setUploading(false);
    
    // Reset file input
    const fileInput = document.getElementById('video-upload') as HTMLInputElement;
    if (fileInput) {
      fileInput.value = '';
    }
  };

  return (
    <div className="space-y-6">
      {/* Upload Form */}
      {!uploadComplete && (
        <>
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 hover:border-blue-500 transition-colors">
            <div className="flex flex-col items-center justify-center space-y-4">
              <div className="p-3 bg-blue-50 rounded-full">
                <Video className="w-8 h-8 text-blue-500" />
              </div>
              <div className="text-center">
                <h3 className="text-lg font-semibold">Upload Video to Bunny Stream</h3>
                <p className="text-sm text-gray-500 mt-1">
                  MP4, MOV, AVI, MKV, WebM, WMV, FLV, M4V (Max. 5GB)
                </p>
              </div>
              
              <input
                type="file"
                accept="video/*"
                onChange={handleFileChange}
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

          {/* Title Input */}
          <div className="space-y-2">
            <label htmlFor="video-title" className="block text-sm font-medium">
              Video Title
            </label>
            <Input
              id="video-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter video title"
              disabled={uploading}
              className="w-full"
            />
          </div>

          {/* Selected File Info */}
          {selectedFile && (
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
              {!uploading && (
                <Button
                  onClick={handleUpload}
                  disabled={!title.trim()}
                  className="flex items-center space-x-2"
                >
                  <Upload className="w-4 h-4" />
                  <span>Upload to Bunny Stream</span>
                </Button>
              )}
            </div>
          )}

          {/* Upload Progress */}
          {uploading && (
            <div className="space-y-3 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="flex items-center justify-between">
                <h4 className="font-medium text-blue-900">Uploading to Bunny Stream...</h4>
                <span className="text-sm font-semibold text-blue-700">{uploadProgress}%</span>
              </div>
              <Progress value={uploadProgress} className="w-full h-2" />
              <div className="flex items-center justify-between text-sm text-blue-600">
                <span>Uploading "{title}"</span>
                <span>{uploadProgress === 100 ? 'Processing...' : 'Uploading...'}</span>
              </div>
            </div>
          )}
        </>
      )}

      {/* Success State with Preview */}
      {uploadComplete && uploadedVideoData && (
        <div className="space-y-4">
          <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <CheckCircle className="w-5 h-5 text-green-600" />
                <h4 className="font-medium text-green-900">Upload Successful!</h4>
              </div>
              <Button variant="outline" size="sm" onClick={handleReset}>
                <X className="w-4 h-4 mr-2" />
                Upload Another
              </Button>
            </div>
            <p className="text-sm text-green-600 mt-2">
              "{uploadedVideoData.title}" has been uploaded to Bunny Stream
            </p>
            <p className="text-xs text-green-500 mt-1">
              Video ID: {uploadedVideoData.videoId}
            </p>
          </div>

          {/* Video Preview */}
          <div className="border rounded-lg overflow-hidden">
            <div className="p-3 bg-gray-50 border-b">
              <h5 className="font-medium">Video Preview</h5>
              <p className="text-sm text-gray-500">
                Video is processing and will be available shortly
              </p>
            </div>
            <div className="aspect-video">
              <iframe
                src={uploadedVideoData.embedUrl}
                className="w-full h-full"
                frameBorder="0"
                allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture"
                allowFullScreen
                title={uploadedVideoData.title}
              />
            </div>
          </div>
        </div>
      )}

      {/* Error Display */}
      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
          <div className="flex items-center space-x-2">
            <X className="w-5 h-5 text-red-600" />
            <p className="text-sm text-red-600 font-medium">Upload Error</p>
          </div>
          <p className="text-sm text-red-600 mt-1">{error}</p>
        </div>
      )}
    </div>
  );
}
