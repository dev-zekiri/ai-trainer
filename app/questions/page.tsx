"use client";

import { useState } from "react";
import { DashboardLayout } from "@/components/dashboard-layout";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Typography } from "@/components/ui/typography";
import { Button } from "@/components/ui/button";
import { QuestionForm } from "@/components/questions/question-form";
import { EmptyQuestionsState } from "@/components/questions/empty-questions-state";
import { QuestionsTable } from "@/components/questions/questions-table";
import { useQuestions } from "@/hooks/use-questions";
import { Question } from "@/lib/types";

export default function QuestionsPage() {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);

  const {
    questions,
    isLoading,
    error,
    isAuthenticated,
    loadQuestions,
    deleteQuestion,
    toggleDailyQuestion,
  } = useQuestions();

  const handleCreateQuestion = () => {
    setEditingQuestion(null);
    setIsFormOpen(true);
  };

  const handleEditQuestion = (question: Question) => {
    setEditingQuestion(question);
    setIsFormOpen(true);
  };

  const handleDeleteQuestion = async (questionId: string) => {
    if (confirm("¿Estás seguro de que quieres eliminar esta pregunta?")) {
      try {
        await deleteQuestion(questionId);
      } catch (error) {
        alert("Error al eliminar la pregunta");
      }
    }
  };

  const handleToggleDailyQuestion = async (
    questionId: string,
    isCurrentlyDaily: boolean
  ) => {
    try {
      await toggleDailyQuestion(questionId, isCurrentlyDaily);
    } catch (error) {
      alert("Error al cambiar el estado de la pregunta del día");
    }
  };

  const handleFormSuccess = async () => {
    await loadQuestions();
    setIsFormOpen(false);
  };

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
          <Typography variant="p">Cargando preguntas...</Typography>
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <Typography variant="p" className="text-red-500">
            {error}
          </Typography>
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
              Preguntas
            </Typography>
            <Typography variant="muted" className="text-muted-foreground">
              Gestiona tus preguntas de entrenamiento
            </Typography>
          </div>
          <Button onClick={handleCreateQuestion}>Crear Nueva Pregunta</Button>
        </div>

        {questions.length === 0 ? (
          <EmptyQuestionsState onCreateQuestion={handleCreateQuestion} />
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>Lista de Preguntas</CardTitle>
              <CardDescription>
                Gestiona tus preguntas y configura cuál será la pregunta del día
              </CardDescription>
            </CardHeader>
            <CardContent>
              <QuestionsTable
                questions={questions}
                onEditQuestion={handleEditQuestion}
                onDeleteQuestion={handleDeleteQuestion}
                onToggleDailyQuestion={handleToggleDailyQuestion}
              />
            </CardContent>
          </Card>
        )}

        <QuestionForm
          isOpen={isFormOpen}
          onClose={() => setIsFormOpen(false)}
          onSuccess={handleFormSuccess}
          question={editingQuestion}
        />
      </div>
    </DashboardLayout>
  );
}
