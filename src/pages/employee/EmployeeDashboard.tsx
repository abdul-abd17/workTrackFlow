import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { 
  ClipboardList, 
  Clock,
  CheckCircle2,
  AlertCircle,
  Calendar,
  MessageSquare,
  FileText
} from "lucide-react";

const stats = [
  { label: "Assigned Tasks", value: "24", icon: ClipboardList, color: "bg-primary/10 text-primary" },
  { label: "In Progress", value: "8", icon: Clock, color: "bg-info/10 text-info" },
  { label: "Completed", value: "15", icon: CheckCircle2, color: "bg-success/10 text-success" },
  { label: "Overdue", value: "1", icon: AlertCircle, color: "bg-destructive/10 text-destructive" },
];

const myTasks = [
  { id: 1, name: "Review Contract - TechStart Inc", client: "TechStart Inc", status: "inProgress", dueDate: "Dec 28", priority: "High" },
  { id: 2, name: "Prepare Tax Documents", client: "Global Finance Co", status: "pending", dueDate: "Dec 30", priority: "High" },
  { id: 3, name: "Client Consultation Notes", client: "HealthCare Plus", status: "inProgress", dueDate: "Dec 29", priority: "Medium" },
  { id: 4, name: "Compliance Report Draft", client: "ABC Corp", status: "completed", dueDate: "Dec 25", priority: "Low" },
];

const upcomingDeadlines = [
  { task: "Contract Review", client: "TechStart", dueDate: "Tomorrow", urgency: "high" },
  { task: "Tax Documents", client: "Global Finance", dueDate: "In 3 days", urgency: "medium" },
  { task: "Consultation Notes", client: "HealthCare", dueDate: "In 4 days", urgency: "low" },
];

const EmployeeDashboard = () => {
  return (
    <DashboardLayout role="employee" userName="Sarah Chen">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold">My Dashboard</h1>
            <p className="text-muted-foreground">Here's your workload overview for today.</p>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline">
              <Calendar className="h-4 w-4 mr-2" />
              View Calendar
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
          {/* My Tasks */}
          <Card className="lg:col-span-2">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg">My Tasks</CardTitle>
              <Button variant="ghost" size="sm">View All</Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {myTasks.map((task) => (
                  <div key={task.id} className="flex items-center justify-between p-4 rounded-lg bg-secondary/30 hover:bg-secondary/50 transition-colors cursor-pointer">
                    <div className="flex items-center gap-4">
                      <div className={`w-3 h-3 rounded-full ${
                        task.priority === "High" ? "bg-destructive" : 
                        task.priority === "Medium" ? "bg-warning" : "bg-success"
                      }`} />
                      <div>
                        <p className="font-medium">{task.name}</p>
                        <p className="text-sm text-muted-foreground">{task.client}</p>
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

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Upcoming Deadlines */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <AlertCircle className="h-5 w-5 text-warning" />
                  Upcoming Deadlines
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {upcomingDeadlines.map((item, index) => (
                    <div key={index} className="flex items-start justify-between">
                      <div>
                        <p className="font-medium text-sm">{item.task}</p>
                        <p className="text-xs text-muted-foreground">{item.client}</p>
                      </div>
                      <span className={`text-xs font-medium px-2 py-1 rounded ${
                        item.urgency === "high" ? "bg-destructive/10 text-destructive" :
                        item.urgency === "medium" ? "bg-warning/10 text-warning" :
                        "bg-success/10 text-success"
                      }`}>
                        {item.dueDate}
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button variant="outline" className="w-full justify-start">
                  <MessageSquare className="h-4 w-4 mr-2" />
                  Send Message
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <FileText className="h-4 w-4 mr-2" />
                  Upload Document
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Workload Overview */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Weekly Workload</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {["Mon", "Tue", "Wed", "Thu", "Fri"].map((day, index) => (
                <div key={day} className="flex items-center gap-4">
                  <span className="w-10 text-sm text-muted-foreground">{day}</span>
                  <div className="flex-1">
                    <Progress value={[60, 80, 45, 90, 30][index]} className="h-2" />
                  </div>
                  <span className="text-sm text-muted-foreground w-12 text-right">
                    {[3, 4, 2, 5, 1][index]} tasks
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default EmployeeDashboard;
