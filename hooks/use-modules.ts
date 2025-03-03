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

  const deleteContent = async (courseId: string, moduleId: string, contentId: string, type: string, contentUrl?: string) => {
    try {
      setLoading(true);

      if (type === 'video' && contentUrl) {
        const videoRef = ref(storage, contentUrl);
        await deleteObject(videoRef);
      }

      await deleteDoc(doc(db, 'courses', courseId, 'modules', moduleId, 'contents', contentId));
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