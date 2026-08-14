# TaskFlow Pro ⚡

A modern, high-performance Task & Project Management web application built with **React**, **Node.js**, **WebSockets**, and **TiDB Cloud Database**.

Featuring an intuitive drag-and-drop Kanban workflow, real-time multi-tab synchronization, smart filters, and a clean **Red, White & Blue light theme**.

---

## 🌟 Key Features

- **Interactive Kanban Board:** Drag & drop task cards across workflow columns (*To Do*, *In Progress*, *In Review*, *Completed*).
- **Dual View Modes:** Seamlessly toggle between Kanban board and structured table/list views.
- **Real-Time State Sync:** Instant state updates across sessions and tabs using native WebSockets.
- **Cloud Database Persistence:** Powered by TiDB Cloud Serverless (distributed SQL) with automatic connection pooling.
- **JWT Authentication:** Secure user registration, login, and session persistence with bcrypt password hashing.
- **Smart Search & Filters:** Instant filtering by workflow status, priority levels (*Low*, *Medium*, *High*, *Urgent*), or search keywords.
- **KPI Metrics Overview:** Live dashboard cards tracking total tasks, in-progress workloads, completed items, and urgent deadlines.
- **Modern Light Design:** Clean Red, White & Blue light design system with responsive layouts.

---

## 🛠️ Tech Stack

- **Frontend:** React 18, Vite, Lucide Icons, Custom Light CSS Design System
- **Backend:** Node.js, Express, WebSockets (`ws`), JWT (`jsonwebtoken`), Bcrypt (`bcryptjs`)
- **Database:** TiDB Cloud Serverless (MySQL-compatible Distributed SQL)
- **Hosting / Deployment:** Vercel (Frontend) + Render (Backend)

---

## 📁 Project Structure

```
task-management-app/
├── backend/
│   ├── src/
│   │   ├── config/          # TiDB database configuration & pooling
│   │   ├── controllers/     # Authentication & task business logic
│   │   ├── middleware/      # JWT auth validation middleware
│   │   ├── routes/          # API routes
│   │   ├── websocket/       # WebSocket server & event broadcasting
│   │   └── server.js        # Express app entry point
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/      # Board, Card, List, Stats, and Modals
│   │   ├── context/         # Auth & WebSocket React context providers
│   │   ├── services/        # API service layer
│   │   ├── App.jsx          # Main application component
│   │   └── index.css        # Red, White & Blue light styling system
│   ├── .env.example
│   └── package.json
├── render.yaml              # Render deployment configuration
└── README.md
```

---

## 🚀 Local Setup Guide

### 1. Prerequisites
- **Node.js** (v18+)
- **npm** (or pnpm / yarn)
- **TiDB Cloud Account** ([tidbcloud.com](https://tidbcloud.com))

---

### 2. Backend Setup
1. Open terminal and navigate to `backend`:
   ```bash
   cd backend
   npm install
   ```

2. Configure your `.env` file (`backend/.env`):
   ```env
   PORT=5000
   JWT_SECRET=your_jwt_secret_key
   CLIENT_URL=http://localhost:5173

   # TiDB Cloud Credentials
   TIDB_HOST=gateway01.ap-southeast-1.prod.aws.tidbcloud.com
   TIDB_PORT=4000
   TIDB_USER=your_tidb_username.root
   TIDB_PASSWORD=your_tidb_password
   TIDB_DATABASE=task_management_db
   TIDB_SSL=true
   ```

3. Start the backend:
   ```bash
   npm run dev
   ```

---

### 3. Frontend Setup
1. Open a new terminal and navigate to `frontend`:
   ```bash
   cd frontend
   npm install
   ```

2. Start the frontend:
   ```bash
   npm run dev
   ```

3. Open **`http://localhost:5173`** in your browser.

---

## ☁️ Deployment

- **Backend:** Deploy on **Render.com** as a Node Web Service using the provided `render.yaml` and `.env` variables.
- **Frontend:** Deploy on **Vercel** with the environment variable `VITE_API_URL` pointing to your hosted backend URL.
