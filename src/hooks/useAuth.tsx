/**
 * Authentication Hook
 * 
 * Provides authentication state and methods throughout the app
 * Manages user session and profile synchronization with Firestore
 */

import { useState, useEffect, createContext, useContext, ReactNode } from "react";
import { User } from "firebase/auth";
import {
  signIn,
  signUp,
  logOut,
  resetPassword,
  onAuthStateChange,
  getCurrentUser,
  formatAuthUser,
  AuthUser,
} from "@/lib/firebase/auth";
import {
  getUserProfile,
  UserProfile,
  setUserRole,
} from "@/lib/firebase/firestore";

interface AuthContextType {
  // Auth state
  user: User | null;
  authUser: AuthUser | null;
  userProfile: UserProfile | null;
  loading: boolean;
  initialized: boolean;

  // Auth methods
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, displayName: string) => Promise<void>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  updateUserRole: (role: "admin" | "employee" | "client") => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [user, setUser] = useState<User | null>(null);
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [initialized, setInitialized] = useState(false);

  // Load user profile from Firestore when user changes
  useEffect(() => {
    const loadUserProfile = async (uid: string) => {
      try {
        const profile = await getUserProfile(uid);
        setUserProfile(profile);
      } catch (error) {
        console.error("Error loading user profile:", error);
        setUserProfile(null);
      } finally {
        setLoading(false);
        setInitialized(true);
      }
    };

    if (user) {
      loadUserProfile(user.uid);
    } else {
      setUserProfile(null);
      setLoading(false);
      setInitialized(true);
    }
  }, [user]);

  // Subscribe to auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChange((firebaseUser) => {
      setUser(firebaseUser);
      setAuthUser(formatAuthUser(firebaseUser));
      setLoading(true);
    });

    return () => unsubscribe();
  }, []);

  // Auth methods
  const handleSignIn = async (email: string, password: string) => {
    try {
      await signIn(email, password);
      // Auth state change will be handled by onAuthStateChange
    } catch (error) {
      throw error;
    }
  };

  const handleSignUp = async (
    email: string,
    password: string,
    displayName: string
  ) => {
    try {
      await signUp(email, password, displayName);
      // Auth state change will be handled by onAuthStateChange
    } catch (error) {
      throw error;
    }
  };

  const handleLogout = async () => {
    try {
      await logOut();
      setUser(null);
      setAuthUser(null);
      setUserProfile(null);
    } catch (error) {
      throw error;
    }
  };

  const handleResetPassword = async (email: string) => {
    try {
      await resetPassword(email);
    } catch (error) {
      throw error;
    }
  };

  const handleUpdateUserRole = async (
    role: "admin" | "employee" | "client"
  ) => {
    if (!user) {
      throw new Error("No user is currently signed in");
    }

    try {
      await setUserRole(user.uid, role);
      // Reload user profile to get updated role
      const updatedProfile = await getUserProfile(user.uid);
      setUserProfile(updatedProfile);
    } catch (error) {
      throw error;
    }
  };

  const value: AuthContextType = {
    user,
    authUser,
    userProfile,
    loading,
    initialized,
    signIn: handleSignIn,
    signUp: handleSignUp,
    logout: handleLogout,
    resetPassword: handleResetPassword,
    updateUserRole: handleUpdateUserRole,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

