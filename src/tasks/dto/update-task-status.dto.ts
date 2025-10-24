import { IsEnum } from 'class-validator';

export class UpdateTaskStatusDto {
  @IsEnum(['todo', 'in_progress', 'done'])
  status: 'todo' | 'in_progress' | 'done';
}
