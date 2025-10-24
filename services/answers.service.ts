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
  getDoc,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Answer, Feedback, Question, User } from "@/lib/types";

export class AnswersService {
  // Get user's answer for a specific question
  static async getUserAnswerForQuestion(
    questionId: string,
    userId: string
  ): Promise<Answer | null> {
    try {
      const answersRef = collection(db, "answers");
      const answerQuery = query(
        answersRef,
        where("questionId", "==", questionId),
        where("userId", "==", userId)
      );
      const answerSnapshot = await getDocs(answerQuery);

      if (answerSnapshot.empty) {
        return null;
      }

      const answerDoc = answerSnapshot.docs[0];
      const answerData = answerDoc.data();

      // Get question data
      const questionRef = doc(db, "questions", answerData.questionId);
      const questionDoc = await getDoc(questionRef);

      if (!questionDoc.exists()) {
        console.log("Question not found");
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

      return {
        id: answerDoc.id,
        questionId: answerData.questionId,
        question,
        content: answerData.content,
        userId: answerData.userId,
        userEmail: '', // Will be filled by the calling component
        userDisplayName: '', // Will be filled by the calling component
        createdAt: answerData.createdAt?.toDate() || new Date(),
        updatedAt: answerData.updatedAt?.toDate() || new Date(),
      };
    } catch (error) {
      console.error("Error getting user answer:", error);
      throw error;
    }
  }

  // Create or update user's answer for a question
  static async createOrUpdateAnswer(
    questionId: string,
    content: string,
    userId: string
  ): Promise<void> {
    try {
      // First, check if answer already exists
      const answersRef = collection(db, "answers");
      const answerQuery = query(
        answersRef,
        where("questionId", "==", questionId),
        where("userId", "==", userId)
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
        await updateDoc(doc(db, "answers", answerDoc.id), {
          content,
          updatedAt: new Date(),
        });
      }
    } catch (error) {
      console.error("Error creating/updating answer:", error);
      throw error;
    }
  }

  // Get all answers with question and user data (or all answers if admin)
  static async getAllAnswers(userRole?: string, userId?: string): Promise<Answer[]> {
    console.log('🔍 getAllAnswers called with:', { userRole, userId });
    try {
      const answersRef = collection(db, "answers");
      console.log('📊 Answers collection reference created');
      
      // If user is admin, get all answers; otherwise get only user's answers
      const answersQuery = userRole === 'admin' 
        ? query(answersRef, orderBy("createdAt", "desc"))
        : query(
            answersRef,
            where("userId", "==", userId),
            orderBy("createdAt", "desc")
          );
      
      console.log('🔍 Executing query...');
      const answersSnapshot = await getDocs(answersQuery);
      console.log('📊 Query executed, found', answersSnapshot.docs.length, 'answers');

      const answers: Answer[] = [];

      for (const answerDoc of answersSnapshot.docs) {
        const answerData = answerDoc.data();

        // Get question data
        const questionRef = doc(db, "questions", answerData.questionId);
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
          const userRef = doc(db, "users", answerData.userId);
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
      console.error("Error getting answers:", error);
      throw error;
    }
  }

  // Get all users
  static async getAllUsers(): Promise<User[]> {
    console.log('👥 getAllUsers called');
    try {
      const usersRef = collection(db, "users");
      console.log('👥 Users collection reference created');
      const usersSnapshot = await getDocs(usersRef);
      console.log('👥 Users query executed, found', usersSnapshot.docs.length, 'users');

      const users: User[] = [];
      usersSnapshot.forEach((doc) => {
        const userData = doc.data();
        users.push({
          id: doc.id,
          email: userData.email,
          displayName: userData.displayName,
          fullName: userData.fullName,
          role: userData.role || "user",
          createdAt: userData.createdAt?.toDate() || new Date(),
          updatedAt: userData.updatedAt?.toDate() || new Date(),
        });
      });

      console.log('👥 Processed users:', users);
      return users;
    } catch (error) {
      console.error("❌ Error getting users:", error);
      throw error;
    }
  }

  // Create feedback for an answer
  static async createFeedback(
    answerId: string,
    content: string,
    userId: string
  ): Promise<void> {
    try {
      const feedbackRef = collection(db, "feedback");
      await addDoc(feedbackRef, {
        answerId,
        content,
        userId,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    } catch (error) {
      console.error("Error creating feedback:", error);
      throw error;
    }
  }

  // Get feedback for an answer
  static async getFeedbackForAnswer(answerId: string): Promise<Feedback[]> {
    console.log('💬 Getting feedback for answer:', answerId);
    try {
      const feedbackRef = collection(db, "feedback");
      const feedbackQuery = query(
        feedbackRef,
        where("answerId", "==", answerId),
        orderBy("createdAt", "desc")
      );
      const feedbackSnapshot = await getDocs(feedbackQuery);
      console.log('💬 Found', feedbackSnapshot.docs.length, 'feedback items');

      const feedback: Feedback[] = [];
      feedbackSnapshot.forEach((doc) => {
        const feedbackData = doc.data();
        feedback.push({
          id: doc.id,
          answerId: feedbackData.answerId,
          content: feedbackData.content,
          userId: feedbackData.userId,
          userEmail: feedbackData.userEmail || "",
          userDisplayName: feedbackData.userDisplayName || "",
          createdAt: feedbackData.createdAt?.toDate() || new Date(),
          updatedAt: feedbackData.updatedAt?.toDate() || new Date(),
        });
      });

      console.log('💬 Processed feedback:', feedback);
      return feedback;
    } catch (error) {
      console.error("❌ Error getting feedback:", error);
      throw error;
    }
  }

  // Get the latest feedback for an answer (for editing)
  static async getLatestFeedbackForAnswer(answerId: string): Promise<Feedback | null> {
    console.log('💬 Getting latest feedback for answer:', answerId);
    try {
      const feedbackRef = collection(db, "feedback");
      const feedbackQuery = query(
        feedbackRef,
        where("answerId", "==", answerId),
        orderBy("createdAt", "desc")
      );
      const feedbackSnapshot = await getDocs(feedbackQuery);

      if (feedbackSnapshot.empty) {
        console.log('💬 No feedback found for answer');
        return null;
      }

      const latestFeedbackDoc = feedbackSnapshot.docs[0];
      const feedbackData = latestFeedbackDoc.data();
      
      const feedback: Feedback = {
        id: latestFeedbackDoc.id,
        answerId: feedbackData.answerId,
        content: feedbackData.content,
        userId: feedbackData.userId,
        userEmail: feedbackData.userEmail || "",
        userDisplayName: feedbackData.userDisplayName || "",
        createdAt: feedbackData.createdAt?.toDate() || new Date(),
        updatedAt: feedbackData.updatedAt?.toDate() || new Date(),
      };

      console.log('💬 Latest feedback found:', feedback);
      return feedback;
    } catch (error) {
      console.error("❌ Error getting latest feedback:", error);
      throw error;
    }
  }
}
