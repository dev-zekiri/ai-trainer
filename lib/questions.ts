import { 
  collection, 
  addDoc, 
  getDocs, 
  doc, 
  getDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy,
  writeBatch
} from 'firebase/firestore';
import { db } from './firebase';
import { Question } from './types';

export class QuestionService {
  // Create a new question
  static async createQuestion(
    title: string, 
    content: string, 
    userId: string, 
    category?: string, 
    difficulty?: 'easy' | 'medium' | 'hard',
    isDailyQuestion?: boolean
  ): Promise<Question> {
    console.log('Creating question:', title, content, userId, category, difficulty, isDailyQuestion);
    try {
      const questionData = {
        title,
        content,
        category,
        difficulty,
        isDailyQuestion: isDailyQuestion || false,
        userId,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      const docRef = await addDoc(collection(db, 'questions'), questionData);
      
      return {
        id: docRef.id,
        ...questionData
      };
    } catch (error) {
      console.error('Error creating question:', error);
      throw error;
    }
  }

  // Get all questions
  static async getAllQuestions(): Promise<Question[]> {
    try {
      const questionsSnapshot = await getDocs(
        query(collection(db, 'questions'), orderBy('createdAt', 'desc'))
      );
      
      return questionsSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Question[];
    } catch (error) {
      console.error('Error getting questions:', error);
      throw error;
    }
  }

  // Get questions by user
  static async getQuestionsByUser(userId: string): Promise<Question[]> {
    try {
      const questionsSnapshot = await getDocs(
        query(
          collection(db, 'questions'), 
          where('userId', '==', userId),
          orderBy('createdAt', 'desc')
        )
      );
      
      return questionsSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Question[];
    } catch (error) {
      console.error('Error getting user questions:', error);
      throw error;
    }
  }

  // Get question by ID
  static async getQuestionById(questionId: string): Promise<Question | null> {
    try {
      const questionDoc = await getDoc(doc(db, 'questions', questionId));
      if (questionDoc.exists()) {
        return {
          id: questionDoc.id,
          ...questionDoc.data()
        } as Question;
      }
      return null;
    } catch (error) {
      console.error('Error getting question:', error);
      throw error;
    }
  }

  // Update question
  static async updateQuestion(questionId: string, updates: Partial<Omit<Question, 'id' | 'userId' | 'createdAt'>>): Promise<void> {
    try {
      await updateDoc(doc(db, 'questions', questionId), {
        ...updates,
        updatedAt: new Date()
      });
    } catch (error) {
      console.error('Error updating question:', error);
      throw error;
    }
  }

  // Delete question
  static async deleteQuestion(questionId: string): Promise<void> {
    try {
      await deleteDoc(doc(db, 'questions', questionId));
    } catch (error) {
      console.error('Error deleting question:', error);
      throw error;
    }
  }

  // Set question as daily question (only one can be active)
  static async setDailyQuestion(questionId: string): Promise<void> {
    try {
      const batch = writeBatch(db);
      
      // First, deactivate all other daily questions
      const questionsSnapshot = await getDocs(
        query(collection(db, 'questions'), where('isDailyQuestion', '==', true))
      );
      
      questionsSnapshot.docs.forEach(docSnapshot => {
        batch.update(docSnapshot.ref, { 
          isDailyQuestion: false, 
          updatedAt: new Date() 
        });
      });
      
      // Then activate the selected question
      batch.update(doc(db, 'questions', questionId), {
        isDailyQuestion: true,
        updatedAt: new Date()
      });
      
      await batch.commit();
    } catch (error) {
      console.error('Error setting daily question:', error);
      throw error;
    }
  }

  // Get current daily question
  static async getDailyQuestion(): Promise<Question | null> {
    try {
      const dailyQuestionSnapshot = await getDocs(
        query(collection(db, 'questions'), where('isDailyQuestion', '==', true))
      );
      
      if (!dailyQuestionSnapshot.empty) {
        const doc = dailyQuestionSnapshot.docs[0];
        return {
          id: doc.id,
          ...doc.data()
        } as Question;
      }
      return null;
    } catch (error) {
      console.error('Error getting daily question:', error);
      throw error;
    }
  }
}
