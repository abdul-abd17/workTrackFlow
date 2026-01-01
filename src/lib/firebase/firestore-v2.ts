/**
 * Firestore Service V2 - Real-Time Optimized Architecture
 * 
 * Designed for:
 * - Real-time updates (Firestore listeners)
 * - Multi-role users (clients, staff, managers)
 * - Work allocation & status tracking
 * - Reduced miscommunication
 * - Delayed client inputs visibility
 * - Scalability across domains
 */

import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  Timestamp,
  writeBatch,
  serverTimestamp,
  onSnapshot,
  Unsubscribe,
  QuerySnapshot,
  DocumentSnapshot,
  FirestoreError,
  DocumentData,
  QueryConstraint,
  arrayUnion,
  arrayRemove,
} from "firebase/firestore";
import { db } from "./config";

// ============================================================================
// COLLECTION NAMES
// ============================================================================

export const COLLECTIONS = {
  USERS: "users",
  ORGANIZATIONS: "organizations",
  CLIENTS: "clients",
  PROJECTS: "projects",
  TASKS: "tasks",
  TASK_ACTIONS: "taskActions", // 🔥 REAL-TIME
  MESSAGES: "messages",
  DOCUMENTS: "documents",
  NOTIFICATIONS: "notifications", // 🔥 REAL-TIME
  ACTIVITY_LOGS: "activityLogs",
} as const;

// ============================================================================
// TYPE DEFINITIONS
// ============================================================================

/**
 * 1️⃣ users - Internal team + clients
 */
export interface User {
  uid: string; // Firebase Auth UID (document ID)
  name: string;
  email: string;
  role: "admin" | "manager" | "staff" | "client";
  organizationId?: string;
  status: "active" | "inactive" | "pending";
  createdAt: Timestamp | string;
  lastActiveAt: Timestamp | string;
  avatar?: string;
  phone?: string;
}

/**
 * 2️⃣ organizations - Firms / service providers
 */
export interface Organization {
  id: string; // Document ID
  name: string;
  domains: string[]; // ["legal", "compliance", "consulting"]
  createdAt: Timestamp | string;
  ownerId: string;
  settings?: {
    timezone?: string;
    workingHours?: string;
  };
}

/**
 * 3️⃣ clients - Client companies or individuals
 */
export interface Client {
  id: string; // Document ID
  name: string;
  contactEmail: string;
  organizationId: string;
  assignedManagerId?: string;
  status: "active" | "inactive" | "pending";
  createdAt: Timestamp | string;
  phone?: string;
  address?: string;
  notes?: string;
}

/**
 * 4️⃣ projects - Client engagements
 */
export interface Project {
  id: string; // Document ID
  clientId: string;
  organizationId: string;
  domain: "legal" | "compliance" | "consulting" | string;
  title: string;
  description?: string;
  status: "active" | "on_hold" | "completed";
  startDate: Timestamp | string;
  dueDate?: Timestamp | string;
  createdBy: string; // userId
  createdAt: Timestamp | string;
  updatedAt: Timestamp | string;
}

/**
 * 5️⃣ tasks - Work allocation core
 */
export interface Task {
  id: string; // Document ID
  projectId: string;
  clientId: string;
  assignedTo: string[]; // Array of userIds
  assignedBy: string; // userId (manager/admin)
  title: string;
  description?: string;
  status: "pending" | "waiting_client" | "in_progress" | "completed";
  priority: "low" | "medium" | "high";
  dueDate?: Timestamp | string;
  createdAt: Timestamp | string;
  updatedAt: Timestamp | string;
  completedAt?: Timestamp | string;
}

/**
 * 6️⃣ taskActions - 🔥 REAL-TIME COLLECTION
 * Every meaningful action lives here
 */
export interface TaskAction {
  id: string; // Document ID
  taskId: string;
  performedBy: string; // userId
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
  createdAt: Timestamp | string;
}

/**
 * 7️⃣ messages - Task or project communication
 */
export interface Message {
  id: string; // Document ID
  taskId?: string;
  projectId?: string;
  senderId: string; // userId
  receiverRole?: "client" | "internal";
  receiverId?: string; // userId (if specific)
  message: string;
  createdAt: Timestamp | string;
  read: boolean;
  readAt?: Timestamp | string;
  attachments?: {
    url: string;
    name: string;
    type: string;
  }[];
}

/**
 * 8️⃣ documents - Client uploads & internal files
 */
export interface Document {
  id: string; // Document ID
  taskId?: string;
  projectId?: string;
  uploadedBy: string; // userId
  fileUrl: string; // Firebase Storage URL
  fileName: string;
  fileSize: number;
  documentType: "invoice" | "agreement" | "report" | "other";
  status: "pending_review" | "approved" | "rejected";
  uploadedAt: Timestamp | string;
  reviewedBy?: string; // userId
  reviewedAt?: Timestamp | string;
  notes?: string;
}

/**
 * 9️⃣ notifications - 🔥 REAL-TIME
 */
export interface Notification {
  id: string; // Document ID
  userId: string;
  type:
    | "task_assigned"
    | "task_status_change"
    | "client_delay"
    | "client_response"
    | "deadline_warning"
    | "message_received"
    | "document_uploaded";
  referenceId: string; // taskId, projectId, etc.
  message: string;
  read: boolean;
  createdAt: Timestamp | string;
  readAt?: Timestamp | string;
  actionUrl?: string; // Link to relevant page
}

/**
 * 🔟 activityLogs - Compliance & audit trail
 */
export interface ActivityLog {
  id: string; // Document ID
  entityType: "task" | "project" | "document" | "client" | "user";
  entityId: string;
  performedBy: string; // userId
  action: "created" | "updated" | "deleted" | "assigned" | "status_changed";
  changes?: {
    field: string;
    oldValue: any;
    newValue: any;
  }[];
  timestamp: Timestamp | string;
  metadata?: Record<string, any>;
}

// ============================================================================
// GENERIC CRUD OPERATIONS
// ============================================================================

/**
 * Get a document by ID
 */
export const getDocument = async <T = DocumentData>(
  collectionName: string,
  docId: string
): Promise<T | null> => {
  try {
    const docRef = doc(db, collectionName, docId);
    const snapshot = await getDoc(docRef);

    if (snapshot.exists()) {
      return { id: snapshot.id, ...snapshot.data() } as T;
    }
    return null;
  } catch (error) {
    console.error(`Error getting document from ${collectionName}:`, error);
    throw error;
  }
};

/**
 * Get multiple documents with optional query constraints
 */
export const getDocuments = async <T = DocumentData>(
  collectionName: string,
  ...queryConstraints: QueryConstraint[]
): Promise<T[]> => {
  try {
    const collectionRef = collection(db, collectionName);
    const q = queryConstraints.length
      ? query(collectionRef, ...queryConstraints)
      : query(collectionRef);

    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as T[];
  } catch (error) {
    console.error(`Error getting documents from ${collectionName}:`, error);
    throw error;
  }
};

/**
 * Create a document
 */
export const createDocument = async <T = DocumentData>(
  collectionName: string,
  data: Omit<T, "id">,
  docId?: string
): Promise<string> => {
  try {
    const collectionRef = collection(db, collectionName);
    const docRef = docId ? doc(collectionRef, docId) : doc(collectionRef);

    await setDoc(docRef, {
      ...data,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    return docRef.id;
  } catch (error) {
    console.error(`Error creating document in ${collectionName}:`, error);
    throw error;
  }
};

/**
 * Update a document
 */
export const updateDocument = async <T = DocumentData>(
  collectionName: string,
  docId: string,
  updates: Partial<T>
): Promise<void> => {
  try {
    const docRef = doc(db, collectionName, docId);
    await updateDoc(docRef, {
      ...updates,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    console.error(`Error updating document in ${collectionName}:`, error);
    throw error;
  }
};

/**
 * Delete a document
 */
export const deleteDocument = async (
  collectionName: string,
  docId: string
): Promise<void> => {
  try {
    const docRef = doc(db, collectionName, docId);
    await deleteDoc(docRef);
  } catch (error) {
    console.error(`Error deleting document from ${collectionName}:`, error);
    throw error;
  }
};

// ============================================================================
// REAL-TIME LISTENERS
// ============================================================================

/**
 * Subscribe to real-time updates for a single document
 */
export const subscribeToDocument = <T = DocumentData>(
  collectionName: string,
  docId: string,
  callback: (data: T | null) => void,
  onError?: (error: FirestoreError) => void
): Unsubscribe => {
  const docRef = doc(db, collectionName, docId);

  return onSnapshot(
    docRef,
    (snapshot) => {
      if (snapshot.exists()) {
        callback({ id: snapshot.id, ...snapshot.data() } as T);
      } else {
        callback(null);
      }
    },
    (error) => {
      console.error(`Error listening to ${collectionName}/${docId}:`, error);
      if (onError) onError(error);
    }
  );
};

/**
 * Subscribe to real-time updates for a collection query
 */
export const subscribeToCollection = <T = DocumentData>(
  collectionName: string,
  callback: (data: T[]) => void,
  onError?: (error: FirestoreError) => void,
  ...queryConstraints: QueryConstraint[]
): Unsubscribe => {
  const collectionRef = collection(db, collectionName);
  const q = queryConstraints.length
    ? query(collectionRef, ...queryConstraints)
    : query(collectionRef);

  return onSnapshot(
    q,
    (snapshot) => {
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as T[];
      callback(data);
    },
    (error) => {
      console.error(`Error listening to ${collectionName}:`, error);
      if (onError) onError(error);
    }
  );
};

// ============================================================================
// TASK ACTIONS (REAL-TIME COLLECTION)
// ============================================================================

/**
 * Create a task action (logs all meaningful task events)
 */
export const createTaskAction = async (
  taskId: string,
  performedBy: string,
  actionType: TaskAction["actionType"],
  data: {
    oldValue?: string;
    newValue?: string;
    message?: string;
    metadata?: TaskAction["metadata"];
  }
): Promise<string> => {
  try {
    const actionData: Omit<TaskAction, "id"> = {
      taskId,
      performedBy,
      actionType,
      oldValue: data.oldValue,
      newValue: data.newValue,
      message: data.message,
      metadata: data.metadata,
      createdAt: serverTimestamp() as any,
    };

    return await createDocument(COLLECTIONS.TASK_ACTIONS, actionData);
  } catch (error) {
    console.error("Error creating task action:", error);
    throw error;
  }
};

/**
 * Subscribe to real-time task actions for a specific task
 */
export const subscribeToTaskActions = (
  taskId: string,
  callback: (actions: TaskAction[]) => void,
  onError?: (error: FirestoreError) => void
): Unsubscribe => {
  return subscribeToCollection<TaskAction>(
    COLLECTIONS.TASK_ACTIONS,
    callback,
    onError,
    where("taskId", "==", taskId),
    orderBy("createdAt", "desc")
  );
};

/**
 * Get task actions for a specific task
 */
export const getTaskActions = async (
  taskId: string,
  limitCount?: number
): Promise<TaskAction[]> => {
  const constraints: QueryConstraint[] = [
    where("taskId", "==", taskId),
    orderBy("createdAt", "desc"),
  ];

  if (limitCount) {
    constraints.push(limit(limitCount));
  }

  return getDocuments<TaskAction>(
    COLLECTIONS.TASK_ACTIONS,
    ...constraints
  );
};

// ============================================================================
// TASK OPERATIONS WITH ACTION LOGGING
// ============================================================================

/**
 * Update task status and log the action
 */
export const updateTaskStatus = async (
  taskId: string,
  newStatus: Task["status"],
  performedBy: string,
  message?: string
): Promise<void> => {
  try {
    // Get current task to capture old status
    const currentTask = await getDocument<Task>(COLLECTIONS.TASKS, taskId);
    const oldStatus = currentTask?.status;

    // Update task
    await updateDocument(COLLECTIONS.TASKS, taskId, {
      status: newStatus,
      updatedAt: serverTimestamp(),
      ...(newStatus === "completed" && {
        completedAt: serverTimestamp(),
      }),
    });

    // Log the action
    await createTaskAction(taskId, performedBy, "status_change", {
      oldValue: oldStatus,
      newValue: newStatus,
      message: message || `Status changed from ${oldStatus} to ${newStatus}`,
    });
  } catch (error) {
    console.error("Error updating task status:", error);
    throw error;
  }
};

/**
 * Reassign task and log the action
 */
export const reassignTask = async (
  taskId: string,
  newAssigneeIds: string[],
  performedBy: string,
  message?: string
): Promise<void> => {
  try {
    const currentTask = await getDocument<Task>(COLLECTIONS.TASKS, taskId);
    const oldAssignees = currentTask?.assignedTo || [];

    // Update task
    await updateDocument(COLLECTIONS.TASKS, taskId, {
      assignedTo: newAssigneeIds,
      updatedAt: serverTimestamp(),
    });

    // Log the action
    await createTaskAction(taskId, performedBy, "reassignment", {
      message: message || "Task reassigned",
      metadata: {
        previousAssignee: oldAssignees.join(", "),
        newAssignee: newAssigneeIds.join(", "),
      },
    });
  } catch (error) {
    console.error("Error reassigning task:", error);
    throw error;
  }
};

// ============================================================================
// NOTIFICATIONS (REAL-TIME)
// ============================================================================

/**
 * Create a notification
 */
export const createNotification = async (
  notification: Omit<Notification, "id" | "createdAt" | "read">
): Promise<string> => {
  try {
    return await createDocument(COLLECTIONS.NOTIFICATIONS, {
      ...notification,
      read: false,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    console.error("Error creating notification:", error);
    throw error;
  }
};

/**
 * Subscribe to real-time notifications for a user
 */
export const subscribeToUserNotifications = (
  userId: string,
  callback: (notifications: Notification[]) => void,
  onError?: (error: FirestoreError) => void
): Unsubscribe => {
  return subscribeToCollection<Notification>(
    COLLECTIONS.NOTIFICATIONS,
    callback,
    onError,
    where("userId", "==", userId),
    orderBy("createdAt", "desc"),
    limit(50) // Limit to recent 50 notifications
  );
};

/**
 * Mark notification as read
 */
export const markNotificationRead = async (
  notificationId: string
): Promise<void> => {
  try {
    await updateDocument(COLLECTIONS.NOTIFICATIONS, notificationId, {
      read: true,
      readAt: serverTimestamp(),
    });
  } catch (error) {
    console.error("Error marking notification as read:", error);
    throw error;
  }
};

// ============================================================================
// USER OPERATIONS
// ============================================================================

/**
 * Get user by UID
 */
export const getUser = async (uid: string): Promise<User | null> => {
  return getDocument<User>(COLLECTIONS.USERS, uid);
};

/**
 * Create or update user
 */
export const setUser = async (
  uid: string,
  userData: Partial<User>
): Promise<void> => {
  try {
    const userRef = doc(db, COLLECTIONS.USERS, uid);
    const existingUser = await getDoc(userRef);

    if (existingUser.exists()) {
      await updateDoc(userRef, {
        ...userData,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(userRef, {
        uid,
        ...userData,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    console.error("Error setting user:", error);
    throw error;
  }
};

/**
 * Update user's last active timestamp
 */
export const updateUserLastActive = async (uid: string): Promise<void> => {
  try {
    await updateDocument(COLLECTIONS.USERS, uid, {
      lastActiveAt: serverTimestamp(),
    });
  } catch (error) {
    console.error("Error updating user last active:", error);
    // Don't throw - this is a non-critical operation
  }
};

// ============================================================================
// ACTIVITY LOGS
// ============================================================================

/**
 * Create an activity log entry
 */
export const logActivity = async (
  activity: Omit<ActivityLog, "id" | "timestamp">
): Promise<string> => {
  try {
    return await createDocument(COLLECTIONS.ACTIVITY_LOGS, {
      ...activity,
      timestamp: serverTimestamp(),
    });
  } catch (error) {
    console.error("Error logging activity:", error);
    throw error;
  }
};

// ============================================================================
// QUERY HELPERS
// ============================================================================

/**
 * Get tasks assigned to a user
 */
export const getTasksByAssignee = async (
  userId: string
): Promise<Task[]> => {
  return getDocuments<Task>(
    COLLECTIONS.TASKS,
    where("assignedTo", "array-contains", userId),
    orderBy("createdAt", "desc")
  );
};

/**
 * Get tasks for a project
 */
export const getTasksByProject = async (
  projectId: string
): Promise<Task[]> => {
  return getDocuments<Task>(
    COLLECTIONS.TASKS,
    where("projectId", "==", projectId),
    orderBy("createdAt", "desc")
  );
};

/**
 * Get projects for a client
 */
export const getProjectsByClient = async (
  clientId: string
): Promise<Project[]> => {
  return getDocuments<Project>(
    COLLECTIONS.PROJECTS,
    where("clientId", "==", clientId),
    orderBy("createdAt", "desc")
  );
};

/**
 * Get clients for an organization
 */
export const getClientsByOrganization = async (
  organizationId: string
): Promise<Client[]> => {
  return getDocuments<Client>(
    COLLECTIONS.CLIENTS,
    where("organizationId", "==", organizationId),
    orderBy("createdAt", "desc")
  );
};

// ============================================================================
// ERROR HANDLING
// ============================================================================

export const getFirestoreErrorMessage = (code: string): string => {
  switch (code) {
    case "permission-denied":
      return "You don't have permission to perform this action.";
    case "not-found":
      return "The requested document was not found.";
    case "already-exists":
      return "A document with this ID already exists.";
    case "unavailable":
      return "The service is currently unavailable. Please try again later.";
    case "deadline-exceeded":
      return "The operation timed out. Please try again.";
    default:
      return "An error occurred. Please try again.";
  }
};

