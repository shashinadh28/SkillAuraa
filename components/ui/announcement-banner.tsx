"use client";

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { X, Bell, AlertTriangle, Info } from 'lucide-react';
import { 
  Announcement, 
  AnnouncementPriority 
} from '@/hooks/use-announcements';

export function AnnouncementBanner({ 
  announcement, 
  onDismiss 
}: { 
  announcement: Announcement, 
  onDismiss: () => void 
}) {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    setIsVisible(true);
  }, [announcement]);

  const handleDismiss = () => {
    setIsVisible(false);
    setTimeout(() => {
      onDismiss();
    }, 300); // Wait for animation to complete
  };

  if (!isVisible) return null;

  const getBgColor = (priority: AnnouncementPriority) => {
    switch (priority) {
      case 'high':
        return 'bg-red-50 text-red-900 border-red-200';
      case 'medium':
        return 'bg-amber-50 text-amber-900 border-amber-200';
      case 'low':
        return 'bg-blue-50 text-blue-900 border-blue-200';
      default:
        return 'bg-blue-50 text-blue-900 border-blue-200';
    }
  };

  const getIcon = (priority: AnnouncementPriority) => {
    switch (priority) {
      case 'high':
        return <AlertTriangle className="h-5 w-5 text-red-500" />;
      case 'medium':
        return <Bell className="h-5 w-5 text-amber-500" />;
      case 'low':
        return <Info className="h-5 w-5 text-blue-500" />;
      default:
        return <Info className="h-5 w-5 text-blue-500" />;
    }
  };

  return (
    <div 
      className={`relative px-4 py-3 mb-4 rounded-md border ${getBgColor(announcement.priority)} transition-opacity duration-300 ${isVisible ? 'opacity-100' : 'opacity-0'}`}
    >
      <div className="flex items-start">
        <div className="flex-shrink-0 mr-3">
          {getIcon(announcement.priority)}
        </div>
        <div className="flex-1">
          <p className="font-semibold">{announcement.title}</p>
          <p className="text-sm mt-1">{announcement.message}</p>
        </div>
        <Button 
          variant="ghost" 
          size="icon" 
          className="flex-shrink-0 -mt-1 -mr-2" 
          onClick={handleDismiss}
        >
          <X className="h-4 w-4" />
          <span className="sr-only">Dismiss</span>
        </Button>
      </div>
    </div>
  );
} 