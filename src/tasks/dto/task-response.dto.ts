import { Expose, Type } from 'class-transformer';
import { UserResponseDto } from '../../users/dto/user-response.dto';

export class TaskResponseDto {
  @Expose()
  id: number;

  @Expose()
  title: string;

  @Expose()
  description?: string;

  @Expose()
  status: 'todo' | 'in_progress' | 'done';

  @Expose()
  userId: number;

  @Expose()
  start_time?: Date;

  @Expose()
  end_time?: Date;

  @Expose()
  created_at: Date;

  @Expose()
  updated_at: Date;

  @Expose()
  @Type(() => UserResponseDto)
  user: UserResponseDto;
}
