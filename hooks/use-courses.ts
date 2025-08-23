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
  getDoc,
  writeBatch,
  limit
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { db, storage } from '@/lib/firebase/config';
import { Course, CourseProgress } from '@/types/course';

export function useCourses() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getAllCourses = async () => {
    try {
      setLoading(true);
      const coursesRef = collection(db, 'courses');
      const q = query(
        coursesRef,
        where('status', 'in', ['published', 'approved']),
      );

      const querySnapshot = await getDocs(q);
      const courses = querySnapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          ...data,
          createdAt: data.createdAt?.toDate() || new Date(),
          updatedAt: data.updatedAt?.toDate() || new Date(),
          enrolledStudents: data.enrolledStudents || 0,
          rating: data.rating || 0,
          price: data.price || 0
        } as Course;
      });
      
      return courses;
    } catch (err) {
      setError('Failed to fetch courses');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const getEnrolledCourses = async (userId: string) => {
    try {
      console.log('Fetching enrolled courses for user:', userId);
      setLoading(true);
      const enrollmentsRef = collection(db, 'enrollments');
      const q = query(
        enrollmentsRef,
        where('userId', '==', userId),
      );

      console.log('Querying enrollments...');
      const querySnapshot = await getDocs(q);
      console.log('Found enrollments:', querySnapshot.size);
      
      const courseIds = querySnapshot.docs.map(doc => {
        const data = doc.data();
        console.log('Enrollment data:', data);
        return data.courseId;
      });
      
      console.log('Course IDs from enrollments:', courseIds);

      const courses: Course[] = [];
      for (const courseId of courseIds) {
        console.log('Fetching course:', courseId);
        const courseDoc = await getDoc(doc(db, 'courses', courseId));
        if (courseDoc.exists()) {
          const courseData = { id: courseDoc.id, ...courseDoc.data() } as Course;
          console.log('Found course:', courseData.title);
          courses.push(courseData);
        } else {
          console.log('Course not found:', courseId);
        }
      }

      console.log('Returning enrolled courses:', courses.length);
      return courses;
    } catch (err) {
      console.error('Error fetching enrolled courses:', err);
      setError('Failed to fetch enrolled courses');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const enrollInCourse = async (userId: string, courseId: string) => {
    try {
      console.log('🚀 ENROLLMENT FIX: Starting enrollment process');
      
      // SOLUTION: Use simple API route without session dependency
      const response = await fetch('/api/courses/enroll-simple', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId,
          courseId,
        }),
      });
      
      const result = await response.json();
      
      if (!response.ok) {
        throw new Error(result.error || 'Failed to enroll in course');
      }
      
      console.log('✅ Enrollment successful via API:', result);
      return result;
    } catch (err) {
      console.error('Enrollment error:', err);
      setError('Failed to enroll in course');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const getCourseProgress = async (userId: string, courseId: string) => {
    try {
      setLoading(true);
      const progressRef = collection(db, 'courseProgress');
      const q = query(
        progressRef,
        where('userId', '==', userId),
        where('courseId', '==', courseId),
        limit(1)
      );

      const querySnapshot = await getDocs(q);
      if (querySnapshot.empty) {
        return null;
      }

      return {
        id: querySnapshot.docs[0].id,
        ...querySnapshot.docs[0].data()
      } as CourseProgress;
    } catch (err) {
      setError('Failed to fetch course progress');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const updateCourseProgress = async (
    userId: string,
    courseId: string,
    updates: Partial<CourseProgress>
  ) => {
    try {
      setLoading(true);
      const progressRef = collection(db, 'courseProgress');
      const q = query(
        progressRef,
        where('userId', '==', userId),
        where('courseId', '==', courseId),
        limit(1)
      );

      const querySnapshot = await getDocs(q);
      if (!querySnapshot.empty) {
        await updateDoc(querySnapshot.docs[0].ref, {
          ...updates,
          lastAccessedAt: new Date(),
        });
      }
    } catch (err) {
      setError('Failed to update course progress');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const generateCertificate = async (userId: string, courseId: string) => {
    try {
      setLoading(true);

      // Check if course is completed
      const progress = await getCourseProgress(userId, courseId);
      if (!progress || progress.overallProgress < 100) {
        throw new Error('Course must be completed to generate certificate');
      }

      // Generate certificate (implement certificate generation logic)
      const certificateUrl = `https://example.com/certificates/${courseId}/${userId}`;

      // Update progress with certificate
      await updateCourseProgress(userId, courseId, {
        certificateIssued: true,
        certificateUrl,
      });

      return certificateUrl;
    } catch (err) {
      setError('Failed to generate certificate');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const getTutorCourses = async (tutorId: string) => {
    try {
      setLoading(true);
      const coursesRef = collection(db, 'courses');
      const q = query(
        coursesRef,
        where('tutorId', '==', tutorId),
        where('status', 'in', ['pending', 'approved', 'published', 'draft', 'archived'])
      );
      const querySnapshot = await getDocs(q);

      const courses: Course[] = [];

      querySnapshot.forEach((doc) => {
        const data = doc.data();
        courses.push({
          id: doc.id,
          ...data,
          createdAt: data.createdAt?.toDate() || new Date(),
          updatedAt: data.updatedAt?.toDate() || new Date(),
          enrolledStudents: data.enrolledStudents || 0,
          rating: data.rating || 0,
          price: data.price || 0,
          modules: data.modules || []
        } as Course);
      });

      return courses;
    } catch (err) {
      setError('Failed to fetch courses');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const getCourse = async (courseId: string) => {
    try {
      setLoading(true);
      const courseRef = doc(db, 'courses', courseId);
      const courseDoc = await getDoc(courseRef);
      
      if (courseDoc.exists()) {
        const data = courseDoc.data();
        return { 
          id: courseDoc.id, 
          ...data,
          createdAt: data.createdAt?.toDate() || new Date(),
          updatedAt: data.updatedAt?.toDate() || new Date(),
          enrolledStudents: data.enrolledStudents || 0,
          rating: data.rating || 0,
          price: data.price || 0,
          modules: data.modules || []
        } as Course;
      } else {
        console.error(`Course with ID ${courseId} not found`);
        throw new Error('Course not found');
      }
    } catch (err) {
      console.error('Failed to fetch course:', err);
      setError('Failed to fetch course');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const createCourse = async (tutorId: string, courseData: Partial<Course>, thumbnail: string, thumbnailFile?: File) => {
    try {
      setLoading(true);

      let thumbnailUrl = thumbnail;
      
      // If a file is provided, try to upload it to Firebase Storage
      if (thumbnailFile) {
        try {
          const { ref, uploadBytes, getDownloadURL } = await import('firebase/storage');
          const { storage } = await import('@/lib/firebase/config');
          
          const fileRef = ref(storage, `thumbnails/${Date.now()}_${thumbnailFile.name}`);
          console.log('Uploading thumbnail to Firebase Storage...');
          await uploadBytes(fileRef, thumbnailFile);
          thumbnailUrl = await getDownloadURL(fileRef);
          console.log('Thumbnail uploaded successfully:', thumbnailUrl);
        } catch (uploadError: any) {
          console.error('Failed to upload thumbnail to Firebase Storage:', uploadError);
          console.error('Upload error details:', {
            code: uploadError.code,
            message: uploadError.message,
            serverResponse: uploadError.serverResponse
          });
          
          // Provide more specific error messages based on error type
          let errorMessage = 'Thumbnail upload failed';
          if (uploadError.code === 'storage/unauthorized') {
            errorMessage = 'Permission denied. Please ensure you have tutor permissions and try again.';
          } else if (uploadError.code === 'storage/quota-exceeded') {
            errorMessage = 'Storage quota exceeded. Please contact support.';
          } else if (uploadError.code === 'storage/invalid-format') {
            errorMessage = 'Invalid file format. Please upload a valid image file.';
          } else if (uploadError.code === 'storage/unauthenticated') {
            errorMessage = 'Authentication required. Please sign out and sign back in.';
          } else if (uploadError.code === 'storage/unknown' && uploadError.message?.includes('413')) {
            errorMessage = 'Image file is too large. Please choose a smaller image or try compressing it.';
          } else if (uploadError.code === 'storage/unknown' && uploadError.message?.includes('412')) {
            errorMessage = 'Image file is too large (over 1MB limit). Please choose a smaller image.';
          } else if (uploadError.message?.includes('1048487 bytes')) {
            errorMessage = 'Image file exceeds 1MB limit. Please choose a smaller image or the system will use a compressed version.';
          } else if (uploadError.message) {
            errorMessage = `Thumbnail upload failed: ${uploadError.message}`;
          }
          
          // Instead of falling back to data URL, let's use a default thumbnail for now
          // and allow course creation to continue
          console.log('Using data URL as fallback for thumbnail...');
          thumbnailUrl = thumbnail; // Use the data URL as fallback
          console.warn('Course will be created with base64 thumbnail due to storage upload failure');
        }
      }

      // Create course
      console.log('Creating course document in Firestore...');
      const courseRef = await addDoc(collection(db, 'courses'), {
        ...courseData,
        tutorId,
        thumbnail: thumbnailUrl,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      console.log('Course created successfully with ID:', courseRef.id);
      return courseRef.id;
    } catch (err: any) {
      console.error('Failed to create course:', err);
      const errorMessage = err.message || 'Failed to create course';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const updateCourse = async (courseId: string, updates: Partial<Course>) => {
    try {
      setLoading(true);
      const courseRef = doc(db, 'courses', courseId);
      const courseDoc = await getDoc(courseRef);
      
      if (!courseDoc.exists()) {
        throw new Error('Course not found');
      }

      // If status is being updated to 'pending', create notifications
      if (updates.status === 'pending') {
        const batch = writeBatch(db);
        
        // Update course
        batch.update(courseRef, {
          ...updates,
          updatedAt: new Date(),
        });

        // Create notification for admin
        const adminNotificationRef = doc(collection(db, 'notifications'));
        batch.set(adminNotificationRef, {
          userId: 'admin', // You might want to get actual admin IDs
          type: 'course_pending',
          title: 'New Course Pending Approval',
          message: `Course "${courseDoc.data().title}" needs your review`,
          courseId,
          courseName: courseDoc.data().title,
          read: false,
          createdAt: new Date(),
        });

        // Create notification for tutor
        const tutorNotificationRef = doc(collection(db, 'notifications'));
        batch.set(tutorNotificationRef, {
          userId: courseDoc.data().tutorId,
          type: 'course_pending',
          title: 'Course Submitted for Review',
          message: `Your course "${courseDoc.data().title}" has been submitted for review`,
          courseId,
          courseName: courseDoc.data().title,
          read: false,
          createdAt: new Date(),
        });

        await batch.commit();
      } else {
        // Regular update without notifications
        await updateDoc(courseRef, {
          ...updates,
          updatedAt: new Date(),
        });
      }
    } catch (err) {
      setError('Failed to update course');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    error,
    getAllCourses,
    getEnrolledCourses,
    enrollInCourse,
    getCourseProgress,
    updateCourseProgress,
    generateCertificate,
    getTutorCourses,
    getCourse,
    createCourse,
    updateCourse,
  };
}