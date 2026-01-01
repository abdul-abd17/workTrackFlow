import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Link, useLocation } from "react-router-dom";
import { 
  LayoutDashboard, 
  Users, 
  Briefcase, 
  FolderKanban, 
  Settings, 
  LogOut,
  Bell,
  Menu,
  X,
  Building2,
  ClipboardList,
  MessageSquare,
  FileText,
  BarChart3
} from "lucide-react";
import { useState } from "react";

interface SidebarLink {
  icon: React.ElementType;
  label: string;
  href: string;
}

interface DashboardLayoutProps {
  children: React.ReactNode;
  role: "admin" | "employee" | "client";
  userName?: string;
}

const roleLinks: Record<string, SidebarLink[]> = {
  admin: [
    { icon: LayoutDashboard, label: "Dashboard", href: "/admin" },
    { icon: Users, label: "Employees", href: "/admin/employees" },
    { icon: Building2, label: "Clients", href: "/admin/clients" },
    { icon: FolderKanban, label: "Projects", href: "/admin/projects" },
    { icon: ClipboardList, label: "All Tasks", href: "/admin/tasks" },
    { icon: BarChart3, label: "Analytics", href: "/admin/analytics" },
    { icon: Settings, label: "Settings", href: "/admin/settings" },
  ],
  employee: [
    { icon: LayoutDashboard, label: "Dashboard", href: "/employee" },
    { icon: ClipboardList, label: "My Tasks", href: "/employee/tasks" },
    { icon: FolderKanban, label: "Projects", href: "/employee/projects" },
    { icon: MessageSquare, label: "Messages", href: "/employee/messages" },
    { icon: FileText, label: "Documents", href: "/employee/documents" },
    { icon: Settings, label: "Settings", href: "/employee/settings" },
  ],
  client: [
    { icon: LayoutDashboard, label: "Dashboard", href: "/client" },
    { icon: FolderKanban, label: "My Projects", href: "/client/projects" },
    { icon: FileText, label: "Documents", href: "/client/documents" },
    { icon: MessageSquare, label: "Messages", href: "/client/messages" },
    { icon: Settings, label: "Settings", href: "/client/settings" },
  ],
};

const roleNames: Record<string, string> = {
  admin: "Administrator",
  employee: "Employee",
  client: "Client",
};

export const DashboardLayout = ({ children, role, userName = "John Doe" }: DashboardLayoutProps) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const links = roleLinks[role];

  return (
    <div className="min-h-screen bg-background">
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-foreground/20 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={cn(
        "fixed inset-y-0 left-0 z-50 w-64 bg-card border-r border-border transform transition-transform duration-200 lg:translate-x-0",
        sidebarOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="h-16 flex items-center justify-between px-4 border-b border-border">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center">
                <span className="text-primary-foreground font-bold text-sm">TW</span>
              </div>
              <span className="font-bold text-lg">TaskWise</span>
            </Link>
            <button className="lg:hidden" onClick={() => setSidebarOpen(false)}>
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* User info */}
          <div className="p-4 border-b border-border">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full gradient-primary flex items-center justify-center">
                <span className="text-primary-foreground font-medium text-sm">
                  {userName.split(" ").map(n => n[0]).join("")}
                </span>
              </div>
              <div>
                <p className="font-medium text-sm">{userName}</p>
                <p className="text-xs text-muted-foreground">{roleNames[role]}</p>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
            {links.map((link) => {
              const isActive = location.pathname === link.href;
              return (
                <Link
                  key={link.href}
                  to={link.href}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200",
                    isActive 
                      ? "bg-primary text-primary-foreground" 
                      : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                  )}
                >
                  <link.icon className="h-5 w-5" />
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Logout */}
          <div className="p-4 border-t border-border">
            <Link to="/">
              <Button variant="ghost" className="w-full justify-start gap-3 text-muted-foreground hover:text-destructive">
                <LogOut className="h-5 w-5" />
                Sign Out
              </Button>
            </Link>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <div className="lg:pl-64">
        {/* Top bar */}
        <header className="h-16 bg-card border-b border-border flex items-center justify-between px-4 sticky top-0 z-30">
          <button 
            className="lg:hidden p-2 -ml-2"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="flex-1" />

          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" className="relative">
              <Bell className="h-5 w-5" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-destructive rounded-full" />
            </Button>
            <Link to="/role-select">
              <Button variant="outline" size="sm">
                Switch Role
              </Button>
            </Link>
          </div>
        </header>

        {/* Page content */}
        <main className="p-6">
          {children}
        </main>
      </div>
    </div>
  );
};
