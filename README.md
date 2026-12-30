# Task Tracker (MERN)

A small full-stack task tracker built with MongoDB, Express, React and Node.js. Users can register, log in, and manage only their own tasks.

## Requirements
- Node.js 18+
- MongoDB (local instance or MongoDB Atlas)
- npm

## Project structure
```text
task-tracker/
  backend/
    src/
      config/db.js
      middleware/auth.js
      middleware/errorHandler.js
      models/User.js
      models/Task.js
      routes/auth.routes.js
      routes/task.routes.js
      controllers/auth.controller.js
      controllers/task.controller.js
      utils/asyncHandler.js
      app.js
      server.js
    .env.example
    package.json
  frontend/
    src/
      api/client.js
      components/ProtectedRoute.jsx
      components/TaskForm.jsx
      pages/Login.jsx
      pages/Register.jsx
      pages/Dashboard.jsx
      App.jsx
      main.jsx
      styles.css
    index.html
    package.json
    vite.config.js
```

## Setup

### 1. Backend
```bash
cd backend
cp .env.example .env
npm install
npm run dev
```
Update `.env` with your MongoDB connection string and a long, random JWT secret. The API runs at `http://localhost:5000` by default.

### 2. Frontend
In a second terminal:
```bash
cd frontend
npm install
npm run dev
```
Open the Vite URL shown in the terminal (usually `http://localhost:5173`).

Register an account to create your own sample tasks. No real or preloaded user data is included.

## Environment variables

See `backend/.env.example`:
- `PORT`: API port.
- `MONGO_URI`: MongoDB connection string.
- `JWT_SECRET`: private signing secret. Never commit the real value.
- `JWT_EXPIRES_IN`: token lifetime.
- `CLIENT_ORIGIN`: allowed frontend origin.

## API endpoints

All task endpoints require `Authorization: Bearer <token>`.

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Create an account |
| POST | `/api/auth/login` | Log in |
| GET | `/api/auth/me` | Get current user |
| POST | `/api/tasks` | Create a task |
| GET | `/api/tasks` | List/search/filter/sort/paginate own tasks |
| GET | `/api/tasks/summary` | Count own tasks by status |
| GET | `/api/tasks/:id` | Get one own task |
| PATCH | `/api/tasks/:id` | Update one own task |
| DELETE | `/api/tasks/:id` | Delete one own task |
| GET | `/api/health` | Health check |

### Task list query parameters
- `search`: case-insensitive title search.
- `status`: `todo`, `in-progress`, or `done`.
- `priority`: `low`, `medium`, or `high`.
- `sort`: `asc` or `desc` (due date; default `asc`).
- `page`: 1-based page number (default `1`).
- `limit`: page size (default `10`, maximum `50`).

Example:
```http
GET /api/tasks?search=design&status=todo&priority=high&sort=asc&page=1&limit=10
```

### Example task body
```json
{
  "title": "Prepare interview notes",
  "description": "Review Express and MongoDB fundamentals",
  "status": "todo",
  "priority": "medium",
  "dueDate": "2027-01-10"
}
```

## Decisions and trade-offs
- Passwords are hashed with bcrypt; JWTs are verified by authentication middleware.
- Every task query includes the authenticated user's ID. Ownership is enforced on read, update and delete, not just in the UI.
- Request bodies and query parameters are validated with express-validator.
- The compound index `{ user: 1, status: 1, priority: 1, dueDate: 1 }` supports common per-user filtering and due-date ordering. A text index on title is not used because the current search uses a case-insensitive regular expression; for very large datasets, consider Atlas Search or a normalized prefix-search strategy.
- Pagination uses `skip`/`limit`, which is straightforward for a small assessment app. Cursor pagination would scale better for deep pages.
- The status summary uses a MongoDB aggregation pipeline scoped to the current user.

## Not included / unfinished
- No password reset, email verification, refresh-token rotation, or role-based administration.
- The JWT is stored in `localStorage` for a simple assessment demo. For production, prefer secure, httpOnly cookies with CSRF protections and a carefully designed refresh-token flow.
- No automated test suite or deployment configuration is included.
