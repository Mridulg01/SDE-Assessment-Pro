# 🚀 SDE Intern Assessment — NestJS Task Management API

A production-grade REST API built with **NestJS**, **PostgreSQL**, **TypeORM**, and **JWT Auth**.  
Implements full CRUD for tasks, role-based access control (RBAC), interactive Swagger docs, and pagination.

---

## ✨ Features

| Feature | Details |
|---|---|
| **Framework** | NestJS with TypeScript |
| **Database** | PostgreSQL via TypeORM |
| **Authentication** | JWT Bearer tokens + bcrypt password hashing |
| **Authorization** | Role-Based Access Control (`user` / `admin`) |
| **Task CRUD** | Create, Read, Update, Delete with ownership enforcement |
| **Filtering & Search** | Filter by status, search by title/description |
| **Pagination** | `limit` + `offset` query parameters |
| **Swagger UI** | Interactive API docs at `/api/docs` |
| **Input Validation** | `class-validator` with strict whitelisting |
| **Serialization** | `ClassSerializerInterceptor` hides sensitive fields (e.g. `passwordHash`) |
| **Unit Tests** | Jest test suites for all modules |
| **Docker** | One-command PostgreSQL setup |

---

## 🏁 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) v18+
- [Docker Desktop](https://www.docker.com/)
- [Git](https://git-scm.com/)

---

### 1. Clone the repository

```bash
git clone <YOUR_GITHUB_REPO_URL>
cd SDE-Assesment-main
```

---

### 2. Start PostgreSQL with Docker

```bash
docker-compose up -d
```

> This starts a PostgreSQL instance pre-configured with:  
> - **User:** `nestuser`  
> - **Password:** `nestpassword`  
> - **Database:** `nestdb`  
> - **Port:** `5432`

---

### 3. Configure environment variables (optional)

The app runs out-of-the-box with sensible defaults. To override, create a `.env` file:

```env
# .env
DB_HOST=localhost
DB_PORT=5432
DB_USER=nestuser
DB_PASSWORD=nestpassword
DB_NAME=nestdb
JWT_SECRET=your-super-secret-key
PORT=3000
```

---

### 4. Install dependencies

```bash
npm install
```

---

### 5. Start the development server

```bash
npm run start:dev
```

The API will be live at: **`http://localhost:3000/api`**

---

## 📖 Interactive API Docs (Swagger)

Once the server is running, open:

**➡️ [http://localhost:3000/api/docs](http://localhost:3000/api/docs)**

To test protected endpoints:
1. Call `POST /api/auth/signup` to register.
2. Call `POST /api/auth/signin` to get your JWT token.
3. Click **"Authorize 🔒"** at the top of the Swagger page and paste the token.
4. All protected endpoints are now unlocked!

---

## 🗺️ API Reference

### Auth Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/api/auth/signup` | ❌ Public | Register a new user (optional `role: "admin"`) |
| `POST` | `/api/auth/signin` | ❌ Public | Login and receive a JWT token |

**Signup body example:**
```json
{
  "username": "john_doe",
  "password": "Str0ng!Pass",
  "role": "user"
}
```

**Signin response example:**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

---

### Task Endpoints (🔒 Requires JWT)

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/tasks` | Create a new task |
| `GET` | `/api/tasks` | Get all your tasks (with filters & pagination) |
| `GET` | `/api/tasks/:id` | Get a specific task by ID |
| `PATCH` | `/api/tasks/:id` | Update a task (title, description, status, isCompleted) |
| `DELETE` | `/api/tasks/:id` | Delete a task |

**Filtering & Pagination query params for `GET /api/tasks`:**

| Param | Type | Default | Description |
|-------|------|---------|-------------|
| `status` | `OPEN \| IN_PROGRESS \| DONE` | — | Filter by task status |
| `search` | `string` | — | Search in title or description |
| `limit` | `number` | `10` | Max results per page |
| `offset` | `number` | `0` | Number of results to skip |

**Example:** `GET /api/tasks?status=OPEN&search=backend&limit=5&offset=0`

---

### Admin Endpoints (🔒 Requires JWT + `admin` role)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/api/admin/users` | 🔑 Admin | List all registered users |

> To create an admin user, pass `"role": "admin"` in the signup body.

---

## 🔐 Role-Based Access Control

The API supports two roles:

| Role | Permissions |
|------|-------------|
| `user` (default) | Full CRUD on **their own tasks only** |
| `admin` | All user permissions + access to admin endpoints |

Roles are embedded in the JWT token and validated by the `RolesGuard` on every request.

---

## 🧪 Running Tests

```bash
# Run all unit tests
npm run test

# Run with coverage report
npm run test:cov
```

---

## 🐳 Docker Commands

```bash
# Start the database
docker-compose up -d

# Stop the database
docker-compose down

# View database logs
docker-compose logs -f
```

---

## 📁 Project Structure

```
src/
├── auth/
│   ├── dto/                    # AuthCredentialsDto
│   ├── auth.controller.ts      # POST /auth/signup, /auth/signin
│   ├── auth.service.ts         # Business logic
│   ├── auth.module.ts
│   ├── jwt.strategy.ts         # Passport JWT strategy
│   ├── roles.decorator.ts      # @Roles() decorator
│   └── roles.guard.ts          # RolesGuard for RBAC
├── tasks/
│   ├── dto/                    # CreateTaskDto, UpdateTaskDto, GetTasksFilterDto
│   ├── entities/               # Task entity
│   ├── tasks.controller.ts     # CRUD endpoints
│   ├── tasks.service.ts        # Business logic
│   └── tasks.module.ts
├── users/
│   ├── entities/               # User entity (with role)
│   ├── admin.controller.ts     # GET /admin/users
│   ├── users.service.ts
│   ├── users.module.ts
│   └── user-role.enum.ts       # UserRole enum (USER | ADMIN)
├── app.module.ts
└── main.ts                     # Bootstrap + Swagger setup
```

---

## 🛡️ Security Notes

- Passwords are hashed with `bcrypt` (never stored in plaintext).
- Sensitive fields like `passwordHash` are excluded from all API responses via `@Exclude()`.
- JWT tokens expire after **1 hour**.
- Strict input validation rejects unknown/extra fields.
- Users can only access their **own** tasks (ownership enforced at query level).
