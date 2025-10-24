'use client';

import { useState } from 'react';
import { DashboardLayout } from '@/components/dashboard-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Typography } from '@/components/ui/typography';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AnswersTable } from '@/components/answers/answers-table';
import { Answer, User } from '@/lib/types';
import { useAnswers } from '@/hooks/use-answers';
import { FeedbackForm } from '@/components/answers/feedback-form';
import { ViewFeedbackDialog } from '@/components/answers/view-feedback-dialog';

export default function AnswersPage() {
  const [isFeedbackFormOpen, setIsFeedbackFormOpen] = useState(false);
  const [isViewFeedbackOpen, setIsViewFeedbackOpen] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState<Answer | null>(null);
  const [userFilter, setUserFilter] = useState<string>('all');
  
  const { answers, users, user, isLoading, error, isAuthenticated, loadAnswers, createFeedback, getExistingFeedback } = useAnswers();

  const handleGiveFeedback = (answer: Answer) => {
    setSelectedAnswer(answer);
    setIsFeedbackFormOpen(true);
  };

  const handleViewFeedback = (answer: Answer) => {
    setSelectedAnswer(answer);
    setIsViewFeedbackOpen(true);
  };

  const handleFeedbackSuccess = async () => {
    await loadAnswers();
    setIsFeedbackFormOpen(false);
    setSelectedAnswer(null);
  };

  const filteredAnswers = userFilter === 'all' 
    ? answers 
    : answers.filter((answer: Answer) => answer.userId === userFilter);

  if (!isAuthenticated) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <Typography variant="p">No autenticado. Redirigiendo...</Typography>
        </div>
      </DashboardLayout>
    );
  }

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <Typography variant="p">Cargando respuestas...</Typography>
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <Typography variant="p" className="text-red-500">{error}</Typography>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <Typography variant="h1" className="text-3xl font-bold">
              Respuestas
            </Typography>
            <Typography variant="muted" className="text-muted-foreground">
              Revisa las respuestas y proporciona feedback
            </Typography>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Typography variant="small" className="text-sm font-medium">
                Filtrar por usuario:
              </Typography>
              <Select value={userFilter} onValueChange={setUserFilter}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Seleccionar usuario" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos los usuarios</SelectItem>
                  {users.map((user: User) => (
                    <SelectItem key={user.id} value={user.id}>
                      {user.displayName || user.fullName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Lista de Respuestas</CardTitle>
            <CardDescription>
              Revisa las respuestas de los usuarios y proporciona feedback constructivo
            </CardDescription>
          </CardHeader>
          <CardContent>
            <AnswersTable
              answers={filteredAnswers}
              onGiveFeedback={handleGiveFeedback}
              onViewFeedback={handleViewFeedback}
              currentUser={user}
            />
          </CardContent>
        </Card>

        <FeedbackForm
          isOpen={isFeedbackFormOpen}
          onClose={() => setIsFeedbackFormOpen(false)}
          onSuccess={handleFeedbackSuccess}
          answer={selectedAnswer}
          onSubmitFeedback={createFeedback}
          onGetExistingFeedback={getExistingFeedback}
        />

        <ViewFeedbackDialog
          isOpen={isViewFeedbackOpen}
          onClose={() => setIsViewFeedbackOpen(false)}
          answer={selectedAnswer}
          onGetExistingFeedback={getExistingFeedback}
        />
      </div>
    </DashboardLayout>
  );
}
