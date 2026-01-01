import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useAppStore } from "@/lib/store";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Legend
} from "recharts";
import { 
  TrendingUp, 
  TrendingDown,
  Users,
  Building2,
  FolderKanban,
  ClipboardList,
  CheckCircle2,
  Clock,
  AlertCircle
} from "lucide-react";

const COLORS = ["hsl(var(--primary))", "hsl(var(--info))", "hsl(var(--success))", "hsl(var(--warning))", "hsl(var(--destructive))"];

const AdminAnalytics = () => {
  const { employees, clients, projects, tasks } = useAppStore();

  // Calculate stats
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.status === "completed").length;
  const inProgressTasks = tasks.filter((t) => t.status === "inProgress").length;
  const pendingTasks = tasks.filter((t) => t.status === "pending").length;
  const overdueTasks = tasks.filter((t) => t.status === "overdue").length;
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const activeProjects = projects.filter((p) => p.status === "active").length;
  const completedProjects = projects.filter((p) => p.status === "completed").length;

  // Task status data for pie chart
  const taskStatusData = [
    { name: "Completed", value: completedTasks },
    { name: "In Progress", value: inProgressTasks },
    { name: "Pending", value: pendingTasks },
    { name: "Overdue", value: overdueTasks },
  ].filter((d) => d.value > 0);

  // Department data for bar chart
  const departmentData = employees.reduce((acc, emp) => {
    const dept = acc.find((d) => d.department === emp.department);
    if (dept) {
      dept.employees += 1;
      dept.tasks += emp.assignedTasks;
    } else {
      acc.push({ department: emp.department, employees: 1, tasks: emp.assignedTasks });
    }
    return acc;
  }, [] as { department: string; employees: number; tasks: number }[]);

  // Monthly trend data (mock)
  const monthlyTrend = [
    { month: "Jul", completed: 45, created: 52 },
    { month: "Aug", completed: 52, created: 48 },
    { month: "Sep", completed: 61, created: 55 },
    { month: "Oct", completed: 58, created: 65 },
    { month: "Nov", completed: 72, created: 68 },
    { month: "Dec", completed: completedTasks, created: totalTasks },
  ];

  // Priority distribution
  const priorityData = [
    { priority: "High", count: tasks.filter((t) => t.priority === "High").length },
    { priority: "Medium", count: tasks.filter((t) => t.priority === "Medium").length },
    { priority: "Low", count: tasks.filter((t) => t.priority === "Low").length },
  ];

  const stats = [
    { 
      label: "Total Employees", 
      value: employees.length, 
      icon: Users, 
      change: "+12%", 
      trend: "up",
      color: "bg-primary/10 text-primary" 
    },
    { 
      label: "Total Clients", 
      value: clients.length, 
      icon: Building2, 
      change: "+8%", 
      trend: "up",
      color: "bg-info/10 text-info" 
    },
    { 
      label: "Active Projects", 
      value: activeProjects, 
      icon: FolderKanban, 
      change: "+15%", 
      trend: "up",
      color: "bg-success/10 text-success" 
    },
    { 
      label: "Task Completion", 
      value: `${completionRate}%`, 
      icon: CheckCircle2, 
      change: "-3%", 
      trend: "down",
      color: "bg-warning/10 text-warning" 
    },
  ];

  return (
    <DashboardLayout role="admin">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">Analytics</h1>
          <p className="text-muted-foreground">Overview of your organization's performance</p>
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
                  <span className={`text-xs font-medium flex items-center gap-1 ${
                    stat.trend === "up" ? "text-success" : "text-destructive"
                  }`}>
                    {stat.change}
                    {stat.trend === "up" ? (
                      <TrendingUp className="h-3 w-3" />
                    ) : (
                      <TrendingDown className="h-3 w-3" />
                    )}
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

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Task Trend Chart */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Task Trends</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={monthlyTrend}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                    <XAxis dataKey="month" className="text-xs" />
                    <YAxis className="text-xs" />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: "hsl(var(--card))", 
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "8px"
                      }}
                    />
                    <Legend />
                    <Line 
                      type="monotone" 
                      dataKey="completed" 
                      stroke="hsl(var(--success))" 
                      strokeWidth={2}
                      name="Completed"
                    />
                    <Line 
                      type="monotone" 
                      dataKey="created" 
                      stroke="hsl(var(--primary))" 
                      strokeWidth={2}
                      name="Created"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Task Status Pie Chart */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Task Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={taskStatusData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={5}
                      dataKey="value"
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    >
                      {taskStatusData.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: "hsl(var(--card))", 
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "8px"
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Department Performance */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Department Overview</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={departmentData}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                    <XAxis dataKey="department" className="text-xs" />
                    <YAxis className="text-xs" />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: "hsl(var(--card))", 
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "8px"
                      }}
                    />
                    <Legend />
                    <Bar dataKey="employees" fill="hsl(var(--primary))" name="Employees" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="tasks" fill="hsl(var(--info))" name="Tasks" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Task Overview */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Task Overview</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-lg bg-success/10">
                  <div className="flex items-center gap-2 text-success mb-2">
                    <CheckCircle2 className="h-5 w-5" />
                    <span className="font-medium">Completed</span>
                  </div>
                  <p className="text-2xl font-bold">{completedTasks}</p>
                </div>
                <div className="p-4 rounded-lg bg-info/10">
                  <div className="flex items-center gap-2 text-info mb-2">
                    <Clock className="h-5 w-5" />
                    <span className="font-medium">In Progress</span>
                  </div>
                  <p className="text-2xl font-bold">{inProgressTasks}</p>
                </div>
                <div className="p-4 rounded-lg bg-warning/10">
                  <div className="flex items-center gap-2 text-warning mb-2">
                    <ClipboardList className="h-5 w-5" />
                    <span className="font-medium">Pending</span>
                  </div>
                  <p className="text-2xl font-bold">{pendingTasks}</p>
                </div>
                <div className="p-4 rounded-lg bg-destructive/10">
                  <div className="flex items-center gap-2 text-destructive mb-2">
                    <AlertCircle className="h-5 w-5" />
                    <span className="font-medium">Overdue</span>
                  </div>
                  <p className="text-2xl font-bold">{overdueTasks}</p>
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="font-medium">Priority Distribution</h4>
                {priorityData.map((item) => (
                  <div key={item.priority} className="space-y-1">
                    <div className="flex items-center justify-between text-sm">
                      <span>{item.priority}</span>
                      <span className="text-muted-foreground">{item.count} tasks</span>
                    </div>
                    <Progress 
                      value={totalTasks > 0 ? (item.count / totalTasks) * 100 : 0} 
                      className="h-2" 
                    />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AdminAnalytics;
