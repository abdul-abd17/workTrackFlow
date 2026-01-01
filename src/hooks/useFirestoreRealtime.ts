/**
 * React Hooks for Firestore Real-Time Listeners
 * 
 * Provides easy-to-use hooks for subscribing to real-time Firestore updates
 */

import { useState, useEffect, useRef } from "react";
import {
  subscribeToDocument,
  subscribeToCollection,
  subscribeToTaskActions,
  subscribeToUserNotifications,
  TaskAction,
  Notification,
  Task,
  User,
  Project,
  Client,
} from "@/lib/firebase/firestore-v2";
import { FirestoreError } from "firebase/firestore";

// ============================================================================
// GENERIC HOOKS
// ============================================================================

/**
 * Subscribe to a single document in real-time
 */
export const useDocument = <T = any>(
  collectionName: string,
  docId: string | null | undefined,
  options?: {
    onError?: (error: FirestoreError) => void;
  }
) => {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<FirestoreError | null>(null);

  useEffect(() => {
    if (!docId) {
      setData(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    const unsubscribe = subscribeToDocument<T>(
      collectionName,
      docId,
      (docData) => {
        setData(docData);
        setLoading(false);
        setError(null);
      },
      (err) => {
        setError(err);
        setLoading(false);
        if (options?.onError) {
          options.onError(err);
        }
      }
    );

    return () => unsubscribe();
  }, [collectionName, docId, options]);

  return { data, loading, error };
};

/**
 * Subscribe to a collection query in real-time
 */
export const useCollection = <T = any>(
  collectionName: string,
  queryConstraints: any[] = [],
  options?: {
    onError?: (error: FirestoreError) => void;
  }
) => {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<FirestoreError | null>(null);

  useEffect(() => {
    setLoading(true);
    const unsubscribe = subscribeToCollection<T>(
      collectionName,
      (docs) => {
        setData(docs);
        setLoading(false);
        setError(null);
      },
      (err) => {
        setError(err);
        setLoading(false);
        if (options?.onError) {
          options.onError(err);
        }
      },
      ...queryConstraints
    );

    return () => unsubscribe();
  }, [collectionName, JSON.stringify(queryConstraints), options]);

  return { data, loading, error };
};

// ============================================================================
// TASK ACTIONS HOOKS
// ============================================================================

/**
 * Subscribe to real-time task actions for a specific task
 */
export const useTaskActions = (
  taskId: string | null | undefined,
  options?: {
    onError?: (error: FirestoreError) => void;
  }
) => {
  const [actions, setActions] = useState<TaskAction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<FirestoreError | null>(null);

  useEffect(() => {
    if (!taskId) {
      setActions([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const unsubscribe = subscribeToTaskActions(
      taskId,
      (taskActions) => {
        setActions(taskActions);
        setLoading(false);
        setError(null);
      },
      (err) => {
        setError(err);
        setLoading(false);
        if (options?.onError) {
          options.onError(err);
        }
      }
    );

    return () => unsubscribe();
  }, [taskId, options]);

  return { actions, loading, error };
};

// ============================================================================
// NOTIFICATIONS HOOKS
// ============================================================================

/**
 * Subscribe to real-time notifications for the current user
 */
export const useNotifications = (
  userId: string | null | undefined,
  options?: {
    onError?: (error: FirestoreError) => void;
  }
) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<FirestoreError | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!userId) {
      setNotifications([]);
      setUnreadCount(0);
      setLoading(false);
      return;
    }

    setLoading(true);
    const unsubscribe = subscribeToUserNotifications(
      userId,
      (notifs) => {
        setNotifications(notifs);
        setUnreadCount(notifs.filter((n) => !n.read).length);
        setLoading(false);
        setError(null);
      },
      (err) => {
        setError(err);
        setLoading(false);
        if (options?.onError) {
          options.onError(err);
        }
      }
    );

    return () => unsubscribe();
  }, [userId, options]);

  return { notifications, unreadCount, loading, error };
};

// ============================================================================
// TASK HOOKS
// ============================================================================

/**
 * Subscribe to a single task in real-time
 */
export const useTask = (
  taskId: string | null | undefined,
  options?: {
    onError?: (error: FirestoreError) => void;
  }
) => {
  return useDocument<Task>("tasks", taskId, options);
};

/**
 * Subscribe to tasks assigned to a user
 */
export const useUserTasks = (
  userId: string | null | undefined,
  options?: {
    onError?: (error: FirestoreError) => void;
  }
) => {
  const { where } = require("firebase/firestore");
  return useCollection<Task>(
    "tasks",
    userId ? [where("assignedTo", "array-contains", userId)] : [],
    options
  );
};

/**
 * Subscribe to tasks for a project
 */
export const useProjectTasks = (
  projectId: string | null | undefined,
  options?: {
    onError?: (error: FirestoreError) => void;
  }
) => {
  const { where } = require("firebase/firestore");
  return useCollection<Task>(
    "tasks",
    projectId ? [where("projectId", "==", projectId)] : [],
    options
  );
};

// ============================================================================
// USER HOOKS
// ============================================================================

/**
 * Subscribe to a user in real-time
 */
export const useUser = (
  userId: string | null | undefined,
  options?: {
    onError?: (error: FirestoreError) => void;
  }
) => {
  return useDocument<User>("users", userId, options);
};

// ============================================================================
// PROJECT HOOKS
// ============================================================================

/**
 * Subscribe to a project in real-time
 */
export const useProject = (
  projectId: string | null | undefined,
  options?: {
    onError?: (error: FirestoreError) => void;
  }
) => {
  return useDocument<Project>("projects", projectId, options);
};

/**
 * Subscribe to projects for a client
 */
export const useClientProjects = (
  clientId: string | null | undefined,
  options?: {
    onError?: (error: FirestoreError) => void;
  }
) => {
  const { where } = require("firebase/firestore");
  return useCollection<Project>(
    "projects",
    clientId ? [where("clientId", "==", clientId)] : [],
    options
  );
};

// ============================================================================
// CLIENT HOOKS
// ============================================================================

/**
 * Subscribe to a client in real-time
 */
export const useClient = (
  clientId: string | null | undefined,
  options?: {
    onError?: (error: FirestoreError) => void;
  }
) => {
  return useDocument<Client>("clients", clientId, options);
};

