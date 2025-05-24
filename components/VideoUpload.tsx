import { useState } from 'react';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { storage } from '@/lib/firebase/config';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';

interface VideoUploadProps {
  courseId: string;
  onUploadComplete: (url: string) => void;
  onUploadError: (error: string) => void;
}

export function VideoUpload({ courseId, onUploadComplete, onUploadError }: VideoUploadProps) {
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [isUploading, setIsUploading] = useState(false);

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

    try {
      setIsUploading(true);
      const fileRef = ref(storage, `videos/${courseId}/${Date.now()}_${file.name}`);
      const uploadTask = uploadBytesResumable(fileRef, file);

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
      <input
        type="file"
        accept="video/*"
        onChange={handleFileUpload}
        disabled={isUploading}
        className="hidden"
        id="video-upload"
      />
      <label htmlFor="video-upload">
        <Button
          type="button"
          disabled={isUploading}
          className="w-full"
          variant={isUploading ? "outline" : "default"}
        >
          {isUploading ? 'Uploading...' : 'Upload Video'}
        </Button>
      </label>
      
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