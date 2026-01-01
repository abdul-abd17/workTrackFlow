import { useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAppStore } from "@/lib/store";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Clock, MessageSquare, Paperclip } from "lucide-react";
import { toast } from "sonner";
import { FileUpload } from "@/components/ui/file-upload";

const EmployeeTasks = () => {
  const { tasks, updateTask, addTaskComment, addTaskAttachment } = useAppStore();
  const [selectedTask, setSelectedTask] = useState<string | null>(null);
  const [comment, setComment] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const myTasks = tasks.filter((t) => t.assigneeId === "1"); // Sarah Chen's ID
  const filteredTasks = myTasks.filter((t) => statusFilter === "all" || t.status === statusFilter);
  const task = tasks.find((t) => t.id === selectedTask);

  const handleStatusChange = (taskId: string, status: string) => {
    updateTask(taskId, { status: status as any });
    toast.success("Status updated");
  };

  const handleAddComment = () => {
    if (!selectedTask || !comment.trim()) return;
    addTaskComment(selectedTask, {
      userId: "1",
      userName: "Sarah Chen",
      userRole: "employee",
      content: comment,
      createdAt: new Date().toISOString(),
    });
    setComment("");
    toast.success("Comment added");
  };

  const handleFileUpload = (files: FileList | null) => {
    if (!selectedTask || !files) return;
    Array.from(files).forEach((file) => {
      addTaskAttachment(selectedTask, {
        name: file.name,
        size: file.size,
        type: file.type,
        uploadedBy: "Sarah Chen",
        uploadedAt: new Date().toISOString(),
        url: URL.createObjectURL(file),
      });
    });
    toast.success("Files uploaded");
  };

  return (
    <DashboardLayout role="employee" userName="Sarah Chen">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold">My Tasks</h1>
            <p className="text-muted-foreground">Manage your assigned tasks</p>
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="inProgress">In Progress</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="grid gap-4">
          {filteredTasks.map((t) => (
            <Card key={t.id} className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => setSelectedTask(t.id)}>
              <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{t.name}</p>
                  <p className="text-sm text-muted-foreground">{t.clientName} • {t.projectName}</p>
                </div>
                <div className="flex items-center gap-3">
                  <Badge variant={t.priority === "High" ? "destructive" : t.priority === "Medium" ? "warning" : "secondary"}>{t.priority}</Badge>
                  <Badge variant={t.status as any}>{t.status === "inProgress" ? "In Progress" : t.status.charAt(0).toUpperCase() + t.status.slice(1)}</Badge>
                  <span className="text-sm text-muted-foreground flex items-center gap-1"><Clock className="h-3 w-3" />{t.dueDate}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Dialog open={!!selectedTask} onOpenChange={(open) => !open && setSelectedTask(null)}>
          <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
            <DialogHeader><DialogTitle>{task?.name}</DialogTitle></DialogHeader>
            {task && (
              <div className="space-y-4">
                <p className="text-muted-foreground">{task.description}</p>
                <div className="flex gap-4">
                  <Select value={task.status} onValueChange={(v) => handleStatusChange(task.id, v)}>
                    <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="inProgress">In Progress</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <h4 className="font-medium flex items-center gap-2"><Paperclip className="h-4 w-4" />Attachments</h4>
                  <FileUpload onFilesSelected={handleFileUpload} />
                </div>
                <div className="space-y-2">
                  <h4 className="font-medium flex items-center gap-2"><MessageSquare className="h-4 w-4" />Comments</h4>
                  <div className="flex gap-2">
                    <Textarea value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Add a comment..." rows={2} />
                    <Button onClick={handleAddComment}>Send</Button>
                  </div>
                  {task.comments.map((c) => (
                    <div key={c.id} className="p-3 bg-secondary/30 rounded-lg">
                      <p className="text-sm font-medium">{c.userName}</p>
                      <p className="text-sm">{c.content}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
};

export default EmployeeTasks;
