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
import { db } from './firebase';
import { Answer, Feedback, Question, User } from './types';

export class AnswerService {
  // Get all answers with question and user data
  static async getAllAnswers(): Promise<Answer[]> {
    try {
      const answersRef = collection(db, 'answers');
      const answersQuery = query(answersRef, orderBy('createdAt', 'desc'));
      const answersSnapshot = await getDocs(answersQuery);
      
      const answers: Answer[] = [];
      
      for (const answerDoc of answersSnapshot.docs) {
        const answerData = answerDoc.data();
        
        // Get question data
        const questionRef = doc(db, 'questions', answerData.questionId);
        const questionDoc = await getDoc(questionRef);
        
        if (questionDoc.exists()) {
          const questionData = questionDoc.data();
          const question: Question = {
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
          
          // Get user data
          const userRef = doc(db, 'users', answerData.userId);
          const userDoc = await getDoc(userRef);
          
          if (userDoc.exists()) {
            const userData = userDoc.data();
            
            const answer: Answer = {
              id: answerDoc.id,
              questionId: answerData.questionId,
              question,
              content: answerData.content,
              userId: answerData.userId,
              userEmail: userData.email,
              userDisplayName: userData.displayName || userData.fullName,
              createdAt: answerData.createdAt?.toDate() || new Date(),
              updatedAt: answerData.updatedAt?.toDate() || new Date(),
            };
            
            answers.push(answer);
          }
        }
      }
      
      return answers;
    } catch (error) {
      console.error('Error getting answers:', error);
      throw error;
    }
  }

  // Get all users
  static async getAllUsers(): Promise<User[]> {
    try {
      const usersRef = collection(db, 'users');
      const usersSnapshot = await getDocs(usersRef);
      
      const users: User[] = [];
      usersSnapshot.forEach((doc) => {
        const userData = doc.data();
        users.push({
          id: doc.id,
          email: userData.email,
          displayName: userData.displayName,
          fullName: userData.fullName,
          role: userData.role || 'user',
          createdAt: userData.createdAt?.toDate() || new Date(),
          updatedAt: userData.updatedAt?.toDate() || new Date(),
        });
      });
      
      return users;
    } catch (error) {
      console.error('Error getting users:', error);
      throw error;
    }
  }

  // Create feedback for an answer
  static async createFeedback(answerId: string, content: string, userId: string): Promise<void> {
    try {
      const feedbackRef = collection(db, 'feedback');
      await addDoc(feedbackRef, {
        answerId,
        content,
        userId,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    } catch (error) {
      console.error('Error creating feedback:', error);
      throw error;
    }
  }

  // Get feedback for an answer
  static async getFeedbackForAnswer(answerId: string): Promise<Feedback[]> {
    try {
      const feedbackRef = collection(db, 'feedback');
      const feedbackQuery = query(
        feedbackRef, 
        where('answerId', '==', answerId),
        orderBy('createdAt', 'desc')
      );
      const feedbackSnapshot = await getDocs(feedbackQuery);
      
      const feedback: Feedback[] = [];
      feedbackSnapshot.forEach((doc) => {
        const feedbackData = doc.data();
        feedback.push({
          id: doc.id,
          answerId: feedbackData.answerId,
          content: feedbackData.content,
          userId: feedbackData.userId,
          userEmail: feedbackData.userEmail || '',
          userDisplayName: feedbackData.userDisplayName || '',
          createdAt: feedbackData.createdAt?.toDate() || new Date(),
          updatedAt: feedbackData.updatedAt?.toDate() || new Date(),
        });
      });
      
      return feedback;
    } catch (error) {
      console.error('Error getting feedback:', error);
      throw error;
    }
  }

  // Get user's answer for a specific question
  static async getUserAnswerForQuestion(questionId: string, userId: string): Promise<Answer | null> {
    try {
      console.log('AnswerService.getUserAnswerForQuestion called with:', { questionId, userId });
      const answersRef = collection(db, 'answers');
      const answerQuery = query(
        answersRef,
        where('questionId', '==', questionId),
        where('userId', '==', userId)
      );
      console.log('Querying for user answer...');
      const answerSnapshot = await getDocs(answerQuery);
      console.log('Query result - empty:', answerSnapshot.empty, 'docs count:', answerSnapshot.docs.length);
      
      if (answerSnapshot.empty) {
        console.log('No answer found for this question and user');
        return null;
      }
      
      const answerDoc = answerSnapshot.docs[0];
      const answerData = answerDoc.data();
      
      // Get question data
      const questionRef = doc(db, 'questions', answerData.questionId);
      const questionDoc = await getDoc(questionRef);
      
      if (!questionDoc.exists()) {
        return null;
      }
      
      const questionData = questionDoc.data();
      const question: Question = {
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
      
      // Get user data
      const userRef = doc(db, 'users', answerData.userId);
      const userDoc = await getDoc(userRef);
      
      if (!userDoc.exists()) {
        return null;
      }
      
      const userData = userDoc.data();
      
      const answer = {
        id: answerDoc.id,
        questionId: answerData.questionId,
        question,
        content: answerData.content,
        userId: answerData.userId,
        userEmail: userData.email,
        userDisplayName: userData.displayName || userData.fullName,
        createdAt: answerData.createdAt?.toDate() || new Date(),
        updatedAt: answerData.updatedAt?.toDate() || new Date(),
      };
      
      console.log('Returning answer:', answer);
      return answer;
    } catch (error) {
      console.error('Error getting user answer:', error);
      throw error;
    }
  }

  // Create or update user's answer for a question
  static async createOrUpdateAnswer(questionId: string, content: string, userId: string): Promise<void> {
    try {
      // First, check if answer already exists
      const answersRef = collection(db, 'answers');
      const answerQuery = query(
        answersRef,
        where('questionId', '==', questionId),
        where('userId', '==', userId)
      );
      const answerSnapshot = await getDocs(answerQuery);
      
      if (answerSnapshot.empty) {
        // Create new answer
        await addDoc(answersRef, {
          questionId,
          content,
          userId,
          createdAt: new Date(),
          updatedAt: new Date(),
        });
      } else {
        // Update existing answer
        const answerDoc = answerSnapshot.docs[0];
        await updateDoc(doc(db, 'answers', answerDoc.id), {
          content,
          updatedAt: new Date(),
        });
      }
    } catch (error) {
      console.error('Error creating/updating answer:', error);
      throw error;
    }
  }
}
