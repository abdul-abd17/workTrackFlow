/**
 * Firebase Authentication Service
 * 
 * Provides authentication methods: sign up, sign in, sign out, password reset
 * Handles user session management and auth state changes
 */

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  updateProfile,
  User,
  UserCredential,
  onAuthStateChanged,
  AuthError,
} from "firebase/auth";
import { auth } from "./config";
import { createUserProfile } from "./firestore";
import { setUser } from "./firestore-v2";

export interface AuthUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  emailVerified: boolean;
}

/**
 * Convert Firebase User to AuthUser interface
 */
export const formatAuthUser = (user: User | null): AuthUser | null => {
  if (!user) return null;
  return {
    uid: user.uid,
    email: user.email,
    displayName: user.displayName,
    photoURL: user.photoURL,
    emailVerified: user.emailVerified,
  };
};

/**
 * Sign up a new user with email and password
 * Automatically creates user profile in Firestore
 */
export const signUp = async (
  email: string,
  password: string,
  displayName: string
): Promise<UserCredential> => {
  try {
    const userCredential = await createUserWithEmailAndPassword(
      auth,
      email,
      password
    );

    // Update user profile with display name
    if (userCredential.user) {
      await updateProfile(userCredential.user, {
        displayName,
      });
    }

    // Create user profile in Firestore (backward compatibility)
    await createUserProfile(userCredential.user.uid, {
      email,
      displayName,
      role: null, // Will be set during role selection
      createdAt: new Date().toISOString(),
    });

    // Also create user in new V2 structure
    await setUser(userCredential.user.uid, {
      name: displayName,
      email,
      role: "client", // Default role, can be changed later
      status: "pending",
      createdAt: new Date().toISOString() as any,
      lastActiveAt: new Date().toISOString() as any,
    });

    return userCredential;
  } catch (error) {
    const authError = error as AuthError;
    throw new Error(getAuthErrorMessage(authError.code));
  }
};

/**
 * Sign in an existing user
 */
export const signIn = async (
  email: string,
  password: string
): Promise<UserCredential> => {
  try {
    // Validate email format
    if (!email || !email.includes("@")) {
      throw new Error("Please enter a valid email address.");
    }
    
    // Validate password
    if (!password || password.length < 6) {
      throw new Error("Password must be at least 6 characters.");
    }

    return await signInWithEmailAndPassword(auth, email, password);
  } catch (error) {
    const authError = error as AuthError;
    const errorCode = authError.code || "unknown";
    const errorMessage = getAuthErrorMessage(errorCode);
    
    // Log the full error for debugging
    console.error("Firebase Auth Error:", {
      code: errorCode,
      message: authError.message,
      fullError: authError,
    });
    
    throw new Error(errorMessage);
  }
};

/**
 * Sign out the current user
 */
export const logOut = async (): Promise<void> => {
  try {
    await signOut(auth);
  } catch (error) {
    const authError = error as AuthError;
    throw new Error(getAuthErrorMessage(authError.code));
  }
};

/**
 * Send password reset email
 */
export const resetPassword = async (email: string): Promise<void> => {
  try {
    await sendPasswordResetEmail(auth, email);
  } catch (error) {
    const authError = error as AuthError;
    throw new Error(getAuthErrorMessage(authError.code));
  }
};

/**
 * Subscribe to authentication state changes
 * Returns unsubscribe function
 */
export const onAuthStateChange = (
  callback: (user: User | null) => void
): (() => void) => {
  return onAuthStateChanged(auth, callback);
};

/**
 * Get current authenticated user
 */
export const getCurrentUser = (): User | null => {
  return auth.currentUser;
};

/**
 * Convert Firebase Auth error codes to user-friendly messages
 */
const getAuthErrorMessage = (code: string): string => {
  switch (code) {
    case "auth/email-already-in-use":
      return "This email is already registered. Please sign in instead.";
    case "auth/invalid-email":
      return "Invalid email address. Please check your email format.";
    case "auth/operation-not-allowed":
      return "Email/password authentication is not enabled. Please contact support.";
    case "auth/weak-password":
      return "Password is too weak. Please use at least 6 characters.";
    case "auth/user-disabled":
      return "This account has been disabled. Please contact support.";
    case "auth/user-not-found":
      return "No account found with this email address. Please sign up first.";
    case "auth/wrong-password":
      return "Incorrect password. Please try again or reset your password.";
    case "auth/invalid-credential":
    case "auth/invalid-verification-code":
    case "auth/invalid-verification-id":
      return "Invalid credentials. Please check your email and password.";
    case "auth/too-many-requests":
      return "Too many failed attempts. Please try again later or reset your password.";
    case "auth/network-request-failed":
      return "Network error. Please check your internet connection.";
    case "auth/internal-error":
      return "An internal error occurred. Please try again later.";
    case "unknown":
      return "An unexpected error occurred. Please check your email and password, then try again.";
    default:
      // Handle HTTP 400 errors specifically
      if (code.includes("400") || code.includes("INVALID")) {
        return "Invalid request. Please check your email and password format.";
      }
      return `Authentication error: ${code}. Please try again or contact support.`;
  }
};

