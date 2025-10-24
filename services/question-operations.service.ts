import { Question } from '@/lib/types';

export interface QuestionOperations {
  onEdit: (question: Question) => void;
  onDelete: (questionId: string) => Promise<void>;
  onToggleDaily: (questionId: string, isCurrentlyDaily: boolean) => Promise<void>;
}

export class QuestionOperationsService implements QuestionOperations {
  constructor(
    private onEditCallback: (question: Question) => void,
    private onDeleteCallback: (questionId: string) => Promise<void>,
    private onToggleDailyCallback: (questionId: string, isCurrentlyDaily: boolean) => Promise<void>
  ) {}

  onEdit(question: Question): void {
    this.onEditCallback(question);
  }

  async onDelete(questionId: string): Promise<void> {
    await this.onDeleteCallback(questionId);
  }

  async onToggleDaily(questionId: string, isCurrentlyDaily: boolean): Promise<void> {
    await this.onToggleDailyCallback(questionId, isCurrentlyDaily);
  }
}
