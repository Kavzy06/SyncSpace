# SyncSpace – Real-Time Collaborative Workspace

SyncSpace is a full-stack collaborative workspace application designed to help teams organize projects, manage tasks, and collaborate in real time.

It provides a centralized platform for workspace management, task tracking, team communication, and progress monitoring.

## Features

- **User Authentication:** Secure registration and login using JWT authentication.
- **Workspace Management:** Create workspaces and manage team members with role-based access.
- **Task Management:** Create, assign, update, and organize tasks using a Kanban board.
- **Multiple Views:** Switch between Board, My Tasks, Calendar, and Timeline views.
- **Real-Time Collaboration:** Live task updates using WebSockets and STOMP.
- **Team Presence:** View active workspace members.
- **Comments and Activity:** Collaborate through task comments and workspace activity updates.
- **Notifications:** Receive notifications for task assignments, comments, and workspace invitations.
- **Task Filters:** Filter tasks by status, priority, due date, and search terms.

## Sidebar Sections

The sidebar groups the app into three sections:

- **Workspace:** Dashboard, Pipeline, and Assets.
- **Insights:** Revenue, Performance, Insights, and Network.
- **System:** Security, Settings, and Logs.

Pipeline, Performance, Insights, Network, Security, Settings, Logs, and Assets are working pages that read live data from your workspaces.

**Revenue is a placeholder.** SyncSpace has no billing or payment data yet, so the Revenue link opens a "coming soon" page instead of showing numbers. It will be built once there is real revenue data to display.

On screens narrower than 1024px, the sidebar is hidden and opens from the menu button in the top bar.

## Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React, JavaScript, Vite |
| Styling | Tailwind CSS |
| Backend | Java 21, Spring Boot |
| Database | PostgreSQL |
| Authentication | Spring Security, JWT |
| Real-Time Communication | WebSockets, STOMP, SockJS |
| Build Tools | Maven, npm |
| Version Control | Git, GitHub |

## Project Structure

```text
SyncSpace/
├── backend/
│   └── src/
│       └── main/
│           ├── java/
│           └── resources/
├── frontend/
│   ├── src/
│   │   ├── auth/
│   │   ├── components/
│   │   ├── layouts/
│   │   ├── lib/
│   │   └── pages/
│   └── package.json
├── .gitignore
└── README.md
```

## Getting Started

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

### 2. Configure the database

Create a PostgreSQL database named `syncspace`.

Configure the required environment variables before starting the backend:

```text
DB_PASSWORD=your_postgresql_password
JWT_SECRET=your_base64_encoded_secret
```

### 3. Start the backend

Open a terminal inside the `backend` directory.

On Windows:

```powershell
.\mvnw.cmd spring-boot:run
```

The backend runs at:

`http://localhost:8080`

### 4. Start the frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

The frontend runs at:

`http://localhost:5173`

## Real-Time Architecture

SyncSpace uses REST APIs for standard application operations and WebSockets for real-time communication.

- REST APIs handle authentication, workspace management, tasks, comments, and notifications.
- STOMP over WebSockets enables live task updates, activity updates, comments, and workspace presence.
- PostgreSQL stores persistent application data.

## 📸 Screenshots

### Dashboard
![SyncSpace Dashboard](screenshots/Dashboard-new.png)

### Task Management
![Task Management](screenshots/tasks.png)

### Project Creation
![Collaboration](screenshots/prjcreation.png)

### Authentication
![Authentication](screenshots/authentication.png)

### Task Creation
![Task creation](screenshots/taskcreation.png)

### Performance tracker
![Performance Tracker](screenshots/Performance.png)

## Future Improvements

- Automated backend and frontend testing.
- Deployment and production configuration.
- Scheduled task deadline reminders.
- Revenue dashboard, once billing data is available.

## Author

**Kavya Srivastava**

B.Tech – Data Science

GitHub: [@Kavzy06](https://github.com/Kavzy06)

---

*Built as a full-stack project to explore collaborative application development, backend security, database management, and real-time communication.*