'use client';

import { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/dashboard-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Typography } from '@/components/ui/typography';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { AuthService } from '@/lib/auth';
import { QuestionsService } from '@/services/questions.service';
import { AnswersService } from '@/services/answers.service';
import { User, Question, Answer } from '@/lib/types';
import { toast } from 'sonner';

export default function DailyQuestionPage() {
  const [user, setUser] = useState<User | null>(null);
  const [dailyQuestion, setDailyQuestion] = useState<Question | null>(null);
  const [userAnswer, setUserAnswer] = useState('');
  const [existingAnswer, setExistingAnswer] = useState<Answer | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');


  useEffect(() => {
    const loadData = async () => {
      const currentUser = AuthService.getCurrentUser();
      
      if (currentUser) {
        try {
          // Create user object from currentUser
          const userData: User = {
            id: currentUser.uid,
            email: currentUser.email || '',
            displayName: currentUser.displayName || '',
            fullName: currentUser.displayName || '',
            role: 'user', // Default role
            createdAt: new Date(),
            updatedAt: new Date()
          };
          setUser(userData);
          
          // Get the current daily question
          const dailyQuestion = await QuestionsService.getDailyQuestion();
          if (dailyQuestion) {
            setDailyQuestion(dailyQuestion);
            
            // Check if user already has an answer for this question
            const existingAnswer = await AnswersService.getUserAnswerForQuestion(
              dailyQuestion.id, 
              currentUser.uid
            );
            
            if (existingAnswer) {
              // Fill user data from local state
              const answerWithUserData = {
                ...existingAnswer,
                userEmail: userData.email,
                userDisplayName: userData.displayName || userData.fullName
              };
              setExistingAnswer(answerWithUserData);
              setUserAnswer(existingAnswer.content);
            }
          }
        } catch (error) {
          console.error('Error loading data:', error);
          setError('Error al cargar los datos');
        }
      }
      setIsLoading(false);
    };

    loadData();
  }, []);

  const handleSubmitAnswer = async () => {
    if (!userAnswer.trim() || !dailyQuestion || !user) {
      return;
    }
    
    setIsSubmitting(true);
    setError('');
    
    try {
      await AnswersService.createOrUpdateAnswer(
        dailyQuestion.id,
        userAnswer.trim(),
        user.id
      );
      
      // Update existing answer state
      if (existingAnswer) {
        setExistingAnswer({
          ...existingAnswer,
          content: userAnswer.trim(),
          updatedAt: new Date()
        });
      } else {
        // Create a new answer object for state
        const newAnswer: Answer = {
          id: '', // Will be set by the service
          questionId: dailyQuestion.id,
          question: dailyQuestion,
          content: userAnswer.trim(),
          userId: user.id,
          userEmail: user.email,
          userDisplayName: user.displayName || user.fullName,
          createdAt: new Date(),
          updatedAt: new Date()
        };
        setExistingAnswer(newAnswer);
      }
      
      toast.success(existingAnswer ? '¡Respuesta actualizada correctamente!' : '¡Respuesta enviada correctamente!');
    } catch (error) {
      console.error('Error submitting answer:', error);
      toast.error('Error al enviar la respuesta');
      setError('Error al enviar la respuesta');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <Typography variant="p">Cargando...</Typography>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <Typography variant="h1" className="text-3xl font-bold">
            Pregunta del Día
          </Typography>
          <Typography variant="muted" className="text-muted-foreground">
            {new Date().toLocaleDateString('es-ES', { 
              weekday: 'long', 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            })}
          </Typography>
        </div>

        {dailyQuestion ? (
          <div className="grid gap-6">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div className="space-y-1">
                    <CardTitle className="text-xl">{dailyQuestion.title}</CardTitle>
                    <CardDescription>
                      {dailyQuestion.content}
                    </CardDescription>
                  </div>
                  <div className="flex gap-2">
                    {dailyQuestion.category && (
                      <Badge variant="secondary">{dailyQuestion.category}</Badge>
                    )}
                    {dailyQuestion.difficulty && (
                      <Badge variant={
                        dailyQuestion.difficulty === 'easy' ? 'default' :
                        dailyQuestion.difficulty === 'medium' ? 'secondary' : 'destructive'
                      }>
                        {dailyQuestion.difficulty}
                      </Badge>
                    )}
                  </div>
                </div>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>
                  {existingAnswer ? 'Tu Respuesta' : 'Tu Respuesta'}
                </CardTitle>
                <CardDescription>
                  {existingAnswer 
                    ? 'Edita tu respuesta a la pregunta del día' 
                    : 'Escribe tu respuesta a la pregunta del día'
                  }
                </CardDescription>
                {existingAnswer && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <span>Última actualización: {new Date(existingAnswer.updatedAt).toLocaleString()}</span>
                  </div>
                )}
              </CardHeader>
              <CardContent className="space-y-4">
                <Textarea
                  placeholder="Escribe tu respuesta aquí..."
                  value={userAnswer}
                  onChange={(e) => setUserAnswer(e.target.value)}
                  className="min-h-[200px]"
                />
                {error && (
                  <div className="text-sm text-red-500">
                    {error}
                  </div>
                )}
                <div className="flex justify-end">
                  <Button 
                    onClick={handleSubmitAnswer}
                    disabled={!userAnswer.trim() || isSubmitting}
                  >
                    {isSubmitting 
                      ? 'Guardando...' 
                      : existingAnswer 
                        ? 'Actualizar Respuesta' 
                        : 'Enviar Respuesta'
                    }
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        ) : (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Typography variant="h3" className="text-lg font-medium text-muted-foreground mb-2">
                No hay pregunta del día disponible
              </Typography>
              <Typography variant="muted" className="text-center mb-4">
                Vuelve mañana para ver la nueva pregunta del día
              </Typography>
              <Button variant="outline">
                Ver Preguntas Anteriores
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Stats Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Días Consecutivos</CardTitle>
            </CardHeader>
            <CardContent>
              <Typography variant="h2" className="text-2xl font-bold">
                0
              </Typography>
              <Typography variant="muted" className="text-xs">
                Respondiendo preguntas
              </Typography>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Respuestas Totales</CardTitle>
            </CardHeader>
            <CardContent>
              <Typography variant="h2" className="text-2xl font-bold">
                0
              </Typography>
              <Typography variant="muted" className="text-xs">
                Preguntas respondidas
              </Typography>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Racha Actual</CardTitle>
            </CardHeader>
            <CardContent>
              <Typography variant="h2" className="text-2xl font-bold">
                0
              </Typography>
              <Typography variant="muted" className="text-xs">
                Días seguidos
              </Typography>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
