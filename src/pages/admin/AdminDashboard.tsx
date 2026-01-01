import { useNavigate } from "react-router-dom";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { 
  Users, 
  Building2, 
  ClipboardList, 
  TrendingUp,
  Plus,
  ArrowUpRight,
  Clock
} from "lucide-react";

const stats = [
  { label: "Total Clients", value: "42", icon: Building2, change: "+12%", color: "bg-info/10 text-info" },
  { label: "Employees", value: "18", icon: Users, change: "+5%", color: "bg-success/10 text-success" },
  { label: "Active Tasks", value: "156", icon: ClipboardList, change: "+23%", color: "bg-warning/10 text-warning" },
  { label: "Completed", value: "89%", icon: TrendingUp, change: "+8%", color: "bg-primary/10 text-primary" },
];

const recentTasks = [
  { id: 1, name: "Contract Review - ABC Corp", assignee: "Sarah Chen", status: "inProgress", dueDate: "Dec 28", priority: "High" },
  { id: 2, name: "Tax Filing Q4 - XYZ Ltd", assignee: "Mike Johnson", status: "pending", dueDate: "Dec 31", priority: "High" },
  { id: 3, name: "Compliance Audit", assignee: "Emma Wilson", status: "completed", dueDate: "Dec 25", priority: "Medium" },
  { id: 4, name: "Legal Documentation", assignee: "Alex Brown", status: "inProgress", dueDate: "Jan 2", priority: "Low" },
];

const recentClients = [
  { name: "TechStart Inc", projects: 3, status: "Active" },
  { name: "Global Finance Co", projects: 5, status: "Active" },
  { name: "HealthCare Plus", projects: 2, status: "Pending" },
];

const AdminDashboard = () => {
  const navigate = useNavigate();

  return (
    <DashboardLayout role="admin">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold">Dashboard</h1>
            <p className="text-muted-foreground">Welcome back! Here's what's happening today.</p>
          </div>
          <Button variant="hero" onClick={() => navigate("/admin/tasks")}>
            <Plus className="h-4 w-4 mr-2" />
            New Task
          </Button>
        </div>

        {/* Stats Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((stat, index) => (
            <Card key={index} className="hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className={`p-3 rounded-lg ${stat.color}`}>
                    <stat.icon className="h-5 w-5" />
                  </div>
                  <span className="text-xs font-medium text-success flex items-center gap-1">
                    {stat.change}
                    <ArrowUpRight className="h-3 w-3" />
                  </span>
                </div>
                <div className="mt-4">
                  <h3 className="text-3xl font-bold">{stat.value}</h3>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Recent Tasks */}
          <Card className="lg:col-span-2">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg">Recent Tasks</CardTitle>
              <Button variant="ghost" size="sm">View All</Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentTasks.map((task) => (
                  <div key={task.id} className="flex items-center justify-between p-4 rounded-lg bg-secondary/30 hover:bg-secondary/50 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="w-2 h-2 rounded-full bg-primary" />
                      <div>
                        <p className="font-medium">{task.name}</p>
                        <p className="text-sm text-muted-foreground">{task.assignee}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge variant={task.status as any}>
                        {task.status === "inProgress" ? "In Progress" : 
                         task.status === "pending" ? "Pending" : "Completed"}
                      </Badge>
                      <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        {task.dueDate}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Recent Clients */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg">Recent Clients</CardTitle>
              <Button variant="ghost" size="sm">View All</Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentClients.map((client, index) => (
                  <div key={index} className="flex items-center justify-between p-3 rounded-lg hover:bg-secondary/30 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                        <Building2 className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium">{client.name}</p>
                        <p className="text-xs text-muted-foreground">{client.projects} projects</p>
                      </div>
                    </div>
                    <Badge variant={client.status === "Active" ? "success" : "warning"}>
                      {client.status}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Project Progress */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Project Progress</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {[
                { name: "ABC Corp - Contract Review", progress: 75 },
                { name: "XYZ Ltd - Tax Filing", progress: 45 },
                { name: "Global Finance - Audit", progress: 90 },
              ].map((project, index) => (
                <div key={index} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{project.name}</span>
                    <span className="text-sm text-muted-foreground">{project.progress}%</span>
                  </div>
                  <Progress value={project.progress} className="h-2" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default AdminDashboard;
