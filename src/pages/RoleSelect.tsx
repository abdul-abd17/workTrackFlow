import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { UserCog, Briefcase, Building2, ArrowRight, Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

const roles = [
  {
    id: "admin" as const,
    icon: UserCog,
    title: "Admin",
    description: "Manage users, projects, and oversee all operations",
    path: "/admin",
    color: "from-primary to-primary/80",
  },
  {
    id: "employee" as const,
    icon: Briefcase,
    title: "Employee",
    description: "View and manage assigned tasks and communicate with team",
    path: "/employee",
    color: "from-accent to-info",
  },
  {
    id: "client" as const,
    icon: Building2,
    title: "Client",
    description: "Track project progress and collaborate with your provider",
    path: "/client",
    color: "from-success to-success/70",
  },
];

const RoleSelect = () => {
  const navigate = useNavigate();
  const { updateUserRole, userProfile, initialized, loading: authLoading } = useAuth();
  const [loading, setLoading] = useState<string | null>(null);

  // Auto-redirect if user already has a role
  useEffect(() => {
    if (initialized && !authLoading && userProfile?.role) {
      const roleRoutes: Record<string, string> = {
        admin: "/admin",
        employee: "/employee",
        client: "/client",
      };
      const route = roleRoutes[userProfile.role];
      if (route) {
        navigate(route, { replace: true });
      }
    }
  }, [userProfile, initialized, navigate, authLoading]);

  // Show loading while auth is initializing
  if (!initialized || authLoading) {
    return (
      <div className="min-h-screen gradient-hero flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  const handleRoleSelect = async (roleId: "admin" | "employee" | "client", path: string) => {
    // If user already has this role, just navigate
    if (userProfile?.role === roleId) {
      navigate(path, { replace: true });
      return;
    }

    setLoading(roleId);
    try {
      await updateUserRole(roleId);
      toast.success(`Role set to ${roleId}!`);
      // Wait a moment for the profile to update, then navigate
      setTimeout(() => {
        navigate(path, { replace: true });
      }, 100);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Failed to set role";
      toast.error(errorMessage);
      setLoading(null);
    }
  };

  return (
    <div className="min-h-screen gradient-hero flex items-center justify-center p-4">
      {/* Background decorations */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-1/2 -right-1/4 w-[600px] h-[600px] rounded-full bg-accent/5 blur-3xl" />
        <div className="absolute -bottom-1/4 -left-1/4 w-[500px] h-[500px] rounded-full bg-primary/5 blur-3xl" />
      </div>

      <div className="relative w-full max-w-3xl">
        <div className="text-center mb-10">
          {/* Logo */}
          <div className="flex items-center justify-center gap-2 mb-6">
            <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-lg">TW</span>
            </div>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold mb-3">Welcome to TaskWise</h1>
          <p className="text-lg text-muted-foreground">
            Select your role to access your personalized dashboard
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {roles.map((role) => {
            const isSelected = userProfile?.role === role.id;
            const isLoading = loading === role.id;
            return (
              <Card 
                key={role.id}
                className={`group cursor-pointer hover:shadow-xl transition-all duration-300 hover:-translate-y-1 ${
                  isSelected ? "ring-2 ring-primary" : ""
                }`}
                onClick={() => !isLoading && handleRoleSelect(role.id, role.path)}
              >
                <CardContent className="p-6 text-center">
                  <div className={`w-16 h-16 rounded-xl bg-gradient-to-br ${role.color} flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300`}>
                    <role.icon className="h-8 w-8 text-primary-foreground" />
                  </div>
                  <h3 className="text-xl font-bold mb-2">{role.title}</h3>
                  <p className="text-sm text-muted-foreground mb-4">{role.description}</p>
                  {isSelected && (
                    <p className="text-xs text-primary mb-2 font-medium">Current Role</p>
                  )}
                  <Button 
                    variant="ghost" 
                    className="group-hover:bg-secondary"
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Setting...
                      </>
                    ) : (
                      <>
                        Continue
                        <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <p className="text-center text-sm text-muted-foreground mt-8">
          Your role determines your access level and available features.
          <br />
          Contact an administrator if you need to change your role.
        </p>
      </div>
    </div>
  );
};

export default RoleSelect;
