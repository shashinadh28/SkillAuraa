"use client";

import { useState } from 'react';
import {
  collection,
  query,
  where,
  orderBy,
  getDocs,
  addDoc,
  updateDoc,
  doc,
  Timestamp,
  onSnapshot,
  deleteDoc
} from 'firebase/firestore';
import { db } from '@/lib/firebase/config';

export type NotificationType = 'course_approved' | 'course_rejected' | 'course_feedback' | 'general';

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: NotificationType;
  read: boolean;
  createdAt: Date;
  relatedId?: string; // Optional ID of related entity (e.g., course ID)
}

export function useNotifications() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getUserNotifications = async (userId: string) => {
    try {
      setLoading(true);
      const notificationsRef = collection(db, 'notifications');
      const q = query(
        notificationsRef,
        where('userId', '==', userId),
        orderBy('createdAt', 'desc')
      );

      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          ...data,
          createdAt: data.createdAt instanceof Timestamp 
            ? data.createdAt.toDate() 
            : new Date(data.createdAt)
        } as Notification;
      });
    } catch (err) {
      setError('Failed to fetch notifications');
      console.error('Error fetching notifications:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const markNotificationAsRead = async (notificationId: string) => {
    try {
      setLoading(true);
      const notificationRef = doc(db, 'notifications', notificationId);
      await updateDoc(notificationRef, {
        read: true
      });
    } catch (err) {
      setError('Failed to mark notification as read');
      console.error('Error marking notification as read:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const addNotification = async (notification: Omit<Notification, 'id' | 'createdAt'>) => {
    try {
      setLoading(true);
      await addDoc(collection(db, 'notifications'), {
        ...notification,
        createdAt: new Date()
      });
    } catch (err) {
      setError('Failed to add notification');
      console.error('Error adding notification:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const deleteNotification = async (notificationId: string) => {
    try {
      setLoading(true);
      await deleteDoc(doc(db, 'notifications', notificationId));
    } catch (err) {
      setError('Failed to delete notification');
      console.error('Error deleting notification:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const addCourseApprovalNotification = async (userId: string, courseId: string, courseName: string, approved: boolean, rejectionReason?: string) => {
    try {
      const title = approved 
        ? 'Course Approved!' 
        : 'Course Needs Revision';
        
      const message = approved
        ? `Your course "${courseName}" has been approved and is now published.`
        : `Your course "${courseName}" was not approved. Reason: ${rejectionReason || 'No specific reason provided.'}`;
      
      const type: NotificationType = approved ? 'course_approved' : 'course_rejected';
      
      await addNotification({
        userId,
        title,
        message,
        type,
        read: false,
        relatedId: courseId
      });
    } catch (err) {
      console.error('Error sending course approval notification:', err);
      throw err;
    }
  };

  return {
    loading,
    error,
    getUserNotifications,
    markNotificationAsRead,
    addNotification,
    deleteNotification,
    addCourseApprovalNotification
  };
} 