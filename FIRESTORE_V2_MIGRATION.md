# Firestore V2 Architecture - Migration Guide

## 🎯 Overview

This document describes the new Firestore architecture optimized for:
- ✅ Real-time updates (Firestore listeners)
- ✅ Multi-role users (clients, staff, managers)
- ✅ Work allocation & status tracking
- ✅ Reduced miscommunication
- ✅ Delayed client inputs visibility
- ✅ Scalability across domains

## 📂 Collections Structure

### 1️⃣ `users` Collection
**Document ID:** Firebase Auth UID

```typescript
{
  uid: string;              // Firebase Auth UID (same as doc ID)
  name: string;
  email: string;
  role: "admin" | "manager" | "staff" | "client";
  organizationId?: string;
  status: "active" | "inactive" | "pending";
  createdAt: Timestamp;
  lastActiveAt: Timestamp;  // Updated in real-time
  avatar?: string;
  phone?: string;
}
```

**Key Features:**
- UID-based access control
- `lastActiveAt` updates in real-time
- Role-based permissions

### 2️⃣ `organizations` Collection
**Document ID:** Auto-generated

```typescript
{
  id: string;
  name: string;
  domains: string[];        // ["legal", "compliance", "consulting"]
  createdAt: Timestamp;
  ownerId: string;          // userId
  settings?: {
    timezone?: string;
    workingHours?: string;
  };
}
```

### 3️⃣ `clients` Collection
**Document ID:** Auto-generated

```typescript
{
  id: string;
  name: string;
  contactEmail: string;
  organizationId: string;
  assignedManagerId?: string;
  status: "active" | "inactive" | "pending";
  createdAt: Timestamp;
  phone?: string;
  address?: string;
  notes?: string;
}
```

### 4️⃣ `projects` Collection
**Document ID:** Auto-generated

```typescript
{
  id: string;
  clientId: string;
  organizationId: string;
  domain: "legal" | "compliance" | "consulting" | string;
  title: string;
  description?: string;
  status: "active" | "on_hold" | "completed";
  startDate: Timestamp;
  dueDate?: Timestamp;
  createdBy: string;        // userId
  createdAt: Timestamp;
  updatedAt: Timestamp;
}
```

### 5️⃣ `tasks` Collection
**Document ID:** Auto-generated

```typescript
{
  id: string;
  projectId: string;
  clientId: string;
  assignedTo: string[];     // Array of userIds
  assignedBy: string;       // userId (manager/admin)
  title: string;
  description?: string;
  status: "pending" | "waiting_client" | "in_progress" | "completed";
  priority: "low" | "medium" | "high";
  dueDate?: Timestamp;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  completedAt?: Timestamp;
}
```

**Key Features:**
- Multiple assignees support
- Status tracking with `waiting_client` for visibility
- Priority levels

### 6️⃣ `taskActions` Collection 🔥 REAL-TIME
**Document ID:** Auto-generated

```typescript
{
  id: string;
  taskId: string;
  performedBy: string;      // userId
  actionType: 
    | "status_change"
    | "comment"
    | "file_upload"
    | "reassignment"
    | "client_response"
    | "deadline_update"
    | "priority_change";
  oldValue?: string;
  newValue?: string;
  message?: string;
  metadata?: {
    fileUrl?: string;
    fileName?: string;
    previousAssignee?: string;
    newAssignee?: string;
  };
  createdAt: Timestamp;
}
```

**Key Features:**
- 🔥 **IMMUTABLE** - No updates or deletes (audit trail)
- Real-time listeners for activity feed
- Eliminates miscommunication
- Complete audit trail

### 7️⃣ `messages` Collection
**Document ID:** Auto-generated

```typescript
{
  id: string;
  taskId?: string;
  projectId?: string;
  senderId: string;         // userId
  receiverRole?: "client" | "internal";
  receiverId?: string;      // userId (if specific)
  message: string;
  createdAt: Timestamp;
  read: boolean;
  readAt?: Timestamp;
  attachments?: {
    url: string;
    name: string;
    type: string;
  }[];
}
```

### 8️⃣ `documents` Collection
**Document ID:** Auto-generated

```typescript
{
  id: string;
  taskId?: string;
  projectId?: string;
  uploadedBy: string;       // userId
  fileUrl: string;          // Firebase Storage URL
  fileName: string;
  fileSize: number;
  documentType: "invoice" | "agreement" | "report" | "other";
  status: "pending_review" | "approved" | "rejected";
  uploadedAt: Timestamp;
  reviewedBy?: string;      // userId
  reviewedAt?: Timestamp;
  notes?: string;
}
```

### 9️⃣ `notifications` Collection 🔥 REAL-TIME
**Document ID:** Auto-generated

```typescript
{
  id: string;
  userId: string;
  type:
    | "task_assigned"
    | "task_status_change"
    | "client_delay"
    | "client_response"
    | "deadline_warning"
    | "message_received"
    | "document_uploaded";
  referenceId: string;      // taskId, projectId, etc.
  message: string;
  read: boolean;
  createdAt: Timestamp;
  readAt?: Timestamp;
  actionUrl?: string;       // Link to relevant page
}
```

**Key Features:**
- Real-time updates for delayed client alerts
- Task reassignment notifications
- Deadline warnings

### 🔟 `activityLogs` Collection
**Document ID:** Auto-generated

```typescript
{
  id: string;
  entityType: "task" | "project" | "document" | "client" | "user";
  entityId: string;
  performedBy: string;     // userId
  action: "created" | "updated" | "deleted" | "assigned" | "status_changed";
  changes?: {
    field: string;
    oldValue: any;
    newValue: any;
  }[];
  timestamp: Timestamp;
  metadata?: Record<string, any>;
}
```

**Key Features:**
- Immutable audit trail
- Compliance-ready
- Complete change history

## 🔥 Real-Time Features

### Task Actions Listener
```typescript
import { useTaskActions } from "@/hooks/useFirestoreRealtime";

const { actions, loading, error } = useTaskActions(taskId);
// Automatically updates when task actions change
```

### Notifications Listener
```typescript
import { useNotifications } from "@/hooks/useFirestoreRealtime";

const { notifications, unreadCount, loading } = useNotifications(userId);
// Real-time notification updates
```

### Task Updates
```typescript
import { useTask } from "@/hooks/useFirestoreRealtime";

const { data: task, loading } = useTask(taskId);
// Real-time task updates
```

## 📝 Usage Examples

### Creating a Task with Action Logging
```typescript
import { 
  createDocument, 
  createTaskAction,
  COLLECTIONS 
} from "@/lib/firebase/firestore-v2";

// Create task
const taskId = await createDocument(COLLECTIONS.TASKS, {
  projectId: "proj_123",
  clientId: "client_456",
  assignedTo: ["user_789"],
  assignedBy: currentUserId,
  title: "Collect financial documents",
  status: "pending",
  priority: "high",
  // ... other fields
});

// Log the creation action
await createTaskAction(taskId, currentUserId, "status_change", {
  newValue: "pending",
  message: "Task created and assigned"
});
```

### Updating Task Status (with Action Logging)
```typescript
import { updateTaskStatus } from "@/lib/firebase/firestore-v2";

// This automatically logs the action
await updateTaskStatus(
  taskId,
  "waiting_client",
  currentUserId,
  "Waiting for client to provide documents"
);
```

### Reassigning a Task
```typescript
import { reassignTask } from "@/lib/firebase/firestore-v2";

await reassignTask(
  taskId,
  ["new_user_123"],
  currentUserId,
  "Reassigned due to workload"
);
```

### Creating Notifications
```typescript
import { createNotification, COLLECTIONS } from "@/lib/firebase/firestore-v2";

// Notify user about task assignment
await createNotification({
  userId: "user_123",
  type: "task_assigned",
  referenceId: taskId,
  message: "You have been assigned a new task",
  actionUrl: `/tasks/${taskId}`
});
```

## 🔐 Security Rules

The new security rules (`firestore.rules.v2`) enforce:
- ✅ UID-based access control
- ✅ Organization-level isolation
- ✅ Role-based permissions
- ✅ Immutable audit trails (taskActions, activityLogs)
- ✅ Client data protection

## 🚀 Migration Steps

### Step 1: Update Security Rules
1. Copy `firestore.rules.v2` to Firebase Console
2. Deploy the new rules
3. Test in Rules Playground

### Step 2: Update User Profiles
Migrate from `userProfiles` to `users`:
```typescript
// Old structure
userProfiles/{uid}

// New structure
users/{uid}  // Same UID, but different schema
```

### Step 3: Update Code
1. Import from `firestore-v2.ts` instead of `firestore.ts`
2. Use new hooks from `useFirestoreRealtime.ts`
3. Update type definitions

### Step 4: Data Migration Script
```typescript
// Run once to migrate existing data
import { migrateData } from "./migration-script";
await migrateData();
```

## ✅ Benefits

1. **Real-Time Visibility**: All actions are visible immediately
2. **No Miscommunication**: Complete audit trail in taskActions
3. **Client Delay Tracking**: `waiting_client` status + notifications
4. **Scalable**: Denormalized structure, no joins needed
5. **Audit-Ready**: Immutable logs for compliance
6. **Multi-Role Support**: Clear role hierarchy (admin > manager > staff > client)

## 📊 Performance Considerations

- **Indexes Required:**
  - `tasks`: `assignedTo` (array-contains), `projectId`, `clientId`
  - `taskActions`: `taskId`, `createdAt`
  - `notifications`: `userId`, `createdAt`
  - `projects`: `clientId`, `organizationId`

- **Query Optimization:**
  - Use `limit()` for large collections
  - Use `orderBy()` with indexes
  - Cache frequently accessed data

## 🔄 Backward Compatibility

The old `firestore.ts` file remains for backward compatibility. Gradually migrate:
1. Start using `firestore-v2.ts` for new features
2. Migrate existing features one by one
3. Remove old code once migration is complete

