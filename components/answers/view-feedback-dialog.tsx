'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Typography } from '@/components/ui/typography';
import { Answer, Feedback } from '@/lib/types';

interface ViewFeedbackDialogProps {
  isOpen: boolean;
  onClose: () => void;
  answer: Answer | null;
  onGetExistingFeedback: (answerId: string) => Promise<Feedback | null>;
}

export function ViewFeedbackDialog({ 
  isOpen, 
  onClose, 
  answer, 
  onGetExistingFeedback 
}: ViewFeedbackDialogProps) {
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // Load feedback when dialog opens
  useEffect(() => {
    if (answer && isOpen) {
      console.log('💬 Loading feedback for answer:', answer.id);
      loadFeedback();
    }
    setError('');
  }, [answer, isOpen]);

  const loadFeedback = async () => {
    if (!answer) return;
    
    try {
      setIsLoading(true);
      const existingFeedback = await onGetExistingFeedback(answer.id);
      console.log('💬 Feedback loaded:', existingFeedback);
      setFeedback(existingFeedback);
    } catch (err) {
      console.error('Error loading feedback:', err);
      setError('Error al cargar el feedback');
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setFeedback(null);
    setError('');
    onClose();
  };

  if (!answer) return null;

  return (
    <div className={`fixed inset-0 z-50 ${isOpen ? 'block' : 'hidden'}`}>
      <div className="fixed inset-0 bg-black/50" onClick={handleClose} />
      <div className="fixed inset-0 flex items-center justify-center p-4">
        <div className="bg-background border rounded-lg shadow-lg max-w-2xl w-full max-h-[80vh] overflow-hidden">
          <div className="flex flex-col h-full">
            <div className="flex items-center justify-between p-6 border-b">
              <Typography variant="h3" className="text-lg font-semibold">
                Feedback de tu Respuesta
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
                    Tu respuesta:
                  </Typography>
                  <Typography variant="small" className="text-muted-foreground">
                    {answer.content}
                  </Typography>
                </div>
              </div>

              {/* Feedback content */}
              <div className="space-y-4">
                <Typography variant="small" className="font-medium text-muted-foreground">
                  Feedback:
                </Typography>
                
                {isLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <Typography variant="small" className="text-muted-foreground">
                      Cargando feedback...
                    </Typography>
                  </div>
                ) : error ? (
                  <div className="flex items-center justify-center py-8">
                    <Typography variant="small" className="text-red-500">
                      {error}
                    </Typography>
                  </div>
                ) : feedback ? (
                  <div className="bg-muted/50 p-4 rounded-lg">
                    <Typography variant="small" className="whitespace-pre-wrap">
                      {feedback.content}
                    </Typography>
                    <div className="mt-2 pt-2 border-t border-muted">
                      <Typography variant="small" className="text-muted-foreground">
                        Recibido el {new Date(feedback.createdAt).toLocaleDateString('es-ES', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </Typography>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-center py-8">
                    <div className="text-center space-y-2">
                      <Typography variant="small" className="text-muted-foreground">
                        Aún no tienes feedback para esta respuesta
                      </Typography>
                      <Typography variant="small" className="text-muted-foreground">
                        Un instructor revisará tu respuesta y te dará feedback pronto
                      </Typography>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex justify-end pt-4">
                <Button onClick={handleClose}>
                  Cerrar
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
