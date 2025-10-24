import { useState, useEffect } from 'react';
import { AuthService } from '@/lib/auth';
import { QuestionsService } from '@/services/questions.service';
import { Question, User } from '@/lib/types';

export function useQuestions() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<User | null>(null);

  const loadQuestions = async () => {
    try {
      setError(null);
      const currentUser = AuthService.getCurrentUser();
      
      if (currentUser) {
        // Get user data to check role
        const userData = await AuthService.getUserData(currentUser.uid);
        setUser(userData);
        
        // Get questions based on user role
        const userQuestions = await QuestionsService.getQuestionsByUser(
          currentUser.uid, 
          userData?.role
        );
        setQuestions(userQuestions);
      } else {
        setQuestions([]);
        setUser(null);
      }
    } catch (err) {
      setError('Error al cargar las preguntas');
      console.error('Error loading questions:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const deleteQuestion = async (questionId: string) => {
    try {
      await QuestionsService.deleteQuestion(questionId);
      setQuestions(questions.filter(q => q.id !== questionId));
    } catch (err) {
      setError('Error al eliminar la pregunta');
      console.error('Error deleting question:', err);
      throw err;
    }
  };

  const toggleDailyQuestion = async (questionId: string, isCurrentlyDaily: boolean) => {
    try {
      if (isCurrentlyDaily) {
        await QuestionsService.updateQuestion(questionId, { isDailyQuestion: false });
      } else {
        await QuestionsService.setDailyQuestion(questionId);
      }
      
      // Reload questions to reflect changes
      await loadQuestions();
    } catch (err) {
      setError('Error al cambiar el estado de la pregunta del día');
      console.error('Error toggling daily question:', err);
      throw err;
    }
  };

  useEffect(() => {
    const unsubscribe = AuthService.onAuthStateChanged(async (user) => {
      if (user) {
        setIsAuthenticated(true);
        await loadQuestions();
      } else {
        setIsAuthenticated(false);
        setQuestions([]);
        setUser(null);
        setIsLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  return {
    questions,
    user,
    isLoading,
    error,
    isAuthenticated,
    loadQuestions,
    deleteQuestion,
    toggleDailyQuestion
  };
}
