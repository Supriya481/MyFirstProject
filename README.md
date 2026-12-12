# Taskflow — Smart Task Manager

Taskflow is a MERN task manager for people who want a simple way to organize work, track priorities, and see progress. It combines a React dashboard with a Node.js/Express API and MongoDB persistence.

## Problem statement

Tasks spread across notes, messages, and memory are easy to overlook. Taskflow brings task details, due dates, priorities, and completion status into one personal workspace, with search, filters, and a progress overview.

## Features

- Register and sign in with email and password.
- Protected dashboard access using expiring JWTs.
- Create, view, edit, complete, and delete personal tasks.
- Set a title, description, due date, status, and priority.
- Search task titles and descriptions; filter by status and priority.
- View total, pending, in-progress, and completed task counts and completion progress.
- Responsive interface with loading, empty, error, success, and delete-confirmation states.

## Technology stack

| Area | Technologies |
| --- | --- |
| Frontend | React 18, Vite 6, React Router 7.18.7, Lucide React |
| Backend | Node.js 20.19+, Express 4, Mongoose 9.13.4 |
| Database | MongoDB |
| Authentication | bcryptjs, JSON Web Tokens |
| Validation | express-validator |
| Tests | Node.js test runner, mongodb-memory-server 12.0.0 |

## Project structure

```text
.
├── client/
│   ├── index.html
│   ├── vite.config.js
│   ├── package.json
│   └── src/
│       ├── api/                 # API client and token storage
│       ├── auth/                # Auth state and protected routes
│       ├── components/          # Auth layout, tasks, dialogs, notifications
│       ├── pages/               # Login/register and dashboard
│       ├── App.jsx
│       ├── main.jsx
│       └── styles.css
└── server/
    ├── .env.example
    ├── package.json
    ├── src/
    │   ├── config/              # MongoDB connection
    │   ├── controllers/         # Auth and task request handlers
    │   ├── middleware/          # JWT auth, validation, errors
    │   ├── models/              # Mongoose User and Task models
    │   ├── routes/              # Auth and task API routes
    │   ├── validators/          # Request validation rules
    │   ├── app.js
    │   └── server.js
    └── test/                    # API integration and health tests
```

## Architecture

The Vite development server serves the React single-page app and proxies `/api` requests to Express on port 5000. Express mounts public registration and login routes and JWT-protected task routes. Controllers validate and process requests using Mongoose models; task queries include the authenticated user ID so users can only list or modify their own data. MongoDB connection settings are read by the backend from environment variables.

## Windows installation and setup

Requirements: Node.js 20.19 or later, npm, and a MongoDB instance (local or hosted). Mongoose 9 and mongodb-memory-server 12 require Node.js 20.19+.

1. In PowerShell, open the repository directory:

   ```powershell
   Set-Location "C:\path\to\MyFirstProject"
   ```

2. Install backend dependencies:

   ```powershell
   npm.cmd --prefix server install
   ```

3. Create your own `server\.env` from the example file, then edit it locally with your MongoDB connection URI and a long, random JWT signing secret. Do not commit this file.

   ```powershell
   Copy-Item server\.env.example server\.env
   ```

4. Install frontend dependencies:

   ```powershell
   npm.cmd --prefix client install
   ```

### Environment variables

`server/.env.example` contains placeholders only:

```dotenv
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/smart-task-manager
JWT_SECRET=replace-with-a-long-random-secret
JWT_EXPIRES_IN=1h
```

Set `MONGODB_URI` to a database you control and replace `JWT_SECRET` with a secure random value. Never share or commit actual environment values. `PORT` defaults to 5000 in the server and `JWT_EXPIRES_IN` defaults to `1h` if omitted.

### Start the application

Run each command in its own PowerShell window from the repository root:

```powershell
npm.cmd --prefix server start
```

```powershell
npm.cmd --prefix client run dev
```

Open the local URL printed by Vite (by default `http://localhost:5173`). The backend health endpoint is `http://localhost:5000/api/health`.

## API

All request and response examples are JSON except the `204 No Content` delete response. Protected task endpoints require:

```http
Authorization: Bearer <JWT>
```

### Health

`GET /api/health`

```json
{ "status": "ok" }
```

### Authentication

`POST /api/auth/register` — returns `201 Created`; duplicate email returns `409 Conflict`, invalid input returns `400`.

```json
{
  "email": "person@example.com",
  "password": "a-strong-password"
}
```

Successful response (the token below is illustrative, not a credential):

```json
{
  "token": "<JWT>",
  "user": { "id": "<user-id>", "email": "person@example.com" }
}
```

`POST /api/auth/login` — same request shape; returns `200 OK` with `{ "token": "<JWT>", "user": { "id": "<user-id>", "email": "person@example.com" } }`. Invalid credentials return `401 Unauthorized`.

### Tasks

All routes below require a valid Bearer token. Task status values are `Pending`, `In Progress`, or `Completed`; priorities are `Low`, `Medium`, or `High`.

| Method and path | Description | Success |
| --- | --- | --- |
| `POST /api/tasks` | Create a task | `201`, `{ "task": { ... } }` |
| `GET /api/tasks` | List the signed-in user’s tasks | `200`, `{ "tasks": [ ... ] }` |
| `GET /api/tasks/:id` | Get one owned task | `200`, `{ "task": { ... } }` |
| `PATCH /api/tasks/:id` | Update supplied task fields | `200`, `{ "task": { ... } }` |
| `DELETE /api/tasks/:id` | Delete an owned task | `204`, no body |
| `GET /api/tasks/stats` | Get the signed-in user’s counts | `200`, `{ "stats": { ... } }` |

Create request:

```json
{
  "title": "Prepare project update",
  "description": "Summarize this week's progress",
  "dueDate": "2027-01-15T12:00:00.000Z",
  "status": "In Progress",
  "priority": "High"
}
```

Fields other than `title` are optional on create. Updates accept any subset of `title`, `description`, `dueDate`, `status`, and `priority`. Set `dueDate` to `null` to clear it.

List query parameters can be combined:

```text
GET /api/tasks?q=project&status=Pending&priority=High
```

`q` searches title and description (maximum 100 characters). `status` and `priority` must match one of the values listed above.

The stats response includes task totals by status and priority:

```json
{
  "stats": {
    "total": 3,
    "pending": 1,
    "inProgress": 1,
    "completed": 1,
    "lowPriority": 1,
    "mediumPriority": 1,
    "highPriority": 1
  }
}
```

Validation errors return `400` with an `error` and a `details` array; unauthenticated/invalid-token requests return `401`; an unknown or non-owned task returns `404`. Unexpected server errors return a generic `500` message.

## Database schema

Both collections use Mongoose timestamps (`createdAt`, `updatedAt`).

**User**

| Field | Type | Notes |
| --- | --- | --- |
| `email` | String | Required, unique, normalized to lowercase, trimmed, maximum 254 characters |
| `password` | String | Required; bcryptjs hash, excluded from normal query results |

**Task**

| Field | Type | Notes |
| --- | --- | --- |
| `userId` | ObjectId | Required owner reference to `User`, indexed |
| `title` | String | Required, trimmed, maximum 200 characters |
| `description` | String | Optional, defaults to empty string, maximum 5000 characters |
| `dueDate` | Date | Optional, defaults to `null` |
| `status` | String | `Pending`, `In Progress`, or `Completed`; defaults to `Pending` |
| `priority` | String | `Low`, `Medium`, or `High`; defaults to `Medium` |

Tasks also have a compound index on `userId` and `createdAt`.

## Tests and verified results

The suite uses `mongodb-memory-server` for isolated test data and Node’s built-in test runner. In the verified Windows test environment, MongoDB 8.3.16 failed to start; setting `MONGOMS_VERSION` to `7.0.24` resolved the test startup issue. Run the tests from PowerShell in the repository root:

```powershell
$env:MONGOMS_VERSION="7.0.24"; npm.cmd --prefix server test
```

**Latest verified result:** 10 tests passed, 0 failed, 0 cancelled. Coverage includes health, registration/login, password hashing and validation, duplicate accounts, JWT expiry/invalid tokens, task CRUD, task search/filter, ownership isolation, and per-user statistics.

Build the frontend:

```powershell
npm.cmd --prefix client run build
```

**Latest verified result:** Vite production build passed, transforming 1,599 modules.

These results were reported after Phase 5 dependency remediation. Rerun the commands after local changes to verify your current checkout.

## Security

- Passwords are hashed with bcryptjs (cost factor 12); password fields are excluded from normal user query results.
- JWTs are signed with `JWT_SECRET` and expire according to `JWT_EXPIRES_IN`.
- Task endpoints require a Bearer token and scope database operations/statistics to its user ID.
- Email, password, task fields, and filters are validated; duplicate emails receive a conflict response.
- Root ignore rules exclude environment files, dependencies, and common credential files while permitting `.env.example`.
- The React client stores the JWT in browser `localStorage`; protect the device/browser and avoid using shared or untrusted machines.

**Latest dependency audit results:** `npm.cmd --prefix server audit` reported 0 vulnerabilities, and `npm.cmd --prefix client audit` reported 0 vulnerabilities after the Phase 5 upgrades. These results reflect the latest reported audits; rerun both commands before release and after dependency changes.

## Future improvements

- Resolve and routinely audit dependency advisories.
- Add pagination and server-side sorting for larger task lists.
- Add password reset, email verification, and account lifecycle features.
- Add accessibility and browser-based end-to-end testing.
- Add production deployment configuration, monitoring, and rate limiting.
- Consider secure, HttpOnly cookie-based sessions and a documented refresh/revocation strategy.
