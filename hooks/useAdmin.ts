// // For Tutor Approvals by Admin

// "use client";

// import { useState } from 'react';
// import { 
//   collection, 
//   query, 
//   where, 
//   getDocs, 
//   doc, 
//   updateDoc,
//   getDoc,
//   orderBy
// } from 'firebase/firestore';
// import { db } from '@/lib/firebase/config';
// import { User, UserRole } from '@/types/user';

// export function useAdmin() {
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState<string | null>(null);

//   // Get all pending tutors that need approval
//   const getPendingTutors = async () => {
//     try {
//       setLoading(true);
//       const usersRef = collection(db, 'users');
//       const q = query(
//         usersRef,
//         where('role', '==', 'tutor'),
//         where('approved', '==', false),
//         orderBy('createdAt', 'desc')
//       );

//       const querySnapshot = await getDocs(q);
//       return querySnapshot.docs.map(doc => ({
//         id: doc.id,
//         ...doc.data()
//       })) as User[];
//     } catch (err) {
//       setError('Failed to fetch pending tutors');
//       throw err;
//     } finally {
//       setLoading(false);
//     }
//   };

//   // Get all approved tutors
//   const getApprovedTutors = async () => {
//     try {
//       setLoading(true);
//       const usersRef = collection(db, 'users');
//       const q = query(
//         usersRef,
//         where('role', '==', 'tutor'),
//         where('approved', '==', true),
//         orderBy('name', 'asc')
//       );

//       const querySnapshot = await getDocs(q);
//       return querySnapshot.docs.map(doc => ({
//         id: doc.id,
//         ...doc.data()
//       })) as User[];
//     } catch (err) {
//       setError('Failed to fetch approved tutors');
//       throw err;
//     } finally {
//       setLoading(false);
//     }
//   };

//   // Get tutor details
//   const getTutor = async (tutorId: string) => {
//     try {
//       setLoading(true);
//       const tutorDoc = await getDoc(doc(db, 'users', tutorId));
      
//       if (!tutorDoc.exists()) {
//         throw new Error('Tutor not found');
//       }
      
//       return { id: tutorDoc.id, ...tutorDoc.data() } as User;
//     } catch (err) {
//       setError('Failed to fetch tutor details');
//       throw err;
//     } finally {
//       setLoading(false);
//     }
//   };

//   // Approve a tutor
//   const approveTutor = async (tutorId: string) => {
//     try {
//       setLoading(true);
//       const tutorRef = doc(db, 'users', tutorId);
      
//       // First verify this is actually a tutor
//       const tutorDoc = await getDoc(tutorRef);
//       if (!tutorDoc.exists()) {
//         throw new Error('Tutor not found');
//       }
      
//       const userData = tutorDoc.data();
//       if (userData.role !== 'tutor') {
//         throw new Error('User is not a tutor');
//       }
      
//       // Update the approval status
//       await updateDoc(tutorRef, {
//         approved: true,
//         updatedAt: new Date()
//       });
      
//       return true;
//     } catch (err) {
//       setError('Failed to approve tutor');
//       throw err;
//     } finally {
//       setLoading(false);
//     }
//   };

//   // Reject/revoke a tutor's approval
//   const rejectTutor = async (tutorId: string) => {
//     try {
//       setLoading(true);
//       const tutorRef = doc(db, 'users', tutorId);
      
//       // First verify this is actually a tutor
//       const tutorDoc = await getDoc(tutorRef);
//       if (!tutorDoc.exists()) {
//         throw new Error('Tutor not found');
//       }
      
//       const userData = tutorDoc.data();
//       if (userData.role !== 'tutor') {
//         throw new Error('User is not a tutor');
//       }
      
//       // Update the approval status
//       await updateDoc(tutorRef, {
//         approved: false,
//         updatedAt: new Date()
//       });
      
//       return true;
//     } catch (err) {
//       setError('Failed to reject tutor');
//       throw err;
//     } finally {
//       setLoading(false);
//     }
//   };

//   return {
//     loading,
//     error,
//     getPendingTutors,
//     getApprovedTutors,
//     getTutor,
//     approveTutor,
//     rejectTutor
//   };
// }