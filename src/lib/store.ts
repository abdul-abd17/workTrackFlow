// Local state management for the application (no backend)
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Employee {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  status: 'Active' | 'Inactive';
  avatar?: string;
  phone?: string;
  joinDate: string;
  assignedTasks: number;
}

export interface Client {
  id: string;
  name: string;
  email: string;
  company: string;
  status: 'Active' | 'Pending' | 'Inactive';
  projects: number;
  phone?: string;
  address?: string;
  createdAt: string;
}

export interface Task {
  id: string;
  name: string;
  description: string;
  assigneeId: string;
  assigneeName: string;
  clientId: string;
  clientName: string;
  projectId: string;
  projectName: string;
  status: 'pending' | 'inProgress' | 'completed' | 'overdue';
  priority: 'Low' | 'Medium' | 'High';
  dueDate: string;
  createdAt: string;
  comments: Comment[];
  attachments: Attachment[];
}

export interface Project {
  id: string;
  name: string;
  description: string;
  clientId: string;
  clientName: string;
  assigneeId: string;
  assigneeName: string;
  status: 'active' | 'completed' | 'onHold';
  progress: number;
  startDate: string;
  dueDate: string;
  tasks: number;
  completedTasks: number;
}

export interface Comment {
  id: string;
  userId: string;
  userName: string;
  userRole: string;
  content: string;
  createdAt: string;
}

export interface Attachment {
  id: string;
  name: string;
  size: number;
  type: string;
  uploadedBy: string;
  uploadedAt: string;
  url: string;
}

export interface Message {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: string;
  receiverId: string;
  receiverName: string;
  subject: string;
  content: string;
  read: boolean;
  createdAt: string;
  attachments: Attachment[];
}

export interface Notification {
  id: string;
  userId: string;
  type: 'task' | 'message' | 'project' | 'system';
  title: string;
  description: string;
  read: boolean;
  createdAt: string;
  link?: string;
}

interface AppState {
  // Current user
  currentUser: {
    id: string;
    name: string;
    email: string;
    role: 'admin' | 'employee' | 'client';
  } | null;
  setCurrentUser: (user: AppState['currentUser']) => void;
  
  // Employees
  employees: Employee[];
  addEmployee: (employee: Omit<Employee, 'id'>) => void;
  updateEmployee: (id: string, employee: Partial<Employee>) => void;
  deleteEmployee: (id: string) => void;
  
  // Clients
  clients: Client[];
  addClient: (client: Omit<Client, 'id'>) => void;
  updateClient: (id: string, client: Partial<Client>) => void;
  deleteClient: (id: string) => void;
  
  // Tasks
  tasks: Task[];
  addTask: (task: Omit<Task, 'id' | 'comments' | 'attachments'>) => void;
  updateTask: (id: string, task: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  addTaskComment: (taskId: string, comment: Omit<Comment, 'id'>) => void;
  addTaskAttachment: (taskId: string, attachment: Omit<Attachment, 'id'>) => void;
  
  // Projects
  projects: Project[];
  addProject: (project: Omit<Project, 'id'>) => void;
  updateProject: (id: string, project: Partial<Project>) => void;
  deleteProject: (id: string) => void;
  
  // Messages
  messages: Message[];
  addMessage: (message: Omit<Message, 'id'>) => void;
  markMessageRead: (id: string) => void;
  
  // Notifications
  notifications: Notification[];
  addNotification: (notification: Omit<Notification, 'id'>) => void;
  markNotificationRead: (id: string) => void;
  clearNotifications: () => void;
}

const generateId = () => Math.random().toString(36).substring(2, 11);

// Initial mock data
const initialEmployees: Employee[] = [
  { id: '1', name: 'Sarah Chen', email: 'sarah@taskwise.com', role: 'Senior Consultant', department: 'Legal', status: 'Active', joinDate: '2023-01-15', assignedTasks: 8, phone: '+1 555-0101' },
  { id: '2', name: 'Mike Johnson', email: 'mike@taskwise.com', role: 'Tax Specialist', department: 'Finance', status: 'Active', joinDate: '2023-03-20', assignedTasks: 5, phone: '+1 555-0102' },
  { id: '3', name: 'Emma Wilson', email: 'emma@taskwise.com', role: 'Compliance Officer', department: 'Compliance', status: 'Active', joinDate: '2022-11-10', assignedTasks: 6, phone: '+1 555-0103' },
  { id: '4', name: 'Alex Brown', email: 'alex@taskwise.com', role: 'Legal Analyst', department: 'Legal', status: 'Active', joinDate: '2023-06-01', assignedTasks: 4, phone: '+1 555-0104' },
  { id: '5', name: 'Lisa Park', email: 'lisa@taskwise.com', role: 'IT Consultant', department: 'IT', status: 'Inactive', joinDate: '2022-08-15', assignedTasks: 0, phone: '+1 555-0105' },
];

const initialClients: Client[] = [
  { id: '1', name: 'John Smith', email: 'john@techstart.com', company: 'TechStart Inc', status: 'Active', projects: 3, phone: '+1 555-1001', address: '123 Tech Ave, San Francisco, CA', createdAt: '2023-02-10' },
  { id: '2', name: 'Maria Garcia', email: 'maria@globalfinance.com', company: 'Global Finance Co', status: 'Active', projects: 5, phone: '+1 555-1002', address: '456 Finance Blvd, New York, NY', createdAt: '2022-12-05' },
  { id: '3', name: 'David Lee', email: 'david@healthcare.com', company: 'HealthCare Plus', status: 'Pending', projects: 2, phone: '+1 555-1003', address: '789 Health St, Chicago, IL', createdAt: '2023-08-20' },
  { id: '4', name: 'Emily Davis', email: 'emily@abccorp.com', company: 'ABC Corp', status: 'Active', projects: 4, phone: '+1 555-1004', address: '321 Corp Lane, Boston, MA', createdAt: '2023-01-15' },
];

const initialProjects: Project[] = [
  { id: '1', name: 'Q4 Tax Filing', description: 'Complete tax filing for Q4 2024', clientId: '1', clientName: 'TechStart Inc', assigneeId: '2', assigneeName: 'Mike Johnson', status: 'active', progress: 65, startDate: '2024-10-01', dueDate: '2024-12-31', tasks: 6, completedTasks: 4 },
  { id: '2', name: 'Contract Review', description: 'Review and update client contracts', clientId: '1', clientName: 'TechStart Inc', assigneeId: '1', assigneeName: 'Sarah Chen', status: 'active', progress: 40, startDate: '2024-11-15', dueDate: '2025-01-05', tasks: 5, completedTasks: 2 },
  { id: '3', name: 'Compliance Audit', description: 'Annual compliance audit', clientId: '2', clientName: 'Global Finance Co', assigneeId: '3', assigneeName: 'Emma Wilson', status: 'completed', progress: 100, startDate: '2024-09-01', dueDate: '2024-12-20', tasks: 8, completedTasks: 8 },
  { id: '4', name: 'IT Infrastructure Review', description: 'Review and document IT infrastructure', clientId: '3', clientName: 'HealthCare Plus', assigneeId: '5', assigneeName: 'Lisa Park', status: 'onHold', progress: 20, startDate: '2024-11-01', dueDate: '2025-02-01', tasks: 10, completedTasks: 2 },
  { id: '5', name: 'Legal Documentation', description: 'Prepare legal documentation package', clientId: '4', clientName: 'ABC Corp', assigneeId: '4', assigneeName: 'Alex Brown', status: 'active', progress: 75, startDate: '2024-10-15', dueDate: '2025-01-02', tasks: 4, completedTasks: 3 },
];

const initialTasks: Task[] = [
  { id: '1', name: 'Review Contract Draft', description: 'Review the initial contract draft for TechStart', assigneeId: '1', assigneeName: 'Sarah Chen', clientId: '1', clientName: 'TechStart Inc', projectId: '2', projectName: 'Contract Review', status: 'inProgress', priority: 'High', dueDate: '2024-12-28', createdAt: '2024-12-15', comments: [], attachments: [] },
  { id: '2', name: 'Prepare Tax Documents', description: 'Gather and prepare all necessary tax documents', assigneeId: '2', assigneeName: 'Mike Johnson', clientId: '2', clientName: 'Global Finance Co', projectId: '1', projectName: 'Q4 Tax Filing', status: 'pending', priority: 'High', dueDate: '2024-12-30', createdAt: '2024-12-10', comments: [], attachments: [] },
  { id: '3', name: 'Client Consultation Notes', description: 'Document notes from client consultation meeting', assigneeId: '1', assigneeName: 'Sarah Chen', clientId: '3', clientName: 'HealthCare Plus', projectId: '4', projectName: 'IT Infrastructure Review', status: 'inProgress', priority: 'Medium', dueDate: '2024-12-29', createdAt: '2024-12-12', comments: [], attachments: [] },
  { id: '4', name: 'Compliance Report Draft', description: 'Draft the compliance audit report', assigneeId: '3', assigneeName: 'Emma Wilson', clientId: '4', clientName: 'ABC Corp', projectId: '3', projectName: 'Compliance Audit', status: 'completed', priority: 'Low', dueDate: '2024-12-25', createdAt: '2024-12-01', comments: [], attachments: [] },
  { id: '5', name: 'Financial Statement Analysis', description: 'Analyze Q3 financial statements', assigneeId: '2', assigneeName: 'Mike Johnson', clientId: '1', clientName: 'TechStart Inc', projectId: '1', projectName: 'Q4 Tax Filing', status: 'completed', priority: 'High', dueDate: '2024-12-20', createdAt: '2024-12-05', comments: [], attachments: [] },
  { id: '6', name: 'Update Legal Templates', description: 'Update standard legal document templates', assigneeId: '4', assigneeName: 'Alex Brown', clientId: '4', clientName: 'ABC Corp', projectId: '5', projectName: 'Legal Documentation', status: 'inProgress', priority: 'Medium', dueDate: '2025-01-02', createdAt: '2024-12-18', comments: [], attachments: [] },
];

const initialMessages: Message[] = [
  { id: '1', senderId: '1', senderName: 'Sarah Chen', senderRole: 'employee', receiverId: 'client-1', receiverName: 'TechStart Inc', subject: 'Contract Review Update', content: 'Hi, I wanted to update you on the contract review progress. We have completed the initial review and have some recommendations.', read: false, createdAt: '2024-12-20T10:30:00Z', attachments: [] },
  { id: '2', senderId: 'client-1', senderName: 'John Smith', senderRole: 'client', receiverId: '1', receiverName: 'Sarah Chen', subject: 'Re: Contract Review Update', content: 'Thank you for the update. When can we schedule a call to discuss the recommendations?', read: true, createdAt: '2024-12-20T14:15:00Z', attachments: [] },
  { id: '3', senderId: 'admin', senderName: 'Admin', senderRole: 'admin', receiverId: '2', receiverName: 'Mike Johnson', subject: 'New Project Assignment', content: 'You have been assigned to a new tax filing project for Global Finance Co. Please review the details and let me know if you have any questions.', read: false, createdAt: '2024-12-19T09:00:00Z', attachments: [] },
];

const initialNotifications: Notification[] = [
  { id: '1', userId: 'admin', type: 'task', title: 'Task Overdue', description: 'Contract Review task is overdue by 2 days', read: false, createdAt: '2024-12-20T08:00:00Z', link: '/admin/tasks' },
  { id: '2', userId: '1', type: 'message', title: 'New Message', description: 'You have a new message from TechStart Inc', read: false, createdAt: '2024-12-20T10:30:00Z', link: '/employee/messages' },
  { id: '3', userId: 'client-1', type: 'project', title: 'Project Update', description: 'Contract Review project is now 40% complete', read: true, createdAt: '2024-12-19T16:00:00Z', link: '/client/projects' },
];

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      currentUser: null,
      setCurrentUser: (user) => set({ currentUser: user }),
      
      employees: initialEmployees,
      addEmployee: (employee) => set((state) => ({ 
        employees: [...state.employees, { ...employee, id: generateId() }] 
      })),
      updateEmployee: (id, employee) => set((state) => ({
        employees: state.employees.map((e) => e.id === id ? { ...e, ...employee } : e)
      })),
      deleteEmployee: (id) => set((state) => ({
        employees: state.employees.filter((e) => e.id !== id)
      })),
      
      clients: initialClients,
      addClient: (client) => set((state) => ({ 
        clients: [...state.clients, { ...client, id: generateId() }] 
      })),
      updateClient: (id, client) => set((state) => ({
        clients: state.clients.map((c) => c.id === id ? { ...c, ...client } : c)
      })),
      deleteClient: (id) => set((state) => ({
        clients: state.clients.filter((c) => c.id !== id)
      })),
      
      tasks: initialTasks,
      addTask: (task) => set((state) => ({ 
        tasks: [...state.tasks, { ...task, id: generateId(), comments: [], attachments: [] }] 
      })),
      updateTask: (id, task) => set((state) => ({
        tasks: state.tasks.map((t) => t.id === id ? { ...t, ...task } : t)
      })),
      deleteTask: (id) => set((state) => ({
        tasks: state.tasks.filter((t) => t.id !== id)
      })),
      addTaskComment: (taskId, comment) => set((state) => ({
        tasks: state.tasks.map((t) => t.id === taskId ? { 
          ...t, 
          comments: [...t.comments, { ...comment, id: generateId() }] 
        } : t)
      })),
      addTaskAttachment: (taskId, attachment) => set((state) => ({
        tasks: state.tasks.map((t) => t.id === taskId ? { 
          ...t, 
          attachments: [...t.attachments, { ...attachment, id: generateId() }] 
        } : t)
      })),
      
      projects: initialProjects,
      addProject: (project) => set((state) => ({ 
        projects: [...state.projects, { ...project, id: generateId() }] 
      })),
      updateProject: (id, project) => set((state) => ({
        projects: state.projects.map((p) => p.id === id ? { ...p, ...project } : p)
      })),
      deleteProject: (id) => set((state) => ({
        projects: state.projects.filter((p) => p.id !== id)
      })),
      
      messages: initialMessages,
      addMessage: (message) => set((state) => ({ 
        messages: [...state.messages, { ...message, id: generateId() }] 
      })),
      markMessageRead: (id) => set((state) => ({
        messages: state.messages.map((m) => m.id === id ? { ...m, read: true } : m)
      })),
      
      notifications: initialNotifications,
      addNotification: (notification) => set((state) => ({ 
        notifications: [...state.notifications, { ...notification, id: generateId() }] 
      })),
      markNotificationRead: (id) => set((state) => ({
        notifications: state.notifications.map((n) => n.id === id ? { ...n, read: true } : n)
      })),
      clearNotifications: () => set((state) => ({
        notifications: state.notifications.map((n) => ({ ...n, read: true }))
      })),
    }),
    {
      name: 'taskwise-storage',
    }
  )
);
