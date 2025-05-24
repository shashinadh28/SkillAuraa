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
import { Notification } from '@/types/notification';

export function useNotifications() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createNotification = async (notification: Omit<Notification, 'id' | 'createdAt' | 'read'>) => {
    try {
      setLoading(true);
      const notificationsRef = collection(db, 'notifications');
      const docRef = await addDoc(notificationsRef, {
        ...notification,
        read: false,
        createdAt: Timestamp.now(),
      });
      return docRef.id;
    } catch (err) {
      setError('Failed to create notification');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const getNotifications = async (userId: string) => {
    try {
      setLoading(true);
      const notificationsRef = collection(db, 'notifications');
      const q = query(
        notificationsRef,
        where('userId', '==', userId),
        orderBy('createdAt', 'desc')
      );

      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({
          id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
      })) as Notification[];
    } catch (err) {
      setError('Failed to fetch notifications');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (notificationId: string) => {
    try {
      setLoading(true);
      await updateDoc(doc(db, 'notifications', notificationId), {
        read: true,
      });
    } catch (err) {
      setError('Failed to mark notification as read');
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
      
      const type = approved ? 'course_approved' as const : 'course_rejected' as const;
      
      await createNotification({
        userId,
        type,
        title,
        message,
        courseId,
        courseName
      });
    } catch (err) {
      console.error('Error sending course approval notification:', err);
      throw err;
    }
  };

  return {
    loading,
    error,
    createNotification,
    getNotifications,
    markAsRead,
    addCourseApprovalNotification
  };
} 