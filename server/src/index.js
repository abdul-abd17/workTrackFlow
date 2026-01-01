const express = require('express');
const cors = require('cors');
const app = express();
app.use(cors());
app.use(express.json());

const port = process.env.PORT || 4000;

// In-memory sample data (safe to replace with DB later)
let projects = [
  { id: 1, name: 'Project Alpha', client: 'Client A', status: 'active' },
  { id: 2, name: 'Project Beta', client: 'Client B', status: 'planning' }
];

let tasks = [
  { id: 1, projectId: 1, title: 'Design', status: 'todo' },
  { id: 2, projectId: 1, title: 'Implement', status: 'in-progress' }
];

app.get('/api/ping', (req, res) => res.json({ ok: true, time: Date.now() }));

// Projects
app.get('/api/projects', (req, res) => res.json(projects));
app.get('/api/projects/:id', (req, res) => {
  const p = projects.find((x) => Number(x.id) === Number(req.params.id));
  if (!p) return res.status(404).json({ error: 'Not found' });
  res.json(p);
});
app.post('/api/projects', (req, res) => {
  const id = projects.length ? projects[projects.length - 1].id + 1 : 1;
  const project = { id, ...req.body };
  projects.push(project);
  res.status(201).json(project);
});

// Tasks
app.get('/api/tasks', (req, res) => res.json(tasks));
app.post('/api/tasks', (req, res) => {
  const id = tasks.length ? tasks[tasks.length - 1].id + 1 : 1;
  const task = { id, ...req.body };
  tasks.push(task);
  res.status(201).json(task);
});

// Simple auth stub
app.post('/api/auth/login', (req, res) => {
  const { email } = req.body || {};
  if (!email) return res.status(400).json({ error: 'Missing email' });
  res.json({ token: 'fake-jwt-token', user: { id: 1, email } });
});

app.listen(port, () => console.log(`Project Compass backend listening on port ${port}`));
