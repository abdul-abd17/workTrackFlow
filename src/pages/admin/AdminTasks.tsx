import { useState, useCallback } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useAppStore, Task } from "@/lib/store";
import { Plus, Search, Pencil, Trash2, Clock, MessageSquare, Paperclip } from "lucide-react";
import { toast } from "sonner";
import React from "react";

// Task Form Component - Moved outside to prevent recreation
interface TaskFormProps {
  formData: {
    name: string;
    description: string;
    projectId: string;
    assigneeId: string;
    priority: "Low" | "Medium" | "High";
    status: "pending" | "inProgress" | "completed" | "overdue";
    dueDate: string;
  };
  projects: any[];
  employees: any[];
  onNameChange: (value: string) => void;
  onDescriptionChange: (value: string) => void;
  onProjectChange: (value: string) => void;
  onAssigneeChange: (value: string) => void;
  onPriorityChange: (value: "Low" | "Medium" | "High") => void;
  onStatusChange: (value: "pending" | "inProgress" | "completed" | "overdue") => void;
  onDueDateChange: (value: string) => void;
}

const TaskForm = React.memo(({
  formData,
  projects,
  employees,
  onNameChange,
  onDescriptionChange,
  onProjectChange,
  onAssigneeChange,
  onPriorityChange,
  onStatusChange,
  onDueDateChange,
}: TaskFormProps) => (
  <div className="grid gap-4 py-4 max-h-[60vh] overflow-y-auto">
    <div className="space-y-2">
      <Label htmlFor="task-name">Task Name *</Label>
      <Input
        id="task-name"
        value={formData.name}
        onChange={(e) => onNameChange(e.target.value)}
        placeholder="Review Contract Draft"
        autoComplete="off"
      />
    </div>
    <div className="space-y-2">
      <Label htmlFor="task-description">Description</Label>
      <Textarea
        id="task-description"
        value={formData.description}
        onChange={(e) => onDescriptionChange(e.target.value)}
        placeholder="Brief description of the task..."
        rows={3}
      />
    </div>
    <div className="grid sm:grid-cols-2 gap-4">
      <div className="space-y-2">
        <Label htmlFor="task-project">Project *</Label>
        <Select
          value={formData.projectId}
          onValueChange={onProjectChange}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select project" />
          </SelectTrigger>
          <SelectContent>
            {projects.map((project) => (
              <SelectItem key={project.id} value={project.id}>
                {project.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="task-assignee">Assign To *</Label>
        <Select
          value={formData.assigneeId}
          onValueChange={onAssigneeChange}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select employee" />
          </SelectTrigger>
          <SelectContent>
            {employees.filter((e) => e.status === "Active").map((employee) => (
              <SelectItem key={employee.id} value={employee.id}>
                {employee.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
    <div className="grid sm:grid-cols-3 gap-4">
      <div className="space-y-2">
        <Label htmlFor="task-priority">Priority</Label>
        <Select
          value={formData.priority}
          onValueChange={onPriorityChange}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Low">Low</SelectItem>
            <SelectItem value="Medium">Medium</SelectItem>
            <SelectItem value="High">High</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="task-status">Status</Label>
        <Select
          value={formData.status}
          onValueChange={onStatusChange}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="inProgress">In Progress</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
            <SelectItem value="overdue">Overdue</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="task-dueDate">Due Date *</Label>
        <Input
          id="task-dueDate"
          type="date"
          value={formData.dueDate}
          onChange={(e) => onDueDateChange(e.target.value)}
        />
      </div>
    </div>
  </div>
));

TaskForm.displayName = "TaskForm";

const AdminTasks = () => {
  const { tasks, projects, employees, clients, addTask, updateTask, deleteTask } = useAppStore();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [priorityFilter, setPriorityFilter] = useState<string>("all");
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editTask, setEditTask] = useState<Task | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    projectId: "",
    assigneeId: "",
    priority: "Medium" as "Low" | "Medium" | "High",
    status: "pending" as "pending" | "inProgress" | "completed" | "overdue",
    dueDate: "",
  });
  
  const filteredTasks = tasks.filter((t) => {
    const matchesSearch = t.name.toLowerCase().includes(search.toLowerCase()) ||
      t.clientName.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "all" || t.status === statusFilter;
    const matchesPriority = priorityFilter === "all" || t.priority === priorityFilter;
    return matchesSearch && matchesStatus && matchesPriority;
  });

  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
      projectId: "",
      assigneeId: "",
      priority: "Medium",
      status: "pending",
      dueDate: "",
    });
  };

  const handleAdd = () => {
    if (!formData.name || !formData.projectId || !formData.assigneeId || !formData.dueDate) {
      toast.error("Please fill in all required fields");
      return;
    }
    const project = projects.find((p) => p.id === formData.projectId);
    const employee = employees.find((e) => e.id === formData.assigneeId);
    addTask({
      name: formData.name,
      description: formData.description,
      projectId: formData.projectId,
      projectName: project?.name || "",
      clientId: project?.clientId || "",
      clientName: project?.clientName || "",
      assigneeId: formData.assigneeId,
      assigneeName: employee?.name || "",
      priority: formData.priority,
      status: formData.status,
      dueDate: formData.dueDate,
      createdAt: new Date().toISOString(),
    });
    toast.success("Task created successfully");
    setIsAddOpen(false);
    resetForm();
  };

  const handleEdit = () => {
    if (!editTask) return;
    const project = projects.find((p) => p.id === formData.projectId);
    const employee = employees.find((e) => e.id === formData.assigneeId);
    updateTask(editTask.id, {
      ...formData,
      projectName: project?.name || editTask.projectName,
      clientId: project?.clientId || editTask.clientId,
      clientName: project?.clientName || editTask.clientName,
      assigneeName: employee?.name || editTask.assigneeName,
    });
    toast.success("Task updated successfully");
    setEditTask(null);
    resetForm();
  };

  const handleDelete = (id: string, name: string) => {
    if (confirm(`Are you sure you want to delete "${name}"?`)) {
      deleteTask(id);
      toast.success("Task deleted successfully");
    }
  };

  const openEdit = (task: Task) => {
    setEditTask(task);
    setFormData({
      name: task.name,
      description: task.description,
      projectId: task.projectId,
      assigneeId: task.assigneeId,
      priority: task.priority,
      status: task.status,
      dueDate: task.dueDate,
    });
  };

  // Memoized handlers
  const handleNameChange = useCallback((value: string) => {
    setFormData((prev) => ({ ...prev, name: value }));
  }, []);

  const handleDescriptionChange = useCallback((value: string) => {
    setFormData((prev) => ({ ...prev, description: value }));
  }, []);

  const handleProjectChange = useCallback((value: string) => {
    setFormData((prev) => ({ ...prev, projectId: value }));
  }, []);

  const handleAssigneeChange = useCallback((value: string) => {
    setFormData((prev) => ({ ...prev, assigneeId: value }));
  }, []);

  const handlePriorityChange = useCallback((value: "Low" | "Medium" | "High") => {
    setFormData((prev) => ({ ...prev, priority: value }));
  }, []);

  const handleStatusChange = useCallback((value: "pending" | "inProgress" | "completed" | "overdue") => {
    setFormData((prev) => ({ ...prev, status: value }));
  }, []);

  const handleDueDateChange = useCallback((value: string) => {
    setFormData((prev) => ({ ...prev, dueDate: value }));
  }, []);

  return (
    <DashboardLayout role="admin">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold">All Tasks</h1>
            <p className="text-muted-foreground">Manage and track all tasks across projects</p>
          </div>
          <Dialog 
            open={isAddOpen} 
            onOpenChange={(open) => {
              setIsAddOpen(open);
              if (!open) {
                setTimeout(() => resetForm(), 100);
              }
            }}
          >
            <DialogTrigger asChild>
              <Button 
                variant="hero"
                onClick={() => {
                  resetForm();
                  setIsAddOpen(true);
                }}
              >
                <Plus className="h-4 w-4 mr-2" />
                New Task
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]" key="add-task-dialog">
              <DialogHeader>
                <DialogTitle>Create New Task</DialogTitle>
                <DialogDescription>
                  Create a new task and assign it to a team member.
                </DialogDescription>
              </DialogHeader>
              <TaskForm
                formData={formData}
                projects={projects}
                employees={employees}
                onNameChange={handleNameChange}
                onDescriptionChange={handleDescriptionChange}
                onProjectChange={handleProjectChange}
                onAssigneeChange={handleAssigneeChange}
                onPriorityChange={handlePriorityChange}
                onStatusChange={handleStatusChange}
                onDueDateChange={handleDueDateChange}
              />
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsAddOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleAdd}>Create Task</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1 sm:max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search tasks..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full sm:w-36">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="inProgress">In Progress</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="overdue">Overdue</SelectItem>
            </SelectContent>
          </Select>
          <Select value={priorityFilter} onValueChange={setPriorityFilter}>
            <SelectTrigger className="w-full sm:w-36">
              <SelectValue placeholder="Priority" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Priority</SelectItem>
              <SelectItem value="High">High</SelectItem>
              <SelectItem value="Medium">Medium</SelectItem>
              <SelectItem value="Low">Low</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Task</TableHead>
                    <TableHead className="hidden md:table-cell">Project</TableHead>
                    <TableHead className="hidden sm:table-cell">Assignee</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="hidden lg:table-cell">Priority</TableHead>
                    <TableHead className="hidden md:table-cell">Due Date</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredTasks.map((task) => (
                    <TableRow key={task.id}>
                      <TableCell>
                        <div className="min-w-0">
                          <p className="font-medium truncate max-w-[200px]">{task.name}</p>
                          <p className="text-xs text-muted-foreground truncate">{task.clientName}</p>
                        </div>
                      </TableCell>
                      <TableCell className="hidden md:table-cell">
                        <span className="truncate max-w-[150px] block">{task.projectName}</span>
                      </TableCell>
                      <TableCell className="hidden sm:table-cell">{task.assigneeName}</TableCell>
                      <TableCell>
                        <Badge variant={task.status as any}>
                          {task.status === "inProgress" ? "In Progress" : 
                           task.status === "pending" ? "Pending" : 
                           task.status === "completed" ? "Completed" : "Overdue"}
                        </Badge>
                      </TableCell>
                      <TableCell className="hidden lg:table-cell">
                        <Badge variant={
                          task.priority === "High" ? "destructive" :
                          task.priority === "Medium" ? "warning" : "secondary"
                        }>
                          {task.priority}
                        </Badge>
                      </TableCell>
                      <TableCell className="hidden md:table-cell">
                        <div className="flex items-center gap-1.5 text-muted-foreground">
                          <Clock className="h-3.5 w-3.5" />
                          {task.dueDate}
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => openEdit(task)}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-destructive hover:text-destructive"
                            onClick={() => handleDelete(task.id, task.name)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* Edit Dialog */}
        <Dialog open={!!editTask} onOpenChange={(open) => !open && setEditTask(null)}>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Edit Task</DialogTitle>
              <DialogDescription>
                Update the task details.
              </DialogDescription>
            </DialogHeader>
            <TaskForm
              formData={formData}
              projects={projects}
              employees={employees}
              onNameChange={handleNameChange}
              onDescriptionChange={handleDescriptionChange}
              onProjectChange={handleProjectChange}
              onAssigneeChange={handleAssigneeChange}
              onPriorityChange={handlePriorityChange}
              onStatusChange={handleStatusChange}
              onDueDateChange={handleDueDateChange}
            />
            <DialogFooter>
              <Button variant="outline" onClick={() => setEditTask(null)}>
                Cancel
              </Button>
              <Button onClick={handleEdit}>Save Changes</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
};

export default AdminTasks;
