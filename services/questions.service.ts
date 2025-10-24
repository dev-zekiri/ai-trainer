import { 
  collection, 
  doc, 
  getDocs, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  orderBy, 
  where,
  getDoc 
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Question } from '@/lib/types';

export class QuestionsService {
  // Get all questions for a user (or all questions if admin)
  static async getQuestionsByUser(userId: string, userRole?: string): Promise<Question[]> {
    try {
      const questionsRef = collection(db, 'questions');
      
      // If user is admin, get all questions; otherwise get only user's questions
      const questionsQuery = userRole === 'admin' 
        ? query(questionsRef, orderBy('createdAt', 'desc'))
        : query(
            questionsRef,
            where('userId', '==', userId),
            orderBy('createdAt', 'desc')
          );
      
      const questionsSnapshot = await getDocs(questionsQuery);
      
      const questions: Question[] = [];
      questionsSnapshot.forEach((doc) => {
        const questionData = doc.data();
        questions.push({
          id: doc.id,
          title: questionData.title,
          content: questionData.content,
          category: questionData.category,
          difficulty: questionData.difficulty,
          isDailyQuestion: questionData.isDailyQuestion,
          userId: questionData.userId,
          createdAt: questionData.createdAt?.toDate() || new Date(),
          updatedAt: questionData.updatedAt?.toDate() || new Date(),
        });
      });
      
      return questions;
    } catch (error) {
      console.error('Error getting questions by user:', error);
      throw error;
    }
  }

  // Get the current daily question
  static async getDailyQuestion(): Promise<Question | null> {
    try {
      const questionsRef = collection(db, 'questions');
      const dailyQuestionQuery = query(
        questionsRef,
        where('isDailyQuestion', '==', true)
      );
      const dailyQuestionSnapshot = await getDocs(dailyQuestionQuery);
      
      if (dailyQuestionSnapshot.empty) {
        return null;
      }
      
      const questionDoc = dailyQuestionSnapshot.docs[0];
      const questionData = questionDoc.data();
      
      return {
        id: questionDoc.id,
        title: questionData.title,
        content: questionData.content,
        category: questionData.category,
        difficulty: questionData.difficulty,
        isDailyQuestion: questionData.isDailyQuestion,
        userId: questionData.userId,
        createdAt: questionData.createdAt?.toDate() || new Date(),
        updatedAt: questionData.updatedAt?.toDate() || new Date(),
      };
    } catch (error) {
      console.error('Error getting daily question:', error);
      throw error;
    }
  }

  // Create a new question
  static async createQuestion(
    title: string,
    content: string,
    userId: string,
    category?: string,
    difficulty?: 'easy' | 'medium' | 'hard',
    isDailyQuestion: boolean = false
  ): Promise<string> {
    try {
      const questionsRef = collection(db, 'questions');
      
      // If this is being set as daily question, remove daily status from others
      if (isDailyQuestion) {
        await this.clearDailyQuestion();
      }
      
      const docRef = await addDoc(questionsRef, {
        title,
        content,
        category: category || null,
        difficulty: difficulty || null,
        isDailyQuestion,
        userId,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      
      return docRef.id;
    } catch (error) {
      console.error('Error creating question:', error);
      throw error;
    }
  }

  // Update an existing question
  static async updateQuestion(
    questionId: string,
    updates: Partial<{
      title: string;
      content: string;
      category: string;
      difficulty: 'easy' | 'medium' | 'hard';
      isDailyQuestion: boolean;
    }>
  ): Promise<void> {
    try {
      const questionRef = doc(db, 'questions', questionId);
      
      // If setting as daily question, clear others first
      if (updates.isDailyQuestion) {
        await this.clearDailyQuestion();
      }
      
      await updateDoc(questionRef, {
        ...updates,
        updatedAt: new Date(),
      });
    } catch (error) {
      console.error('Error updating question:', error);
      throw error;
    }
  }

  // Delete a question
  static async deleteQuestion(questionId: string): Promise<void> {
    try {
      const questionRef = doc(db, 'questions', questionId);
      await deleteDoc(questionRef);
    } catch (error) {
      console.error('Error deleting question:', error);
      throw error;
    }
  }

  // Set a question as daily question
  static async setDailyQuestion(questionId: string): Promise<void> {
    try {
      // First, clear any existing daily question
      await this.clearDailyQuestion();
      
      // Then set the new one
      const questionRef = doc(db, 'questions', questionId);
      await updateDoc(questionRef, {
        isDailyQuestion: true,
        updatedAt: new Date(),
      });
    } catch (error) {
      console.error('Error setting daily question:', error);
      throw error;
    }
  }

  // Clear daily question status from all questions
  private static async clearDailyQuestion(): Promise<void> {
    try {
      const questionsRef = collection(db, 'questions');
      const dailyQuestionQuery = query(
        questionsRef,
        where('isDailyQuestion', '==', true)
      );
      const dailyQuestionSnapshot = await getDocs(dailyQuestionQuery);
      
      const updatePromises = dailyQuestionSnapshot.docs.map(doc => 
        updateDoc(doc.ref, {
          isDailyQuestion: false,
          updatedAt: new Date(),
        })
      );
      
      await Promise.all(updatePromises);
    } catch (error) {
      console.error('Error clearing daily question:', error);
      throw error;
    }
  }
}
