'use client';

import { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/dashboard-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Typography } from '@/components/ui/typography';
import { Button } from '@/components/ui/button';
import { AuthService } from '@/lib/auth';
import { QuestionService } from '@/lib/questions';
import { User, Question } from '@/lib/types';

export default function Dashboard() {
  const [user, setUser] = useState<User | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      const currentUser = AuthService.getCurrentUser();
      if (currentUser) {
        try {
          const userData = await AuthService.getUserData(currentUser.uid);
          setUser(userData);
          
          const userQuestions = await QuestionService.getQuestionsByUser(currentUser.uid);
          setQuestions(userQuestions);
        } catch (error) {
          console.error('Error loading user data:', error);
        }
      }
      setIsLoading(false);
    };

    loadData();
  }, []);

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
            Dashboard
          </Typography>
          <Typography variant="muted" className="text-muted-foreground">
            Bienvenido de vuelta, {user?.displayName || user?.fullName || user?.email}
          </Typography>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Total Preguntas</CardTitle>
              <CardDescription>Preguntas que has creado</CardDescription>
            </CardHeader>
            <CardContent>
              <Typography variant="h2" className="text-3xl font-bold">
                {questions.length}
              </Typography>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Actividad Reciente</CardTitle>
              <CardDescription>Tus últimas preguntas</CardDescription>
            </CardHeader>
            <CardContent>
              {questions.length > 0 ? (
                <div className="space-y-2">
                  {questions.slice(0, 3).map((question) => (
                    <div key={question.id} className="p-2 bg-muted rounded">
                      <Typography variant="small" className="font-medium">
                        {question.title}
                      </Typography>
                      <Typography variant="muted" className="text-xs">
                        {new Date(question.createdAt).toLocaleDateString()}
                      </Typography>
                    </div>
                  ))}
                </div>
              ) : (
                <Typography variant="muted">No hay preguntas aún</Typography>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Acciones Rápidas</CardTitle>
              <CardDescription>¿Qué te gustaría hacer?</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button className="w-full" variant="outline">
                Crear Nueva Pregunta
              </Button>
              <Button className="w-full" variant="outline">
                Ver Todas las Preguntas
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}