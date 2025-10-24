import { useState, useEffect } from 'react';
import { AuthService } from '@/lib/auth';
import { AnswersService } from '@/services/answers.service';
import { Answer, User } from '@/lib/types';

export function useAnswers() {
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<User | null>(null);

  const loadAnswers = async () => {
    try {
      console.log('🔄 Starting loadAnswers...');
      setError(null);
      const currentUser = AuthService.getCurrentUser();
      console.log('👤 Current user:', currentUser);
      
      if (currentUser) {
        console.log('✅ User authenticated, getting user data...');
        // Get user data to check role
        const userData = await AuthService.getUserData(currentUser.uid);
        console.log('👤 User data:', userData);
        setUser(userData);
        
        console.log('📊 Getting answers...');
        // Get answers based on user role
        const allAnswers = await AnswersService.getAllAnswers(userData?.role, currentUser.uid);
        console.log('📝 Answers loaded:', allAnswers);
        
        console.log('👥 Getting users...');
        const allUsers = await AnswersService.getAllUsers();
        console.log('👥 Users loaded:', allUsers);
        
        setAnswers(allAnswers);
        setUsers(allUsers);
      } else {
        console.log('❌ No user authenticated');
        setAnswers([]);
        setUsers([]);
        setUser(null);
      }
    } catch (err) {
      console.error('❌ Error loading answers:', err);
      setError('Error al cargar las respuestas');
    } finally {
      console.log('✅ loadAnswers completed');
      setIsLoading(false);
    }
  };

  const createFeedback = async (answerId: string, content: string) => {
    try {
      const currentUser = AuthService.getCurrentUser();
      if (!currentUser) {
        throw new Error('Usuario no autenticado');
      }

      await AnswersService.createFeedback(answerId, content, currentUser.uid);
      
      // Reload answers to reflect changes
      await loadAnswers();
    } catch (err) {
      console.error('Error creating feedback:', err);
      throw err;
    }
  };

  const getExistingFeedback = async (answerId: string) => {
    try {
      console.log('💬 Getting existing feedback for answer:', answerId);
      const existingFeedback = await AnswersService.getLatestFeedbackForAnswer(answerId);
      console.log('💬 Existing feedback:', existingFeedback);
      return existingFeedback;
    } catch (err) {
      console.error('Error getting existing feedback:', err);
      throw err;
    }
  };

  useEffect(() => {
    console.log('🔧 Setting up auth state listener...');
    const unsubscribe = AuthService.onAuthStateChanged(async (user) => {
      console.log('🔐 Auth state changed:', user ? 'User logged in' : 'User logged out');
      if (user) {
        console.log('✅ User authenticated, setting state and loading answers...');
        setIsAuthenticated(true);
        await loadAnswers();
      } else {
        console.log('❌ User not authenticated, clearing state...');
        setIsAuthenticated(false);
        setAnswers([]);
        setUsers([]);
        setUser(null);
        setIsLoading(false);
      }
    });

    return () => {
      console.log('🧹 Cleaning up auth state listener...');
      unsubscribe();
    };
  }, []);

  return {
    answers,
    users,
    user,
    isLoading,
    error,
    isAuthenticated,
    loadAnswers,
    createFeedback,
    getExistingFeedback
  };
}
