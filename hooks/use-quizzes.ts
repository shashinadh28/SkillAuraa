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
  writeBatch
} from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import { Quiz, QuizQuestion, QuizAttempt } from '@/types/course';

export function useQuizzes() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getQuiz = async (courseId: string, moduleId: string, quizId: string) => {
    try {
      setLoading(true);
      const quizDoc = await getDoc(doc(db, 'courses', courseId, 'modules', moduleId, 'contents', quizId));
      if (!quizDoc.exists()) {
        throw new Error('Quiz not found');
      }

      const quiz = { id: quizDoc.id, ...quizDoc.data() } as Quiz;
      
      // Get questions
      const questionsRef = collection(db, 'courses', courseId, 'modules', moduleId, 'contents', quizId, 'questions');
      const questionsQuery = query(
        questionsRef,
        orderBy('order', 'asc')
      );
      
      const questionsSnapshot = await getDocs(questionsQuery);
      quiz.questions = questionsSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as QuizQuestion[];
      
      return quiz;
    } catch (err) {
      setError('Failed to fetch quiz');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const createQuiz = async (
    courseId: string,
    moduleId: string,
    quizData: Omit<Quiz, 'id' | 'questions' | 'createdAt' | 'updatedAt'>,
    questions: Omit<QuizQuestion, 'id' | 'quizId'>[]
  ) => {
    try {
      setLoading(true);
      const batch = writeBatch(db);

      // Create quiz
      const quizRef = doc(collection(db, 'courses', courseId, 'modules', moduleId, 'contents'));
      batch.set(quizRef, {
        ...quizData,
        type: 'quiz',
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      // Create questions
      questions.forEach((question, index) => {
        const questionRef = doc(collection(db, 'courses', courseId, 'modules', moduleId, 'contents', quizRef.id, 'questions'));
        batch.set(questionRef, {
          ...question,
          quizId: quizRef.id,
          order: index,
        });
      });

      await batch.commit();
      return quizRef.id;
    } catch (err) {
      setError('Failed to create quiz');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const updateQuiz = async (
    courseId: string,
    moduleId: string,
    quizId: string,
    quizData: Partial<Quiz>,
    questions?: Partial<QuizQuestion>[]
  ) => {
    try {
      setLoading(true);
      const batch = writeBatch(db);

      // Update quiz
      batch.update(doc(db, 'courses', courseId, 'modules', moduleId, 'contents', quizId), {
        ...quizData,
        updatedAt: new Date(),
      });

      // Update questions if provided
      if (questions) {
        for (const question of questions) {
          if (question.id) {
            batch.update(doc(db, 'courses', courseId, 'modules', moduleId, 'contents', quizId, 'questions', question.id), {
              ...question,
              updatedAt: new Date(),
            });
          }
        }
      }

      await batch.commit();
    } catch (err) {
      setError('Failed to update quiz');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const deleteQuiz = async (courseId: string, moduleId: string, quizId: string) => {
    try {
      setLoading(true);
      const batch = writeBatch(db);

      // Delete questions
      const questionsRef = collection(db, 'courses', courseId, 'modules', moduleId, 'contents', quizId, 'questions');
      const questionsSnapshot = await getDocs(questionsRef);
      
      questionsSnapshot.docs.forEach(doc => {
        batch.delete(doc.ref);
      });

      // Delete quiz
      batch.delete(doc(db, 'courses', courseId, 'modules', moduleId, 'contents', quizId));

      await batch.commit();
    } catch (err) {
      setError('Failed to delete quiz');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const submitQuizAttempt = async (
    userId: string,
    courseId: string,
    moduleId: string,
    quizId: string,
    answers: { questionId: string; selectedAnswers: number[]; }[]
  ) => {
    try {
      setLoading(true);
      
      // Get quiz and questions
      const quiz = await getQuiz(courseId, moduleId, quizId);
      
      // Calculate score
      let score = 0;
      for (const answer of answers) {
        const question = quiz.questions.find(q => q.id === answer.questionId);
        if (question) {
          const isCorrect = JSON.stringify(answer.selectedAnswers.sort()) === 
                           JSON.stringify(question.correctAnswers.sort());
          if (isCorrect) {
            score += question.points;
          }
        }
      }
      
      // Calculate if passed
      const totalPoints = quiz.questions.reduce((sum, q) => sum + q.points, 0);
      const percentage = (score / totalPoints) * 100;
      const passed = percentage >= quiz.passingScore;
      
      // Save attempt
      const attemptRef = await addDoc(collection(db, 'quizAttempts'), {
        userId,
        quizId,
        answers,
        score,
        passed,
        startedAt: new Date(),
        completedAt: new Date(),
      });
      
      return {
        id: attemptRef.id,
        score,
        passed,
        percentage,
      };
    } catch (err) {
      setError('Failed to submit quiz attempt');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const getQuizAttempts = async (userId: string, quizId: string) => {
    try {
      setLoading(true);
      const attemptsRef = collection(db, 'quizAttempts');
      const q = query(
        attemptsRef,
        where('userId', '==', userId),
        where('quizId', '==', quizId),
      );
      
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as QuizAttempt[];
    } catch (err) {
      setError('Failed to fetch quiz attempts');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    error,
    getQuiz,
    createQuiz,
    updateQuiz,
    deleteQuiz,
    submitQuizAttempt,
    getQuizAttempts,
  };
}