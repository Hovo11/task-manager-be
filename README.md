<p align="center">
  <a href="http://nestjs.com/" target="blank"><img src="https://nestjs.com/img/logo-small.svg" width="120" alt="Nest Logo" /></a>
</p>



## Project setup

#  Redis Installation

Download Redis from
https://github.com/tporadowski/redis/releases .zip file
Export in some folder
and after run redis-server.exe
after in another cmd run *./redis-cli ping*
You should do this for being able to use queue

---



```bash
$ npm install
```

## Compile and run the project

```bash
# development
$ npm run start

# watch mode
$ npm run start:dev

# production mode
$ npm run start:prod
```

### Seed the Database

To populate the database with default users and tasks, run:

```bash
npx ts-node --prefer-ts-exts src/seeds/seed.ts
```
### Login  Credentials

- login: admin@example.com
- password: admin123

#  Task Manager Backend

A robust backend API built with **NestJS**, providing task management, authentication, and user management features for the Task Manager application.

---

## 🛠 Tech Stack

- **Backend Framework:** NestJS (TypeScript)
- **Database:** MySQL (via TypeORM)
- **Authentication:** JWT (JSON Web Token)
- **Queues / Background Jobs:** Bull + Redis
- **Validation:** class-validator / class-transformer
- **WebSockets:** Socket.io
- **Testing:** Jest + Supertest

---

## Features

-  **User Authentication & Authorization** using JWT
-  **Task CRUD Operations** (Create, Read, Update, Delete)
-  **Start & End Time Validation** for tasks
-  **Real-time Task Updates** using WebSockets
-  **Background Job Handling** with Bull & Redis
-  **Clean Architecture** using NestJS Modules, Services, and Controllers
-  **Comprehensive Testing** setup with Jest

---

## ⚙️ Environment Setup

Create a `.env` file in the project root:

```env
JWT_SECRET=123144nnajhsduheoruq0ujpaksldlsls
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASS=
DB_NAME=test

