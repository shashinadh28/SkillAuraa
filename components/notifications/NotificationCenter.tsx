"use client";

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bell,
  X,
  Check,
  CheckCheck,
  Award,
  MessageSquare,
  Star,
  TrendingUp,
  AlertCircle,
  Info,
  Gift,
  Zap,
  Clock
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';

export interface Notification {
  id: string;
  type: 'success' | 'info' | 'warning' | 'achievement' | 'message' | 'course';
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
  actionUrl?: string;
  actionLabel?: string;
}

interface NotificationCenterProps {
  userId?: string;
}

export function NotificationCenter({ userId }: NotificationCenterProps) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [open, setOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('all');

  useEffect(() => {
    // TODO: Replace with WebSocket connection for real-time updates
    loadNotifications();

    // Simulate real-time notification
    const interval = setInterval(() => {
      // This would be replaced with actual WebSocket events
    }, 30000);

    return () => clearInterval(interval);
  }, [userId]);

  const loadNotifications = async () => {
    // TODO: Replace with actual API call
    const mockNotifications: Notification[] = [
      {
        id: '1',
        type: 'achievement',
        title: 'New Badge Unlocked! 🎉',
        message: 'You earned the "Fast Learner" badge for completing 5 courses in a month!',
        timestamp: new Date(Date.now() - 1000 * 60 * 5),
        read: false,
        actionUrl: '/dashboard/student/achievements',
        actionLabel: 'View Badge'
      },
      {
        id: '2',
        type: 'course',
        title: 'New Lesson Available',
        message: 'Module 4: Advanced React Patterns is now available in React Mastery course.',
        timestamp: new Date(Date.now() - 1000 * 60 * 30),
        read: false,
        actionUrl: '/courses/react-mastery',
        actionLabel: 'Start Lesson'
      },
      {
        id: '3',
        type: 'message',
        title: 'New Reply to Your Question',
        message: 'John Doe replied to your question in "Understanding Hooks"',
        timestamp: new Date(Date.now() - 1000 * 60 * 60),
        read: true,
        actionUrl: '/discussion/thread-123',
        actionLabel: 'View Reply'
      },
      {
        id: '4',
        type: 'success',
        title: 'Certificate Ready!',
        message: 'Your certificate for "JavaScript Fundamentals" is ready to download.',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2),
        read: true,
        actionUrl: '/certificates/js-fundamentals',
        actionLabel: 'Download'
      },
      {
        id: '5',
        type: 'info',
        title: 'New Course Recommendation',
        message: 'Based on your interests, we recommend "TypeScript Deep Dive"',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 5),
        read: true,
        actionUrl: '/courses/typescript-deep-dive',
        actionLabel: 'View Course'
      }
    ];
    setNotifications(mockNotifications);
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  const getNotificationIcon = (type: Notification['type']) => {
    const iconClass = "w-5 h-5";
    switch (type) {
      case 'success':
        return <CheckCheck className={`${iconClass} text-green-600`} />;
      case 'achievement':
        return <Award className={`${iconClass} text-yellow-600`} />;
      case 'message':
        return <MessageSquare className={`${iconClass} text-blue-600`} />;
      case 'course':
        return <TrendingUp className={`${iconClass} text-purple-600`} />;
      case 'warning':
        return <AlertCircle className={`${iconClass} text-orange-600`} />;
      default:
        return <Info className={`${iconClass} text-gray-600`} />;
    }
  };

  const getNotificationColor = (type: Notification['type']) => {
    switch (type) {
      case 'success':
        return 'from-green-50 to-emerald-50 border-green-200';
      case 'achievement':
        return 'from-yellow-50 to-amber-50 border-yellow-200';
      case 'message':
        return 'from-blue-50 to-cyan-50 border-blue-200';
      case 'course':
        return 'from-purple-50 to-pink-50 border-purple-200';
      case 'warning':
        return 'from-orange-50 to-red-50 border-orange-200';
      default:
        return 'from-gray-50 to-slate-50 border-gray-200';
    }
  };

  const markAsRead = (notificationId: string) => {
    setNotifications(notifications.map(n => 
      n.id === notificationId ? { ...n, read: true } : n
    ));
  };

  const markAllAsRead = () => {
    setNotifications(notifications.map(n => ({ ...n, read: true })));
  };

  const deleteNotification = (notificationId: string) => {
    setNotifications(notifications.filter(n => n.id !== notificationId));
  };

  const getTimeAgo = (date: Date) => {
    const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
    
    if (seconds < 60) return 'Just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    return `${Math.floor(seconds / 86400)}d ago`;
  };

  const filteredNotifications = activeTab === 'all' 
    ? notifications 
    : activeTab === 'unread'
    ? notifications.filter(n => !n.read)
    : notifications.filter(n => n.type === activeTab);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative h-10 w-10 rounded-full hover:bg-muted/50"
        >
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="absolute -top-1 -right-1"
            >
              <Badge className="h-5 min-w-[20px] px-1 flex items-center justify-center bg-red-500 text-white border-0 text-xs font-bold rounded-full">
                {unreadCount > 9 ? '9+' : unreadCount}
              </Badge>
            </motion.div>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent 
        className="w-[420px] p-0 border-border/50 shadow-2xl" 
        align="end"
        sideOffset={8}
      >
        {/* Header */}
        <div className="p-4 border-b border-border/50 bg-muted/30">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Bell className="w-5 h-5 text-primary" />
              <h3 className="font-bold text-lg text-foreground">Notifications</h3>
              {unreadCount > 0 && (
                <Badge variant="secondary" className="bg-primary/10 text-primary">
                  {unreadCount} new
                </Badge>
              )}
            </div>
            {unreadCount > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={markAllAsRead}
                className="text-xs h-8 text-primary hover:text-primary/80"
              >
                Mark all read
              </Button>
            )}
          </div>

          {/* Tabs */}
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-4 h-9">
              <TabsTrigger value="all" className="text-xs">All</TabsTrigger>
              <TabsTrigger value="unread" className="text-xs">Unread</TabsTrigger>
              <TabsTrigger value="achievement" className="text-xs">
                <Award className="w-3 h-3" />
              </TabsTrigger>
              <TabsTrigger value="message" className="text-xs">
                <MessageSquare className="w-3 h-3" />
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {/* Notifications List */}
        <ScrollArea className="h-[400px]">
          <div className="p-2">
            <AnimatePresence>
              {filteredNotifications.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="py-12 text-center"
                >
                  <Bell className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                  <p className="text-sm text-muted-foreground">
                    No notifications yet
                  </p>
                </motion.div>
              ) : (
                filteredNotifications.map((notification, index) => (
                  <motion.div
                    key={notification.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -100 }}
                    transition={{ duration: 0.2, delay: index * 0.05 }}
                    className="mb-2"
                  >
                    <Card 
                      className={`border overflow-hidden transition-all duration-300 hover:shadow-md cursor-pointer ${
                        notification.read 
                          ? 'bg-white border-border/30' 
                          : `bg-gradient-to-r ${getNotificationColor(notification.type)} border-2`
                      }`}
                      onClick={() => {
                        markAsRead(notification.id);
                        if (notification.actionUrl) {
                          window.location.href = notification.actionUrl;
                        }
                      }}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-start gap-3">
                          {/* Icon */}
                          <div className={`p-2 rounded-lg ${
                            notification.read ? 'bg-muted' : 'bg-white'
                          }`}>
                            {getNotificationIcon(notification.type)}
                          </div>

                          {/* Content */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2 mb-1">
                              <h4 className={`font-semibold text-sm leading-tight ${
                                notification.read ? 'text-foreground/70' : 'text-foreground'
                              }`}>
                                {notification.title}
                              </h4>
                              {!notification.read && (
                                <div className="w-2 h-2 rounded-full bg-primary flex-shrink-0 mt-1" />
                              )}
                            </div>
                            <p className={`text-xs leading-relaxed mb-2 ${
                              notification.read ? 'text-muted-foreground' : 'text-foreground/80'
                            }`}>
                              {notification.message}
                            </p>
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                <Clock className="w-3 h-3" />
                                <span>{getTimeAgo(notification.timestamp)}</span>
                              </div>
                              {notification.actionLabel && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-7 text-xs text-primary hover:text-primary/80"
                                >
                                  {notification.actionLabel}
                                </Button>
                              )}
                            </div>
                          </div>

                          {/* Delete Button */}
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 flex-shrink-0"
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteNotification(notification.id);
                            }}
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))
              )}
            </AnimatePresence>
          </div>
        </ScrollArea>

        {/* Footer */}
        {filteredNotifications.length > 0 && (
          <div className="p-3 border-t border-border/50 bg-muted/30">
            <Button
              variant="ghost"
              size="sm"
              className="w-full text-sm text-primary hover:text-primary/80"
              onClick={() => {
                window.location.href = '/notifications';
                setOpen(false);
              }}
            >
              View All Notifications
            </Button>
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}



