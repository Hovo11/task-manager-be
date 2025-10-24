// src/tasks/tasks.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BullModule } from '@nestjs/bull';
import { Task } from './task.entity';
import { User } from '../users/user.entity';
import { TasksService } from './tasks.service';
import { TasksController } from './tasks.controller';
import { TaskProcessor } from './tasks.processor';
import { TasksGateway } from './tasks.gateway';

@Module({
  imports: [
    TypeOrmModule.forFeature([Task, User]),
    BullModule.registerQueue({
      name: 'tasks',
      redis: {
        host: 'localhost',
        port: 6379,
      },
    }),
  ],
  providers: [TasksService, TaskProcessor, TasksGateway],
  controllers: [TasksController],
})
export class TasksModule {}
