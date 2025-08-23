"use client";

import { useState } from 'react';
import {
  collection,
  query,
  where,
  getDocs,
  addDoc,
  updateDoc,
  doc,
  deleteDoc,
  orderBy,
  writeBatch
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { db, storage } from '@/lib/firebase/config';
import { Module, ModuleContent } from '@/types/course';

export function useModules() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getModules = async (courseId: string) => {
    try {
      const modulesRef = collection(db, 'courses', courseId, 'modules');
      const q = query(modulesRef, orderBy('order'));
      const querySnapshot = await getDocs(q);
      
      const modules = await Promise.all(querySnapshot.docs.map(async (doc) => {
        const module = { id: doc.id, ...doc.data() } as Module;
        const contentsRef = collection(db, 'courses', courseId, 'modules', module.id, 'contents');
        const contentsQuery = query(contentsRef, orderBy('order'));
        const contentsSnapshot = await getDocs(contentsQuery);
        module.contents = contentsSnapshot.docs.map(contentDoc => ({
          id: contentDoc.id,
          ...contentDoc.data()
        })) as ModuleContent[];
        return module;
      }));
      
      return modules;
    } catch (err) {
      console.error('Failed to fetch modules:', err);
      return []; // Return an empty array if there's an error
    }
  };


  const createModule = async (
    courseId: string,
    moduleData: Omit<Module, 'id' | 'courseId' | 'contents' | 'createdAt' | 'updatedAt'>
  ) => {
    try {
      setLoading(true);
      const modulesRef = collection(db, 'courses', courseId, 'modules');
      const moduleRef = await addDoc(modulesRef, {
        ...moduleData,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      return moduleRef.id;
    } catch (err) {
      console.error('Error creating module:', err);
      setError('Failed to create module');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const updateModule = async (
    courseId: string,
    moduleId: string,
    moduleData: Partial<Module>
  ) => {
    try {
      setLoading(true);
      await updateDoc(doc(db, 'courses', courseId, 'modules', moduleId), {
        ...moduleData,
        updatedAt: new Date(),
      });
    } catch (err) {
      setError('Failed to update module');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const deleteModule = async (courseId: string, moduleId: string) => {
    try {
      setLoading(true);

      // Delete all contents first
      const contentsRef = collection(db, 'courses', courseId, 'modules', moduleId, 'contents');
      const contentsQuery = query(contentsRef, where('moduleId', '==', moduleId));
      const contentsSnapshot = await getDocs(contentsQuery);

      const batch = writeBatch(db);

      for (const doc of contentsSnapshot.docs) {
        const content = doc.data() as ModuleContent;
        if (content.type === 'video') {
          const videoRef = ref(storage, content.content);
          await deleteObject(videoRef);
        }
        batch.delete(doc.ref);
      }

      // Delete the module
      batch.delete(doc(db, 'courses', courseId, 'modules', moduleId));

      await batch.commit();
    } catch (err) {
      setError('Failed to delete module');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const addContent = async (
    courseId: string,
    moduleId: string,
    content: Omit<ModuleContent, 'id' | 'createdAt' | 'updatedAt'>,
    assetId?: string,
    embedUrl?: string
  ) => {
    try {
      setLoading(true);
      let contentData = { ...content };

      // For Bunny.net videos, store the asset ID and embed URL
      if (content.type === 'video' && assetId) {
        console.log('Storing Bunny.net video data:', { assetId, embedUrl });
        contentData.content = embedUrl || assetId; // Store Bunny.net embed URL or asset ID
        contentData.assetId = assetId; // Store Bunny.net video GUID
        if (embedUrl) {
          contentData.embedUrl = embedUrl; // Store Bunny.net embed URL
        }
      }

      const contentsRef = collection(db, 'courses', courseId, 'modules', moduleId, 'contents');
      const contentsQuery = query(contentsRef, orderBy('order'));
      const contentsSnapshot = await getDocs(contentsQuery);
      const order = contentsSnapshot.docs.length;

      const contentRef = await addDoc(contentsRef, {
        ...contentData,
        moduleId,
        order,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      return contentRef.id;
    } catch (err) {
      setError('Failed to add content');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const updateContent = async (
    courseId: string,
    moduleId: string,
    contentId: string,
    content: Partial<ModuleContent>,
    videoFile?: File
  ) => {
    try {
      setLoading(true);
      let contentData = { ...content };

      if (content.type === 'video' && videoFile) {
        const videoRef = ref(storage, `courses/${courseId}/modules/${moduleId}/videos/${Date.now()}_${videoFile.name}`);
        await uploadBytes(videoRef, videoFile);
        contentData.content = await getDownloadURL(videoRef);
      }

      await updateDoc(doc(db, 'courses', courseId, 'modules', moduleId, 'contents', contentId), {
        ...contentData,
        updatedAt: new Date(),
      });
    } catch (err) {
      setError('Failed to update content');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const deleteContent = async (courseId: string, contentId: string, type: string, contentUrl?: string) => {
    try {
      setLoading(true);

      // For Bunny.net videos, we should delete from Bunny.net, not Firebase Storage
      if (type === 'video' && contentUrl) {
        try {
          // Try to delete from Bunny.net if it's a video ID
          if (contentUrl.length > 10 && !contentUrl.startsWith('http')) {
            // This looks like a Bunny video ID, attempt to delete from Bunny.net
            const response = await fetch(`/api/bunny/video/${contentUrl}`, {
              method: 'DELETE',
            });
            if (!response.ok) {
              console.warn('Failed to delete Bunny video:', contentUrl);
            }
          } else {
            // This might be a Firebase Storage URL, try to delete from there
            const videoRef = ref(storage, contentUrl);
            await deleteObject(videoRef);
          }
        } catch (deleteError) {
          console.warn('Failed to delete video content:', deleteError);
          // Continue with content deletion even if video deletion fails
        }
      }

      // Find the content document across all modules
      const modulesRef = collection(db, 'courses', courseId, 'modules');
      const modulesSnapshot = await getDocs(modulesRef);
      
      for (const moduleDoc of modulesSnapshot.docs) {
        const contentsRef = collection(db, 'courses', courseId, 'modules', moduleDoc.id, 'contents');
        const contentDoc = doc(contentsRef, contentId);
        try {
          await deleteDoc(contentDoc);
          break; // Content found and deleted, exit loop
        } catch (err) {
          // Content not in this module, continue searching
          continue;
        }
      }
    } catch (err) {
      setError('Failed to delete content');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const reorderContents = async (courseId: string, moduleId: string, contentIds: string[]) => {
    try {
      setLoading(true);
      const batch = writeBatch(db);

      contentIds.forEach((id, index) => {
        const contentRef = doc(db, 'courses', courseId, 'modules', moduleId, 'contents', id);
        batch.update(contentRef, { order: index });
      });

      await batch.commit();
    } catch (err) {
      setError('Failed to reorder contents');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    error,
    getModules,
    createModule,
    updateModule,
    deleteModule,
    addContent,
    updateContent,
    deleteContent,
    reorderContents,
  };
}