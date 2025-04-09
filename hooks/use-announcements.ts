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
  getDoc,
  deleteDoc
} from 'firebase/firestore';
import { db } from '@/lib/firebase/config';

export type AnnouncementPriority = 'low' | 'medium' | 'high';
export type AnnouncementStatus = 'active' | 'scheduled' | 'expired';
export type AnnouncementAudience = 'all' | 'students' | 'tutors' | 'admins';

export interface Announcement {
  id: string;
  title: string;
  message: string;
  audience: AnnouncementAudience;
  priority: AnnouncementPriority;
  createdAt: Date;
  expiresAt?: Date | null;
  createdBy: string;
  createdById: string;
  status: AnnouncementStatus;
}

export function useAnnouncements() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getAllAnnouncements = async () => {
    try {
      setLoading(true);
      const announcementsRef = collection(db, 'announcements');
      
      // Just get all announcements without orderBy
      const q = query(announcementsRef);

      const querySnapshot = await getDocs(q);
      const announcements = querySnapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          ...data,
          createdAt: data.createdAt?.toDate() || new Date(),
          expiresAt: data.expiresAt?.toDate() || null
        } as Announcement;
      });
      
      // Sort in memory instead
      return announcements.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    } catch (err) {
      setError('Failed to fetch announcements');
      console.error('Error fetching announcements:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const getAnnouncementsForUser = async (userRole: string) => {
    try {
      setLoading(true);
      const announcementsRef = collection(db, 'announcements');
      
      // Instead of using where and orderBy together, which requires a composite index,
      // we'll fetch all active announcements and sort them in memory
      const q = query(
        announcementsRef,
        where('status', '==', 'active')
      );

      const querySnapshot = await getDocs(q);
      const now = new Date();
      
      return querySnapshot.docs
        .map(doc => {
          const data = doc.data();
          return {
            id: doc.id,
            ...data,
            createdAt: data.createdAt?.toDate() || new Date(),
            expiresAt: data.expiresAt?.toDate() || null
          } as Announcement;
        })
        // Filter by expiration date
        .filter(announcement => {
          if (announcement.expiresAt && announcement.expiresAt < now) {
            return false;
          }
          
          // Filter by audience
          return (
            announcement.audience === 'all' || 
            announcement.audience === userRole || 
            (userRole === 'admin' && announcement.audience === 'admins')
          );
        })
        // Sort by createdAt in memory
        .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    } catch (err) {
      setError('Failed to fetch announcements');
      console.error('Error fetching announcements for user:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const createAnnouncement = async (announcement: Omit<Announcement, 'id' | 'createdAt'>) => {
    try {
      setLoading(true);
      const docRef = await addDoc(collection(db, 'announcements'), {
        ...announcement,
        createdAt: new Date()
      });
      
      return {
        id: docRef.id,
        ...announcement,
        createdAt: new Date()
      } as Announcement;
    } catch (err) {
      setError('Failed to create announcement');
      console.error('Error creating announcement:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const updateAnnouncement = async (id: string, updates: Partial<Announcement>) => {
    try {
      setLoading(true);
      const announcementRef = doc(db, 'announcements', id);
      await updateDoc(announcementRef, {
        ...updates
      });
    } catch (err) {
      setError('Failed to update announcement');
      console.error('Error updating announcement:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const deleteAnnouncement = async (id: string) => {
    try {
      setLoading(true);
      await deleteDoc(doc(db, 'announcements', id));
    } catch (err) {
      setError('Failed to delete announcement');
      console.error('Error deleting announcement:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    error,
    getAllAnnouncements,
    getAnnouncementsForUser,
    createAnnouncement,
    updateAnnouncement,
    deleteAnnouncement
  };
} 