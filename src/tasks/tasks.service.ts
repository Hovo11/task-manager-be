import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  Repository,
  Between,
  LessThan,
  MoreThan,
  Not,
  Like,
  FindOptionsWhere,
} from 'typeorm';
import { Task } from './task.entity';
import { User } from '../users/user.entity';
import { CreateTaskDto } from './dto/create-task.dto';
import { InjectQueue } from '@nestjs/bull';
import type { Queue } from 'bull';
import { UpdateTaskDto } from './dto/update-task.dto';
import { QueryTaskDto } from './dto/query-task.dto';
import { classToPlain } from 'class-transformer';
import { TaskResponseDto } from './dto/task-response.dto';

@Injectable()
export class TasksService {
  constructor(
    @InjectRepository(Task)
    private readonly tasksRepo: Repository<TaskResponseDto>,
    @InjectRepository(User)
    private readonly usersRepo: Repository<User>,
    @InjectQueue('tasks') private readonly taskQueue: Queue,
  ) {}

  async createTask(dto: CreateTaskDto) {
    const user = await this.usersRepo.findOne({ where: { id: dto.userId } });
    if (!user) throw new NotFoundException('User not found');

    const start = dto.start_time ? new Date(dto.start_time) : undefined;
    const end = dto.end_time ? new Date(dto.end_time) : undefined;

    if (start && end && start >= end)
      throw new BadRequestException(
        'Invalid timeline: start_time must be before end_time',
      );
    console.log('------------------------------------', dto);
    if (start && end) {
      const overlap = await this.tasksRepo.findOne({
        where: [
          { user: { id: user.id }, start_time: Between(start, end) },
          { user: { id: user.id }, end_time: Between(start, end) },
          {
            user: { id: user.id },
            start_time: LessThan(start),
            end_time: MoreThan(end),
          },
        ],
      });

      if (overlap)
        throw new BadRequestException(
          'User already has a task during this time',
        );
    }

    const taskData = {
      title: dto.title,
      description: dto.description,
      status: dto.status || 'todo',
      user,
      userId: user.id,
      start_time: start,
      end_time: end,
    };
    console.log('TEsts', dto?.socketId);
    const job = await this.taskQueue.add('save-task', {
      taskData,
      socketId: dto?.socketId,
    });
    return {
      message: 'Task will be saved asynchronously',
      jobId: job.id,
    };
  }

  async findByUser(userId: number): Promise<TaskResponseDto[]> {
    return this.tasksRepo.find({
      where: { user: { id: userId } },
      relations: ['user'],
    });
  }

  async updateTask(id: number, dto: UpdateTaskDto) {
    const task = await this.tasksRepo.findOne({ where: { id } });
    if (!task) throw new NotFoundException('Task not found');

    const userId = dto.userId ?? task.userId;
    const user = await this.usersRepo.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');

    const start = dto.start_time ? new Date(dto.start_time) : task.start_time;
    const end = dto.end_time ? new Date(dto.end_time) : task.end_time;

    if (start && end && start >= end)
      throw new BadRequestException(
        'Invalid timeline: start_time must be before end_time',
      );

    if (start && end) {
      const overlap = await this.tasksRepo.findOne({
        where: [
          {
            user: { id: user.id },
            start_time: Between(start, end),
            id: Not(task.id),
          },
          {
            user: { id: user.id },
            end_time: Between(start, end),
            id: Not(task.id),
          },
          {
            user: { id: user.id },
            start_time: LessThan(start),
            end_time: MoreThan(end),
            id: Not(task.id),
          },
        ],
      });

      if (overlap)
        throw new BadRequestException(
          'User already has a task during this time',
        );
    }

    Object.assign(task, {
      ...dto,
      user,
      userId: user.id,
      start_time: start,
      end_time: end,
    });

    return this.tasksRepo.save(task);
  }
  async findAll(): Promise<TaskResponseDto[]> {
    return this.tasksRepo.find({ relations: ['user'] });
  }

  async findTasks(query: QueryTaskDto): Promise<TaskResponseDto[]> {
    const where: FindOptionsWhere<Task>[] = [];

    if (query.search) {
      where.push({ title: Like(`%${query.search}%`) });
      where.push({ description: Like(`%${query.search}%`) });
    }

    if (query.status) {
      if (where.length > 0) {
        where.forEach((cond) => (cond.status = query.status));
      } else {
        where.push({ status: query.status });
      }
    }

    if (query.userId) {
      if (where.length > 0) {
        where.forEach((cond) => (cond.userId = query.userId));
      } else {
        where.push({ userId: query.userId });
      }
    }

    const finalWhere = where.length > 0 ? where : {};

    const tasks = await this.tasksRepo.find({
      where: finalWhere,
      relations: ['user'],
      order: { start_time: 'ASC' },
    });

    return classToPlain(tasks) as TaskResponseDto[];
  }
  async deleteTask(id: number) {
    const task = await this.tasksRepo.findOne({ where: { id } });
    if (!task) throw new NotFoundException('Task not found');

    await this.tasksRepo.remove(task);
    return { message: 'Task deleted successfully' };
  }

  async updateTaskStatus(id: number, status: 'todo' | 'in_progress' | 'done') {
    const task = await this.tasksRepo.findOne({ where: { id } });
    if (!task) throw new NotFoundException('Task not found');
    task.status = status;
    return this.tasksRepo.save(task);
  }
}
