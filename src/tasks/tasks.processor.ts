import {
  Processor,
  Process,
  OnQueueError,
  OnQueueActive,
  OnQueueFailed,
  OnQueueCompleted,
} from '@nestjs/bull';
import type { Job } from 'bull';
import { Injectable } from '@nestjs/common';
import { Repository } from 'typeorm';
import { Task } from './task.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { TasksGateway } from './tasks.gateway';
@Processor('tasks')
@Injectable()
export class TaskProcessor {
  constructor(
    @InjectRepository(Task)
    private readonly tasksRepo: Repository<Task>,
    private readonly tasksGateway: TasksGateway,
  ) {}

  @Process('save-task')
  async handleSaveTask(job: Job<{ taskData: Task; socketId?: string }>) {
    try {
      const { taskData, socketId } = job.data;

      const task = this.tasksRepo.create(taskData);
      await this.tasksRepo.save(task);
      if (socketId) {
        this.tasksGateway.notifyClient(socketId, 'task-progress', {
          jobId: job.id,
          status: 'finished',
        });
      }
      console.log(`Task saved asynchronously: ${task.id}`);
      return task;
    } catch (err) {
      console.error(`Job ${job.id} failed:`, err);
      throw err;
    }
  }

  @OnQueueError()
  onQueueError(error: Error) {
    console.error('queue error', error);
  }

  @OnQueueActive()
  onQueueActive(job: Job) {
    console.log(`Job ${job.id} started`);
  }

  @OnQueueCompleted()
  onQueueCompleted(job: Job) {
    console.log(`Job ${job.id} completed`);
  }

  @OnQueueFailed()
  onQueueFailed(job: Job, error: Error) {
    console.error(`Job ${job.id} failed:`, error);
  }
}
