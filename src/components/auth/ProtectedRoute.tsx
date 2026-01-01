/**
 * Protected Route Component
 * 
 * Wraps routes that require authentication
 * Redirects to login if user is not authenticated
 * Redirects to role selection if user has no role assigned
 */

import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { Loader2 } from "lucide-react";

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: "admin" | "employee" | "client";
}

export const ProtectedRoute = ({
  children,
  requiredRole,
}: ProtectedRouteProps) => {
  const { user, userProfile, loading, initialized } = useAuth();
  const location = useLocation();

  // Show loading state while checking auth
  if (!initialized || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  // Redirect to login if not authenticated
  if (!user) {
    return <Navigate to="/auth" state={{ from: location }} replace />;
  }

  // If this is the role-select route, allow access even without role
  if (location.pathname === "/role-select") {
    return <>{children}</>;
  }

  // Redirect to role selection if user has no role (for other protected routes)
  if (!userProfile?.role) {
    return <Navigate to="/role-select" replace />;
  }

  // Check role-based access if requiredRole is specified
  if (requiredRole && userProfile.role !== requiredRole) {
    // Redirect to appropriate dashboard based on user's role
    const roleRoutes: Record<string, string> = {
      admin: "/admin",
      employee: "/employee",
      client: "/client",
    };

    return <Navigate to={roleRoutes[userProfile.role] || "/"} replace />;
  }

  return <>{children}</>;
};

