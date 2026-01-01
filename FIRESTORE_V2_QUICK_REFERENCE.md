# Firestore V2 - Quick Reference Guide

## 🚀 Quick Start

### Import the Service
```typescript
import {
  createDocument,
  updateTaskStatus,
  subscribeToTaskActions,
  COLLECTIONS
} from "@/lib/firebase/firestore-v2";
```

### Use Real-Time Hooks
```typescript
import { useTaskActions, useNotifications } from "@/hooks/useFirestoreRealtime";
```

## 📝 Common Operations

### Create a Task
```typescript
const taskId = await createDocument(COLLECTIONS.TASKS, {
  projectId: "proj_123",
  clientId: "client_456",
  assignedTo: ["user_789"],
  assignedBy: currentUserId,
  title: "Collect documents",
  status: "pending",
  priority: "high"
});

// Log the creation
await createTaskAction(taskId, currentUserId, "status_change", {
  newValue: "pending",
  message: "Task created"
});
```

### Update Task Status
```typescript
await updateTaskStatus(
  taskId,
  "waiting_client",
  currentUserId,
  "Waiting for client response"
);
// Automatically logs to taskActions
```

### Reassign Task
```typescript
await reassignTask(
  taskId,
  ["new_user_123"],
  currentUserId,
  "Reassigned due to workload"
);
```

### Create Notification
```typescript
await createNotification({
  userId: "user_123",
  type: "task_assigned",
  referenceId: taskId,
  message: "You have a new task",
  actionUrl: `/tasks/${taskId}`
});
```

## 🔥 Real-Time Hooks

### Task Actions Feed
```typescript
const { actions, loading } = useTaskActions(taskId);
```

### Notifications
```typescript
const { notifications, unreadCount } = useNotifications(userId);
```

### Single Task
```typescript
const { data: task, loading } = useTask(taskId);
```

### User's Tasks
```typescript
const { data: tasks, loading } = useUserTasks(userId);
```

### Project Tasks
```typescript
const { data: tasks, loading } = useProjectTasks(projectId);
```

## 📊 Collection Names

```typescript
COLLECTIONS.USERS           // "users"
COLLECTIONS.ORGANIZATIONS   // "organizations"
COLLECTIONS.CLIENTS         // "clients"
COLLECTIONS.PROJECTS        // "projects"
COLLECTIONS.TASKS           // "tasks"
COLLECTIONS.TASK_ACTIONS    // "taskActions" 🔥
COLLECTIONS.MESSAGES        // "messages"
COLLECTIONS.DOCUMENTS       // "documents"
COLLECTIONS.NOTIFICATIONS  // "notifications" 🔥
COLLECTIONS.ACTIVITY_LOGS  // "activityLogs"
```

## 🎯 Task Status Values

```typescript
"pending"         // Initial state
"waiting_client"  // Waiting for client input
"in_progress"     // Being worked on
"completed"       // Done
```

## 🔐 User Roles

```typescript
"admin"    // Full access
"manager"  // Manage team & clients
"staff"     // Work on tasks
"client"    // View own projects
```

## 📋 Task Action Types

```typescript
"status_change"     // Task status updated
"comment"           // Comment added
"file_upload"       // File uploaded
"reassignment"      // Task reassigned
"client_response"   // Client responded
"deadline_update"   // Due date changed
"priority_change"   // Priority changed
```

## 🔔 Notification Types

```typescript
"task_assigned"
"task_status_change"
"client_delay"
"client_response"
"deadline_warning"
"message_received"
"document_uploaded"
```

## ⚡ Performance Tips

1. **Use indexes** for all query fields
2. **Limit results** with `limit(50)`
3. **Cache frequently** accessed data
4. **Unsubscribe** from listeners in cleanup

## 🛡️ Security Notes

- All operations require authentication
- Organization-level isolation enforced
- Role-based permissions
- Immutable audit trails

