import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { 
  FolderKanban, 
  Clock,
  CheckCircle2,
  Upload,
  MessageSquare,
  User,
  FileText
} from "lucide-react";

const stats = [
  { label: "Active Projects", value: "3", icon: FolderKanban, color: "bg-primary/10 text-primary" },
  { label: "Tasks in Progress", value: "7", icon: Clock, color: "bg-info/10 text-info" },
  { label: "Completed", value: "12", icon: CheckCircle2, color: "bg-success/10 text-success" },
  { label: "Documents", value: "24", icon: FileText, color: "bg-warning/10 text-warning" },
];

const projects = [
  { 
    id: 1, 
    name: "Q4 Tax Filing", 
    assignee: "Sarah Chen",
    status: "inProgress", 
    progress: 65,
    tasks: { completed: 4, total: 6 },
    dueDate: "Dec 31, 2024"
  },
  { 
    id: 2, 
    name: "Contract Review", 
    assignee: "Mike Johnson",
    status: "inProgress", 
    progress: 40,
    tasks: { completed: 2, total: 5 },
    dueDate: "Jan 5, 2025"
  },
  { 
    id: 3, 
    name: "Compliance Audit", 
    assignee: "Emma Wilson",
    status: "completed", 
    progress: 100,
    tasks: { completed: 8, total: 8 },
    dueDate: "Dec 20, 2024"
  },
];

const pendingActions = [
  { action: "Upload Q3 financial statements", project: "Q4 Tax Filing", urgency: "high" },
  { action: "Review and sign contract draft", project: "Contract Review", urgency: "medium" },
  { action: "Provide additional documentation", project: "Compliance Audit", urgency: "low" },
];

const recentActivity = [
  { action: "Sarah Chen updated task status", project: "Q4 Tax Filing", time: "2 hours ago" },
  { action: "New document uploaded", project: "Contract Review", time: "5 hours ago" },
  { action: "Mike Johnson added a comment", project: "Contract Review", time: "Yesterday" },
];

const ClientDashboard = () => {
  return (
    <DashboardLayout role="client" userName="TechStart Inc">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold">Project Overview</h1>
            <p className="text-muted-foreground">Track your projects and collaborate with your service provider.</p>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline">
              <MessageSquare className="h-4 w-4 mr-2" />
              Contact Support
            </Button>
            <Button variant="hero">
              <Upload className="h-4 w-4 mr-2" />
              Upload Document
            </Button>
          </div>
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
          {/* Projects */}
          <Card className="lg:col-span-2">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg">My Projects</CardTitle>
              <Button variant="ghost" size="sm">View All</Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {projects.map((project) => (
                  <div key={project.id} className="p-4 rounded-lg bg-secondary/30 hover:bg-secondary/50 transition-colors cursor-pointer">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h4 className="font-semibold">{project.name}</h4>
                        <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
                          <User className="h-3 w-3" />
                          {project.assignee}
                        </div>
                      </div>
                      <Badge variant={project.status as any}>
                        {project.status === "inProgress" ? "In Progress" : "Completed"}
                      </Badge>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Progress</span>
                        <span className="font-medium">{project.progress}%</span>
                      </div>
                      <Progress value={project.progress} className="h-2" />
                      <div className="flex items-center justify-between text-sm pt-2">
                        <span className="text-muted-foreground">
                          {project.tasks.completed}/{project.tasks.total} tasks completed
                        </span>
                        <span className="text-muted-foreground flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          Due: {project.dueDate}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Pending Actions */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Clock className="h-5 w-5 text-warning" />
                  Pending from You
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {pendingActions.map((item, index) => (
                    <div key={index} className="p-3 rounded-lg bg-secondary/30">
                      <p className="font-medium text-sm">{item.action}</p>
                      <div className="flex items-center justify-between mt-2">
                        <p className="text-xs text-muted-foreground">{item.project}</p>
                        <Badge variant={
                          item.urgency === "high" ? "destructive" :
                          item.urgency === "medium" ? "warning" : "secondary"
                        } className="text-xs">
                          {item.urgency}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Recent Activity */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Recent Activity</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recentActivity.map((item, index) => (
                    <div key={index} className="flex items-start gap-3">
                      <div className="w-2 h-2 rounded-full bg-accent mt-2" />
                      <div>
                        <p className="text-sm">{item.action}</p>
                        <p className="text-xs text-muted-foreground">{item.project} • {item.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ClientDashboard;
