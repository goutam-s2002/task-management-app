# TaskFlow Pro ⚡

A modern, high-performance, real-time Task & Project Management web application built with **React**, **Node.js**, **WebSockets**, and **TiDB Cloud Serverless (Distributed SQL)**.

Designed with a clean **Light UI (Red, White & Blue theme)**, fluid drag-and-drop Kanban workflow, instant search/filtering, and real-time state synchronization across multiple client sessions.

---

## 🌟 Key Features

- 📋 **Interactive Kanban Board:** Drag & drop task cards across workflow columns (*To Do*, *In Progress*, *In Review*, *Completed*).
- 📊 **Table & List View:** Switch between Kanban grid and structured table view with quick status changers.
- ⚡ **Real-Time WebSockets Sync:** Instant state updates across open browser tabs and sessions without manual page reloads.
- 🗄️ **TiDB Cloud Database:** MySQL-compatible distributed cloud SQL database with connection pooling, automatic schema migration, and resilient fallback.
- 🔐 **JWT Authentication:** Secure user signup, login, and session persistence with bcrypt-hashed passwords.
- 🎯 **Smart Search & Filtering:** Filter tasks instantly by workflow status, priority (*Low*, *Medium*, *High*, *Urgent*), or search keywords.
- 📈 **KPI Metrics Dashboard:** Live task statistics tracking total tasks, in-progress workloads, completed items, and urgent deadlines.
- 🎨 **Modern Light Aesthetic:** High-contrast Red, White & Blue light design system with smooth micro-animations and responsive mobile layout.

---

## 🛠️ Tech Stack

### Frontend
- **Framework:** React 18 (Vite)
- **Styling:** Vanilla CSS Design System (Custom Light Theme Tokens)
- **Icons:** Lucide React
- **State & Real-time:** React Context API + Native WebSockets Client

### Backend
- **Runtime:** Node.js & Express
- **Real-Time Engine:** `ws` (Native WebSockets Server)
- **Authentication:** JSON Web Tokens (`jsonwebtoken`) + Password Hashing (`bcryptjs`)
- **Database Driver:** `mysql2/promise` with connection pooling
- **Security:** CORS origin validation, parameterized SQL queries

### Database & Deployment
- **Database:** TiDB Cloud Serverless (Distributed MySQL-compatible SQL)
- **Backend Deployment:** Render.com (via `render.yaml`) / Railway
- **Frontend Deployment:** Vercel / Netlify

---

## 📁 Project Structure

```
task-management-app/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js            # TiDB connection pool & schema initialization
│   │   ├── controllers/
│   │   │   ├── authController.js# User login, registration & profile
│   │   │   └── taskController.js# CRUD operations & task statistics
│   │   ├── middleware/
│   │   │   └── auth.js          # JWT authentication middleware
│   │   ├── routes/
│   │   │   ├── authRoutes.js    # /api/auth routes
│   │   │   └── taskRoutes.js    # /api/tasks routes
│   │   ├── websocket/
│   │   │   └── wsServer.js      # WebSocket server & event broadcasting
│   │   └── server.js            # Express server entry point
│   ├── .env.example
│   ├── package.json
│   └── .gitignore
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx       # Header & profile navigation
│   │   │   ├── StatsBar.jsx     # KPI metric statistics bar
│   │   │   ├── TaskBoard.jsx    # Drag-and-drop Kanban board
│   │   │   ├── TaskCard.jsx     # Individual task card item
│   │   │   ├── TaskList.jsx     # Table / List view mode
│   │   │   ├── TaskModal.jsx    # Task create / edit dialog
│   │   │   └── AuthModal.jsx    # User sign-in / registration modal
│   │   ├── context/
│   │   │   ├── AuthContext.jsx  # Authentication state & session
│   │   │   └── WebSocketContext.jsx # Live WebSocket sync listener
│   │   ├── services/
│   │   │   └── api.js           # REST API client
│   │   ├── App.jsx              # Main dashboard application
│   │   ├── index.css            # Red, White & Blue light design system
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
├── render.yaml                  # Render.com 1-click deployment blueprint
├── .gitignore
└── README.md
```

---

## 🚀 Getting Started (Local Setup)

### 1. Prerequisites
- **Node.js** (v18 or higher)
- **npm** (or yarn/pnpm)
- **TiDB Cloud Account** (Free Serverless Cluster at [tidbcloud.com](https://tidbcloud.com))

---

### 2. Clone the Repository
```bash
git clone https://github.com/goutam-s2002/task-management-app.git
cd task-management-app
```

---

### 3. Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd backend
   npm install
   ```

2. Create a `.env` file from the example:
   ```bash
   cp .env.example .env
   ```

3. Configure your TiDB credentials in `backend/.env`:
   ```env
   PORT=5000
   JWT_SECRET=your_secret_jwt_key_2026
   CLIENT_URL=http://localhost:5173

   # TiDB Cloud Serverless Connection
   TIDB_HOST=gateway01.ap-southeast-1.prod.aws.tidbcloud.com
   TIDB_PORT=4000
   TIDB_USER=your_tidb_username.root
   TIDB_PASSWORD=your_tidb_password
   TIDB_DATABASE=task_management_db
   TIDB_SSL=true
   ```

4. Start the backend development server:
   ```bash
   npm run dev
   ```
   *The server will start on `http://localhost:5000` and automatically create the required database tables (`users`, `tasks`) on your TiDB cluster.*

---

### 4. Frontend Setup
1. Open a new terminal and navigate to the frontend directory:
   ```bash
   cd frontend
   npm install
   ```

2. Start the Vite development server:
   ```bash
   npm run dev
   ```

3. Open **`http://localhost:5173`** in your browser.

---

## 📡 API Endpoints

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :---: |
| `POST` | `/api/auth/register` | Register a new user | ❌ |
| `POST` | `/api/auth/login` | Authenticate user & receive JWT | ❌ |
| `GET` | `/api/auth/me` | Fetch authenticated user profile | ✅ |
| `GET` | `/api/tasks` | Get all tasks (supports `status`, `priority`, `search` filters) | ✅ |
| `POST` | `/api/tasks` | Create a new task | ✅ |
| `PUT` | `/api/tasks/:id` | Update task details / status | ✅ |
| `DELETE` | `/api/tasks/:id` | Delete a task | ✅ |
| `GET` | `/api/tasks/stats` | Aggregate dashboard statistics (total, completed, overdue, etc.) | ✅ |
| `GET` | `/health` | Server & TiDB health check | ❌ |

---

## 🚢 Deployment Guide

### Deploying Backend on Render.com
1. Create a new **Web Service** on [Render.com](https://render.com).
2. Set **Root Directory** to `backend`.
3. Set **Build Command** to `npm install` and **Start Command** to `npm start`.
4. Add the environment variables from your `backend/.env` (TiDB credentials & `JWT_SECRET`).
5. Copy your hosted backend URL (e.g. `https://your-backend.onrender.com`).

### Deploying Frontend on Vercel
1. Import the repository on [Vercel](https://vercel.com).
2. Set **Root Directory** to `frontend`.
3. Add environment variable:
   - `VITE_API_URL` = `https://your-backend.onrender.com`
4. Deploy!

---

## 📄 License
This project is open-source and available under the [MIT License](LICENSE).
