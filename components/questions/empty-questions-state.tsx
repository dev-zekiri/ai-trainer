import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Typography } from '@/components/ui/typography';

interface EmptyQuestionsStateProps {
  onCreateQuestion: () => void;
}

export function EmptyQuestionsState({ onCreateQuestion }: EmptyQuestionsStateProps) {
  return (
    <Card>
      <CardContent className="flex flex-col items-center justify-center py-12">
        <Typography variant="h3" className="text-lg font-medium text-muted-foreground mb-2">
          No hay preguntas aún
        </Typography>
        <Typography variant="muted" className="text-center mb-4">
          Comienza creando tu primera pregunta de entrenamiento
        </Typography>
        <Button onClick={onCreateQuestion}>
          Crear Primera Pregunta
        </Button>
      </CardContent>
    </Card>
  );
}
