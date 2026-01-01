import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useAppStore } from "@/lib/store";
import { Calendar, User, Clock } from "lucide-react";

const ClientProjects = () => {
  const { projects } = useAppStore();
  const myProjects = projects.filter((p) => p.clientId === "1");

  return (
    <DashboardLayout role="client" userName="TechStart Inc">
      <div className="space-y-6">
        <div><h1 className="text-2xl sm:text-3xl font-bold">My Projects</h1><p className="text-muted-foreground">Track your project progress</p></div>
        <div className="grid gap-4">
          {myProjects.map((p) => (
            <Card key={p.id} className="hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-4">
                  <div><h3 className="font-semibold text-lg">{p.name}</h3><p className="text-sm text-muted-foreground">{p.description}</p></div>
                  <Badge variant={p.status === "active" ? "inProgress" : p.status === "completed" ? "completed" : "warning"}>{p.status}</Badge>
                </div>
                <div className="space-y-2 mb-4"><div className="flex justify-between text-sm"><span>Progress</span><span>{p.progress}%</span></div><Progress value={p.progress} className="h-2" /></div>
                <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1"><User className="h-3 w-3" />{p.assigneeName}</span>
                  <span className="flex items-center gap-1"><Calendar className="h-3 w-3" />Due: {p.dueDate}</span>
                  <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{p.completedTasks}/{p.tasks} tasks</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ClientProjects;
