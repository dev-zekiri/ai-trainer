'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Typography } from '@/components/ui/typography';
import { Answer, Feedback } from '@/lib/types';

interface FeedbackFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  answer: Answer | null;
  onSubmitFeedback: (answerId: string, content: string) => Promise<void>;
  onGetExistingFeedback: (answerId: string) => Promise<Feedback | null>;
}

export function FeedbackForm({ 
  isOpen, 
  onClose, 
  onSuccess, 
  answer, 
  onSubmitFeedback,
  onGetExistingFeedback
}: FeedbackFormProps) {
  const [content, setContent] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [hasExistingFeedback, setHasExistingFeedback] = useState(false);

  // Load existing feedback when answer changes
  useEffect(() => {
    if (answer && isOpen) {
      console.log('💬 Loading existing feedback for answer:', answer.id);
      loadExistingFeedback();
    }
    setError('');
  }, [answer, isOpen]);

  const loadExistingFeedback = async () => {
    if (!answer) return;
    
    try {
      setIsLoading(true);
      const existingFeedback = await onGetExistingFeedback(answer.id);
      if (existingFeedback) {
        console.log('💬 Found existing feedback:', existingFeedback);
        setContent(existingFeedback.content);
        setHasExistingFeedback(true);
      } else {
        console.log('💬 No existing feedback found');
        setContent('');
        setHasExistingFeedback(false);
      }
    } catch (err) {
      console.error('Error loading existing feedback:', err);
      setError('Error al cargar el feedback existente');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!answer) return;

    setIsLoading(true);
    setError('');

    try {
      await onSubmitFeedback(answer.id, content);
      onSuccess();
      onClose();
    } catch (error: any) {
      setError(error.message || 'Error al enviar el feedback');
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setContent('');
    setError('');
    onClose();
  };

  if (!answer) return null;

  return (
    <div className={`fixed inset-0 z-50 ${isOpen ? 'block' : 'hidden'}`}>
      <div className="fixed inset-0 bg-black/50" onClick={handleClose} />
      <div className="fixed right-0 top-0 h-full w-full max-w-md bg-background border-l shadow-lg">
        <div className="flex flex-col h-full">
          <div className="flex items-center justify-between p-6 border-b">
            <Typography variant="h3" className="text-lg font-semibold">
              {hasExistingFeedback ? 'Editar Feedback' : 'Dar Feedback'}
            </Typography>
            <Button variant="ghost" size="sm" onClick={handleClose}>
              ✕
            </Button>
          </div>
          
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {/* Answer context */}
            <div className="space-y-4">
              <div>
                <Typography variant="small" className="font-medium text-muted-foreground">
                  Pregunta:
                </Typography>
                <Typography variant="small" className="font-medium">
                  {answer.question.title}
                </Typography>
              </div>
              
              <div>
                <Typography variant="small" className="font-medium text-muted-foreground">
                  Respuesta del usuario:
                </Typography>
                <Typography variant="small" className="text-muted-foreground">
                  {answer.content}
                </Typography>
              </div>
              
              <div>
                <Typography variant="small" className="font-medium text-muted-foreground">
                  Usuario:
                </Typography>
                <Typography variant="small">
                  {answer.userDisplayName} ({answer.userEmail})
                </Typography>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="feedback">Tu Feedback</Label>
                <Textarea
                  id="feedback"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Escribe aquí tu feedback constructivo para esta respuesta..."
                  className="min-h-[200px]"
                  required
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
                  {isLoading ? 'Enviando...' : (hasExistingFeedback ? 'Actualizar Feedback' : 'Enviar Feedback')}
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
