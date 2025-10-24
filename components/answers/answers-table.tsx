import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Typography } from '@/components/ui/typography';
import { Answer, User } from '@/lib/types';

interface AnswersTableProps {
  answers: Answer[];
  onGiveFeedback: (answer: Answer) => void;
  onViewFeedback: (answer: Answer) => void;
  currentUser: User | null;
}

export function AnswersTable({ answers, onGiveFeedback, onViewFeedback, currentUser }: AnswersTableProps) {
  if (answers.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <Typography variant="h3" className="text-lg font-semibold mb-2">
          No hay respuestas
        </Typography>
        <Typography variant="muted" className="text-muted-foreground">
          No se han encontrado respuestas para mostrar.
        </Typography>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Pregunta</TableHead>
            <TableHead>Respuesta</TableHead>
            <TableHead>Usuario</TableHead>
            <TableHead>Fecha</TableHead>
            <TableHead className="text-right">Acciones</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {answers.map((answer) => (
            <TableRow key={answer.id}>
              <TableCell>
                <div className="space-y-1">
                  <Typography variant="small" className="font-medium">
                    {answer.question.title}
                  </Typography>
                  <Typography variant="muted" className="text-xs line-clamp-2">
                    {answer.question.content}
                  </Typography>
                </div>
              </TableCell>
              <TableCell>
                <Typography variant="small" className="line-clamp-3">
                  {answer.content}
                </Typography>
              </TableCell>
              <TableCell>
                <div className="space-y-1">
                  <Typography variant="small" className="font-medium">
                    {answer.userDisplayName}
                  </Typography>
                  <Typography variant="muted" className="text-xs">
                    {answer.userEmail}
                  </Typography>
                </div>
              </TableCell>
              <TableCell>
                <Typography variant="small" className="text-muted-foreground">
                  {new Date(answer.createdAt).toLocaleDateString()}
                </Typography>
              </TableCell>
              <TableCell className="text-right">
                {currentUser?.role === 'admin' ? (
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => onGiveFeedback(answer)}
                  >
                    Dar Feedback
                  </Button>
                ) : (
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => onViewFeedback(answer)}
                  >
                    Ver Feedback
                  </Button>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
