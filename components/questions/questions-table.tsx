import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Typography } from '@/components/ui/typography';
import { Question } from '@/lib/types';

interface QuestionsTableProps {
  questions: Question[];
  onEditQuestion: (question: Question) => void;
  onDeleteQuestion: (questionId: string) => void;
  onToggleDailyQuestion: (questionId: string, isCurrentlyDaily: boolean) => void;
}

export function QuestionsTable({ 
  questions, 
  onEditQuestion, 
  onDeleteQuestion, 
  onToggleDailyQuestion 
}: QuestionsTableProps) {
  const getDifficultyBadgeVariant = (difficulty: string) => {
    switch (difficulty) {
      case 'easy':
        return 'default';
      case 'medium':
        return 'secondary';
      case 'hard':
        return 'destructive';
      default:
        return 'secondary';
    }
  };

  const getDifficultyLabel = (difficulty: string) => {
    switch (difficulty) {
      case 'easy':
        return 'Fácil';
      case 'medium':
        return 'Medio';
      case 'hard':
        return 'Difícil';
      default:
        return difficulty;
    }
  };

  return (
    <div className="space-y-4">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Título</TableHead>
            <TableHead>Categoría</TableHead>
            <TableHead>Dificultad</TableHead>
            <TableHead>Pregunta del Día</TableHead>
            <TableHead>Fecha</TableHead>
            <TableHead className="text-right">Acciones</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {questions.map((question) => (
            <TableRow key={question.id}>
              <TableCell>
                <div className="space-y-1">
                  <Typography variant="small" className="font-medium">
                    {question.title}
                  </Typography>
                  <Typography variant="muted" className="text-xs line-clamp-2">
                    {question.content}
                  </Typography>
                </div>
              </TableCell>
              <TableCell>
                {question.category && (
                  <Badge variant="secondary">{question.category}</Badge>
                )}
              </TableCell>
              <TableCell>
                {question.difficulty && (
                  <Badge variant={getDifficultyBadgeVariant(question.difficulty)}>
                    {getDifficultyLabel(question.difficulty)}
                  </Badge>
                )}
              </TableCell>
              <TableCell>
                <Switch
                  checked={question.isDailyQuestion || false}
                  onCheckedChange={(checked) => 
                    onToggleDailyQuestion(question.id, question.isDailyQuestion || false)
                  }
                />
              </TableCell>
              <TableCell>
                <Typography variant="small" className="text-muted-foreground">
                  {new Date(question.createdAt).toLocaleDateString()}
                </Typography>
              </TableCell>
              <TableCell className="text-right">
                <div className="flex justify-end gap-2">
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => onEditQuestion(question)}
                  >
                    Editar
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => onDeleteQuestion(question.id)}
                  >
                    Eliminar
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
