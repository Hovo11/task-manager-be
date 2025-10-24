import { DataSource } from 'typeorm';
import { config } from 'dotenv';
import * as bcrypt from 'bcrypt';
import { User, UserRole } from '../users/user.entity';
import { Task } from '../tasks/task.entity';

config(); // load .env

const AppDataSource = new DataSource({
  type: 'mysql',
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  username: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME,
  entities: [User, Task],
  synchronize: true, // dev only
});

async function seed() {
  await AppDataSource.initialize();

  const userRepo = AppDataSource.getRepository(User);
  // const taskRepo = AppDataSource.getRepository(Task);

  const userCount = await userRepo.count();
  if (userCount > 0) {
    console.log('Users already seeded');
    await AppDataSource.destroy();
    return;
  }

  // Create users
  const users = userRepo.create([
    {
      name: 'Admin User',
      email: 'admin@example.com',
      role: UserRole.ADMIN,
      password: await bcrypt.hash('admin123', 10),
    },
    {
      name: 'Alice Admin',
      email: 'alice.admin@example.com',
      role: UserRole.ADMIN,
      password: await bcrypt.hash('alice123', 10),
    },
    {
      name: 'John Doe',
      email: 'john.doe@example.com',
      role: UserRole.USER,
      password: await bcrypt.hash('user123', 10),
    },
    {
      name: 'Jane Smith',
      email: 'jane.smith@example.com',
      role: UserRole.USER,
      password: await bcrypt.hash('user123', 10),
    },
    {
      name: 'Bob Brown',
      email: 'bob.brown@example.com',
      role: UserRole.USER,
      password: await bcrypt.hash('user123', 10),
    },
    {
      name: 'Carol White',
      email: 'carol.white@example.com',
      role: UserRole.USER,
      password: await bcrypt.hash('user123', 10),
    },
  ]);

  await userRepo.save(users);

  // const tasks = taskRepo.create([
  //   {
  //     title: 'Task 1',
  //     description: 'First task',
  //     status: 'todo',
  //     user: users[2],
  //     userId: users[2].id,
  //   },
  //   {
  //     title: 'Task 2',
  //     description: 'Second task',
  //     status: 'in_progress',
  //     user: users[3],
  //     userId: users[3].id,
  //   },
  //   {
  //     title: 'Task 3',
  //     description: 'Third task',
  //     status: 'done',
  //     user: users[4],
  //     userId: users[4].id,
  //   },
  // ]);

  // await taskRepo.save(tasks);

  await AppDataSource.destroy();
}

seed().catch((err) => {
  console.log('err', err);
  process.exit(1);
});
