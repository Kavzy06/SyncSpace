# SyncSpace

**A real-time collaborative workspace for teams to organise projects, manage tasks, and stay in sync.**

SyncSpace is a full-stack collaboration application built with **React, Spring Boot, PostgreSQL, and WebSockets**. It brings project workspaces, Kanban task management, team collaboration, activity tracking, and notifications into one place.

## Features

### Workspace and team collaboration
- User registration and login with JWT-based authentication.
- Create and access collaborative workspaces.
- Add and remove workspace members.
- Role-aware workspace access and membership checks.

### Task management
- Kanban board with drag-and-drop task organisation.
- Create, update, assign, and delete tasks.
- Task priorities, statuses, and due dates.
- **My Tasks** view for tasks assigned to the signed-in user.
- Search and filters across task views.

### Collaboration and real-time updates
- Live task updates using WebSockets (STOMP over SockJS).
- Task comments.
- Workspace activity feed.
- Online member presence.
- Persistent in-app notifications for task assignments, comments on assigned tasks, and workspace invitations.

### Workspace views and navigation
- Board, calendar, and timeline views.
- Sidebar navigation for workspace and application sections.
- Dashboard for accessing workspaces.

## Tech stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, JavaScript |
| Styling and UI | Tailwind CSS, Lucide React, Framer Motion |
| Drag and drop | dnd-kit |
| Routing | React Router |
| Backend | Java 21, Spring Boot |
| API and security | Spring MVC, Spring Security, JWT |
| Database | PostgreSQL, Spring Data JPA / Hibernate |
| Real-time communication | WebSocket, STOMP, SockJS |
| Build tools | npm, Maven |

## Architecture

```text
React + Vite frontend
        |
        | REST API (JSON + JWT)
        | WebSocket (STOMP)
        v
Spring Boot backend
        |
        | Spring Data JPA / Hibernate
        v
PostgreSQL database
```

The frontend communicates with the backend through REST endpoints for application data and authenticated WebSocket connections for real-time collaboration events. PostgreSQL stores application data, including users, workspaces, tasks, comments, activity records, and notifications.

## Project structure

```text
SyncSpace/
├── backend/
│   ├── src/main/java/com/syncspace/backend/
│   │   ├── activity/
│   │   ├── asset/
│   │   ├── auth/
│   │   ├── comment/
│   │   ├── config/
│   │   ├── notification/
│   │   ├── presence/
│   │   ├── task/
│   │   ├── user/
│   │   └── workspace/
│   └── src/main/resources/
│       └── application.properties
└── frontend/
    └── src/
        ├── auth/
        ├── components/
        ├── layouts/
        ├── lib/
        └── pages/
```

## Run locally

### Prerequisites

- Java 21
- Node.js and npm
- PostgreSQL
- Git

### 1. Clone the repository

```bash
git clone https://github.com/Kavzy06/SyncSpace.git
cd SyncSpace
```

### 2. Create the database

Create a PostgreSQL database named `syncspace`.

```sql
CREATE DATABASE syncspace;
```

### 3. Configure backend environment variables

The backend reads the database password and JWT signing secret from environment variables. Set them in the terminal used to run Spring Boot.

**PowerShell:**

```powershell
$env:DB_PASSWORD="your_postgres_password"

$bytes = New-Object byte[] 32
$rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
$rng.GetBytes($bytes)
$env:JWT_SECRET = [Convert]::ToBase64String($bytes)
$rng.Dispose()
```

Use a stable, securely stored JWT secret for deployments. The example above generates a new secret for a local development session; changing it invalidates existing login tokens.

### 4. Start the backend

From the `backend` directory:

```powershell
.\mvnw.cmd spring-boot:run
```

The backend runs at:

```text
http://localhost:8080
```

### 5. Start the frontend

Open another terminal and navigate to `frontend`:

```bash
npm install
npm run dev
```

Vite starts the frontend, normally at:

```text
http://localhost:5173
```

The current frontend API configuration points to the local backend at `http://localhost:8080`. Update that configuration when deploying to another environment.

## Configuration and security notes

- Do not commit database passwords, JWT secrets, access tokens, or other credentials.
- Keep local secrets in environment variables or an untracked local configuration file.
- The backend uses PostgreSQL and Hibernate schema update during development.
- Configure production database settings, a persistent JWT secret, HTTPS, and allowed frontend origins before deployment.

## Current status

**Core feature development: complete.** The project is ready for final testing, documentation, and deployment preparation.

## Author

**Kavya Srivastava**

GitHub: [@Kavzy06](https://github.com/Kavzy06)
