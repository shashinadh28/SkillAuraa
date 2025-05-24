import { useState } from 'react';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { storage } from '@/lib/firebase/config';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Upload, Video } from 'lucide-react';

interface VideoUploadProps {
  courseId: string;
  onUploadComplete: (url: string) => void;
  onUploadError: (error: string) => void;
}

export function VideoUpload({ courseId, onUploadComplete, onUploadError }: VideoUploadProps) {
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [isUploading, setIsUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file size (500MB limit)
    if (file.size > 1024 * 1024 * 500) {
      onUploadError('File size exceeds 500MB limit');
      return;
    }

    // Validate file type
    const allowedTypes = ['video/mp4', 'video/webm', 'video/ogg'];
    if (!allowedTypes.includes(file.type)) {
      onUploadError('Invalid file type. Only MP4, WebM, and OGG are allowed');
      return;
    }

    setSelectedFile(file);
  };

  const startUpload = async () => {
    if (!selectedFile) return;

    try {
      setIsUploading(true);
      const fileRef = ref(storage, `videos/${courseId}/${Date.now()}_${selectedFile.name}`);
      const uploadTask = uploadBytesResumable(fileRef, selectedFile);

      uploadTask.on(
        'state_changed',
        (snapshot) => {
          const progress = Math.round(
            (snapshot.bytesTransferred / snapshot.totalBytes) * 100
          );
          setUploadProgress(progress);
        },
        (error) => {
          console.error('Upload error:', error);
          onUploadError(error.message);
          setIsUploading(false);
        },
        async () => {
          const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
          onUploadComplete(downloadURL);
          setIsUploading(false);
          setUploadProgress(0);
          setSelectedFile(null);
        }
      );
    } catch (error: any) {
      console.error('Upload error:', error);
      onUploadError(error.message);
      setIsUploading(false);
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
              MP4, WebM, or OGG (Max. 500MB)
            </p>
          </div>
          
          <input
            type="file"
            accept="video/*"
            onChange={handleFileUpload}
            disabled={isUploading}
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

      {selectedFile && !isUploading && (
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
      
      {isUploading && (
        <div className="space-y-2">
          <Progress value={uploadProgress} className="w-full" />
          <p className="text-sm text-muted-foreground text-center">
            {uploadProgress}% uploaded
          </p>
        </div>
      )}
    </div>
  );
} 