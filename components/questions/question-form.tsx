'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Typography } from '@/components/ui/typography';
import { QuestionService } from '@/lib/questions';
import { AuthService } from '@/lib/auth';
import { Question } from '@/lib/types';

interface QuestionFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  question?: Question | null; // For editing
}

export function QuestionForm({ isOpen, onClose, onSuccess, question }: QuestionFormProps) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [isDailyQuestion, setIsDailyQuestion] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // Reset form when question prop changes
  useEffect(() => {
    if (question) {
      setTitle(question.title || '');
      setContent(question.content || '');
      setCategory(question.category || '');
      setDifficulty(question.difficulty || '');
      setIsDailyQuestion(question.isDailyQuestion || false);
    } else {
      setTitle('');
      setContent('');
      setCategory('');
      setDifficulty('');
      setIsDailyQuestion(false);
    }
    setError('');
  }, [question]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const currentUser = AuthService.getCurrentUser();
      if (!currentUser) {
        throw new Error('Usuario no autenticado');
      }

      if (question) {
        // Edit existing question
        await QuestionService.updateQuestion(question.id, {
          title,
          content,
          category: category || undefined,
          difficulty: difficulty as 'easy' | 'medium' | 'hard' || undefined,
        });
        
        // Handle daily question toggle
        if (isDailyQuestion && !question.isDailyQuestion) {
          await QuestionService.setDailyQuestion(question.id);
        }
      } else {
        // Create new question
		console.log('Creating new question:', title, content, currentUser.uid, category, difficulty, isDailyQuestion); 
        await QuestionService.createQuestion(
          title,
          content,
          currentUser.uid,
          category || undefined,
          difficulty as 'easy' | 'medium' | 'hard' || undefined,
          isDailyQuestion
        );
      }

      onSuccess();
      onClose();
    } catch (error: any) {
      setError(error.message || 'Error al guardar la pregunta');
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setTitle('');
    setContent('');
    setCategory('');
    setDifficulty('');
    setIsDailyQuestion(false);
    setError('');
    onClose();
  };

  return (
    <div className={`fixed inset-0 z-50 ${isOpen ? 'block' : 'hidden'}`}>
      <div className="fixed inset-0 bg-black/50" onClick={handleClose} />
      <div className="fixed right-0 top-0 h-full w-full max-w-md bg-background border-l shadow-lg">
        <div className="flex flex-col h-full">
          <div className="flex items-center justify-between p-6 border-b">
            <Typography variant="h3" className="text-lg font-semibold">
              {question ? 'Editar Pregunta' : 'Nueva Pregunta'}
            </Typography>
            <Button variant="ghost" size="sm" onClick={handleClose}>
              ✕
            </Button>
          </div>
          
          <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
            <div className="space-y-2">
              <Label htmlFor="title">Título</Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ingresa el título de la pregunta"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="content">Contenido de la Pregunta</Label>
              <Textarea
                id="content"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Escribe aquí el contenido de tu pregunta..."
                className="min-h-[200px]"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="category">Categoría</Label>
                <Input
                  id="category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder="Ej: Programación"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="difficulty">Dificultad</Label>
                <Select value={difficulty} onValueChange={setDifficulty}>
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="easy">Fácil</SelectItem>
                    <SelectItem value="medium">Medio</SelectItem>
                    <SelectItem value="hard">Difícil</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
              <div className="space-y-1">
                <Label htmlFor="daily-question">Pregunta del Día</Label>
                <Typography variant="small" className="text-muted-foreground">
                  Marca esta pregunta como la pregunta del día
                </Typography>
              </div>
              <Switch
                id="daily-question"
                checked={isDailyQuestion}
                onCheckedChange={setIsDailyQuestion}
              />
            </div>

            {error && (
              <Typography variant="small" className="text-red-500">
                {error}
              </Typography>
            )}

            <div className="flex gap-3 pt-4">
              <Button type="button" variant="outline" onClick={handleClose} className="flex-1">
                Cancelar
              </Button>
              <Button type="submit" disabled={isLoading} className="flex-1">
                {isLoading ? 'Guardando...' : question ? 'Actualizar' : 'Crear'}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
