/**
 * Firestore Service
 * 
 * Provides CRUD operations for Firestore collections
 * Handles collection initialization and data synchronization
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
  FirestoreError,
  DocumentData,
  QueryConstraint,
} from "firebase/firestore";
import { db } from "./config";

// Collection names
export const COLLECTIONS = {
  USERS: "users",
  USER_PROFILES: "userProfiles",
  ROLES: "roles",
  APP_SETTINGS: "appSettings",
  EMPLOYEES: "employees",
  CLIENTS: "clients",
  PROJECTS: "projects",
  TASKS: "tasks",
  MESSAGES: "messages",
  NOTIFICATIONS: "notifications",
} as const;

// Type definitions for Firestore documents
export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: "admin" | "employee" | "client" | null;
  avatar?: string;
  phone?: string;
  department?: string;
  company?: string;
  status?: "Active" | "Inactive" | "Pending";
  createdAt: string;
  updatedAt: string;
}

export interface Role {
  id: string;
  name: "admin" | "employee" | "client";
  permissions: string[];
  description: string;
  createdAt: string;
}

export interface AppSettings {
  id: string;
  key: string;
  value: any;
  updatedAt: string;
}

/**
 * Check if a collection exists by attempting to read from it
 */
export const collectionExists = async (
  collectionName: string
): Promise<boolean> => {
  try {
    const collectionRef = collection(db, collectionName);
    const snapshot = await getDocs(collectionRef);
    // Collection exists if we can query it (even if empty)
    return true;
  } catch (error) {
    return false;
  }
};

/**
 * Initialize default roles collection if it doesn't exist
 */
export const initializeRoles = async (): Promise<void> => {
  try {
    const rolesRef = collection(db, COLLECTIONS.ROLES);
    const snapshot = await getDocs(rolesRef);

    // If roles already exist, don't recreate
    if (!snapshot.empty) {
      console.log("Roles collection already initialized");
      return;
    }

    // Create default roles
    const defaultRoles: Omit<Role, "id">[] = [
      {
        name: "admin",
        permissions: [
          "read:all",
          "write:all",
          "delete:all",
          "manage:users",
          "manage:roles",
        ],
        description: "Full system access and user management",
        createdAt: new Date().toISOString(),
      },
      {
        name: "employee",
        permissions: [
          "read:own",
          "write:own",
          "read:assigned",
          "write:assigned",
        ],
        description: "Access to assigned tasks and projects",
        createdAt: new Date().toISOString(),
      },
      {
        name: "client",
        permissions: ["read:own", "read:projects"],
        description: "Access to own projects and communications",
        createdAt: new Date().toISOString(),
      },
    ];

    const batch = writeBatch(db);
    defaultRoles.forEach((role) => {
      const roleRef = doc(rolesRef);
      batch.set(roleRef, { ...role, id: roleRef.id });
    });

    await batch.commit();
    console.log("Roles collection initialized successfully");
  } catch (error) {
    console.error("Error initializing roles:", error);
    throw error;
  }
};

/**
 * Initialize app settings collection if it doesn't exist
 */
export const initializeAppSettings = async (): Promise<void> => {
  try {
    const settingsRef = collection(db, COLLECTIONS.APP_SETTINGS);
    const snapshot = await getDocs(settingsRef);

    if (!snapshot.empty) {
      console.log("App settings collection already initialized");
      return;
    }

    const defaultSettings = [
      { key: "appName", value: "TaskWise" },
      { key: "appVersion", value: "1.0.0" },
      { key: "maintenanceMode", value: false },
    ];

    const batch = writeBatch(db);
    defaultSettings.forEach((setting) => {
      const settingRef = doc(settingsRef);
      batch.set(settingRef, {
        ...setting,
        id: settingRef.id,
        updatedAt: serverTimestamp(),
      });
    });

    await batch.commit();
    console.log("App settings collection initialized successfully");
  } catch (error) {
    console.error("Error initializing app settings:", error);
    throw error;
  }
};

/**
 * Create or update user profile in Firestore
 */
export const createUserProfile = async (
  uid: string,
  profileData: Partial<UserProfile>
): Promise<void> => {
  try {
    const userProfileRef = doc(db, COLLECTIONS.USER_PROFILES, uid);
    const existingProfile = await getDoc(userProfileRef);

    if (existingProfile.exists()) {
      // Update existing profile
      await updateDoc(userProfileRef, {
        ...profileData,
        updatedAt: new Date().toISOString(),
      });
    } else {
      // Create new profile
      await setDoc(userProfileRef, {
        uid,
        ...profileData,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
    }
  } catch (error) {
    console.error("Error creating/updating user profile:", error);
    throw error;
  }
};

/**
 * Get user profile by UID
 */
export const getUserProfile = async (
  uid: string
): Promise<UserProfile | null> => {
  try {
    const userProfileRef = doc(db, COLLECTIONS.USER_PROFILES, uid);
    const snapshot = await getDoc(userProfileRef);

    if (snapshot.exists()) {
      return snapshot.data() as UserProfile;
    }
    return null;
  } catch (error) {
    console.error("Error getting user profile:", error);
    throw error;
  }
};

/**
 * Update user profile
 */
export const updateUserProfile = async (
  uid: string,
  updates: Partial<UserProfile>
): Promise<void> => {
  try {
    const userProfileRef = doc(db, COLLECTIONS.USER_PROFILES, uid);
    await updateDoc(userProfileRef, {
      ...updates,
      updatedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Error updating user profile:", error);
    throw error;
  }
};

/**
 * Set user role
 */
export const setUserRole = async (
  uid: string,
  role: "admin" | "employee" | "client"
): Promise<void> => {
  await updateUserProfile(uid, { role });
  
  // Also update new V2 users collection
  try {
    const { setUser } = await import("./firestore-v2");
    // Map old roles to new roles
    const v2Role = role === "employee" ? "staff" : role === "admin" ? "admin" : "client";
    await setUser(uid, { 
      role: v2Role as "admin" | "manager" | "staff" | "client",
      status: "active"
    });
  } catch (error) {
    console.warn("Failed to update V2 users collection:", error);
    // Don't throw - backward compatibility
  }
};

/**
 * Generic function to get a document by ID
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
 * Generic function to get all documents from a collection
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
 * Generic function to create a document
 */
export const createDocument = async <T = DocumentData>(
  collectionName: string,
  data: Omit<T, "id">,
  docId?: string
): Promise<string> => {
  try {
    const collectionRef = collection(db, collectionName);
    const docRef = docId
      ? doc(collectionRef, docId)
      : doc(collectionRef);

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
 * Generic function to update a document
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
 * Generic function to delete a document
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

/**
 * Initialize all required Firestore collections
 * Call this once when the app starts
 */
export const initializeFirestore = async (): Promise<void> => {
  try {
    console.log("Initializing Firestore collections...");
    await Promise.all([
      initializeRoles(),
      initializeAppSettings(),
    ]);
    console.log("Firestore initialization complete");
  } catch (error) {
    console.error("Error initializing Firestore:", error);
    throw error;
  }
};

/**
 * Convert Firestore error codes to user-friendly messages
 */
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

