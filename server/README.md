# Project Compass — Backend (minimal)

This folder contains a minimal Express backend to run alongside the existing frontend without changing any frontend code.

Quick start (PowerShell):

```powershell
cd server
npm install
npm start
```

Development with auto-reload (requires `nodemon`):

```powershell
cd server
npm install
npm run dev
```

Default port: `4000` (set `PORT` env var to change).

Available sample endpoints:
- `GET /api/ping` — health check
- `GET /api/projects` — list sample projects
- `GET /api/projects/:id` — single project
- `POST /api/projects` — create project (JSON body)
- `GET /api/tasks` — list tasks
- `POST /api/tasks` — create task (JSON body)
- `POST /api/auth/login` — simple login stub (JSON body: `{ "email": "..." }`)

Notes:
- The backend uses in-memory data; replace with a DB as needed.
- To connect the frontend dev server to this backend, configure a Vite proxy or set your frontend API base URL to `http://localhost:4000/api`.
