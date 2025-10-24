export interface IUser {
  id: number;
  email: string;
  password: string;
  role: 'user' | 'admin';
  name?: string;
  created_at: Date;
  updated_at: Date;
}

export interface ITask {
  id: number;
  title: string;
  description?: string;
  status: 'todo' | 'in_progress' | 'done';
  userId: number;
  start_time?: Date;
  end_time?: Date;
  created_at: Date;
  updated_at: Date;
}