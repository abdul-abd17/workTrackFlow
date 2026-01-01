import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useAppStore } from "@/lib/store";
import { Calendar, User } from "lucide-react";

const EmployeeProjects = () => {
  const { projects } = useAppStore();
  const myProjects = projects.filter((p) => p.assigneeId === "1");

  return (
    <DashboardLayout role="employee" userName="Sarah Chen">
      <div className="space-y-6">
        <div><h1 className="text-2xl sm:text-3xl font-bold">My Projects</h1><p className="text-muted-foreground">Projects assigned to you</p></div>
        <div className="grid md:grid-cols-2 gap-4">
          {myProjects.map((p) => (
            <Card key={p.id} className="hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="flex justify-between mb-4">
                  <h3 className="font-semibold text-lg">{p.name}</h3>
                  <Badge variant={p.status === "active" ? "inProgress" : p.status === "completed" ? "completed" : "warning"}>{p.status}</Badge>
                </div>
                <p className="text-sm text-muted-foreground mb-4">{p.description}</p>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm"><span>Progress</span><span>{p.progress}%</span></div>
                  <Progress value={p.progress} className="h-2" />
                </div>
                <div className="flex justify-between mt-4 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1"><User className="h-3 w-3" />{p.clientName}</span>
                  <span className="flex items-center gap-1"><Calendar className="h-3 w-3" />Due: {p.dueDate}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default EmployeeProjects;
