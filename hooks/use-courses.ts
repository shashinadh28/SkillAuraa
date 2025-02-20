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
        where('status', '==', 'published'),
      );

      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Course[];

    } catch (err) {
      setError('Failed to fetch courses');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const getEnrolledCourses = async (userId: string) => {
    try {
      setLoading(true);
      const enrollmentsRef = collection(db, 'enrollments');
      const q = query(
        enrollmentsRef,
        where('userId', '==', userId),
        orderBy('enrolledAt', 'desc')
      );

      const querySnapshot = await getDocs(q);
      const courseIds = querySnapshot.docs.map(doc => doc.data().courseId);

      const courses: Course[] = [];
      for (const courseId of courseIds) {
        const courseDoc = await getDoc(doc(db, 'courses', courseId));
        if (courseDoc.exists()) {
          courses.push({ id: courseDoc.id, ...courseDoc.data() } as Course);
        }
      }

      return courses;
    } catch (err) {
      setError('Failed to fetch enrolled courses');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const enrollInCourse = async (userId: string, courseId: string) => {
    try {
      setLoading(true);

      // Check if already enrolled
      const enrollmentsRef = collection(db, 'enrollments');
      const q = query(
        enrollmentsRef,
        where('userId', '==', userId),
        where('courseId', '==', courseId),
        limit(1)
      );

      const existingEnrollment = await getDocs(q);
      if (!existingEnrollment.empty) {
        throw new Error('Already enrolled in this course');
      }

      const batch = writeBatch(db);

      // Create enrollment
      const enrollmentRef = doc(collection(db, 'enrollments'));
      batch.set(enrollmentRef, {
        userId,
        courseId,
        enrolledAt: new Date(),
      });

      // Create progress tracking
      const progressRef = doc(collection(db, 'courseProgress'));
      batch.set(progressRef, {
        userId,
        courseId,
        completedModules: [],
        completedContents: [],
        completedQuizzes: [],
        overallProgress: 0,
        startedAt: new Date(),
        lastAccessedAt: new Date(),
        certificateIssued: false,
      });

      // Update course enrollment count
      const courseRef = doc(db, 'courses', courseId);
      const courseDoc = await getDoc(courseRef);
      if (courseDoc.exists()) {
        batch.update(courseRef, {
          enrolledStudents: (courseDoc.data().enrolledStudents || 0) + 1,
        });
      }

      await batch.commit();
    } catch (err) {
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
      alert(tutorId)
      const q = query(
        coursesRef,
        where('tutorId', '==', tutorId),
      );
      const querySnapshot = await getDocs(q);

      const courses: Course[] = [];

      querySnapshot.forEach((doc) => {
        courses.push({ id: doc.id, ...doc.data() } as Course);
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
        return { id: courseDoc.id, ...courseDoc.data() } as Course;
      } else {
        throw new Error('Course not found');
      }
    } catch (err) {
      setError('Failed to fetch course');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const createCourse = async (tutorId: string, courseData: Partial<Course>, thumbnail: string) => {
    try {
      setLoading(true);

      // Create course
      const courseRef = await addDoc(collection(db, 'courses'), {
        ...courseData,
        tutorId,
        thumbnail,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      return courseRef.id;
    } catch (err) {
      setError('Failed to create course');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const updateCourse = async (courseId: string, updates: Partial<Course>) => {
    try {
      setLoading(true);
      const courseRef = doc(db, 'courses', courseId);
      await updateDoc(courseRef, {
        ...updates,
        updatedAt: new Date(),
      });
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