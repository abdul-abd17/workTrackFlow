import { useState, useCallback, memo } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import { useAppStore, Employee } from "@/lib/store";
import { Plus, Search, Pencil, Trash2, Mail, Phone } from "lucide-react";
import { toast } from "sonner";

interface EmployeeFormProps {
  formData: {
    name: string;
    email: string;
    role: string;
    department: string;
    phone: string;
    status: "Active" | "Inactive";
  };
  onNameChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onEmailChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onRoleChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onPhoneChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onDepartmentChange: (value: string) => void;
  onStatusChange: (value: "Active" | "Inactive") => void;
}

const EmployeeForm = memo(({
  formData,
  onNameChange,
  onEmailChange,
  onRoleChange,
  onPhoneChange,
  onDepartmentChange,
  onStatusChange,
}: EmployeeFormProps) => (
  <div className="grid gap-4 py-4">
    <div className="grid sm:grid-cols-2 gap-4">
      <div className="space-y-2">
        <Label htmlFor="name">Full Name *</Label>
        <Input
          id="name"
          value={formData.name}
          onChange={onNameChange}
          placeholder="John Doe"
          autoComplete="off"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="email">Email *</Label>
        <Input
          id="email"
          type="email"
          value={formData.email}
          onChange={onEmailChange}
          placeholder="john@company.com"
          autoComplete="off"
        />
      </div>
    </div>
    <div className="grid sm:grid-cols-2 gap-4">
      <div className="space-y-2">
        <Label htmlFor="role">Role *</Label>
        <Input
          id="role"
          value={formData.role}
          onChange={onRoleChange}
          placeholder="Senior Consultant"
          autoComplete="off"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="department">Department *</Label>
        <Select
          value={formData.department}
          onValueChange={onDepartmentChange}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select department" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Legal">Legal</SelectItem>
            <SelectItem value="Finance">Finance</SelectItem>
            <SelectItem value="Compliance">Compliance</SelectItem>
            <SelectItem value="IT">IT</SelectItem>
            <SelectItem value="HR">HR</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
    <div className="grid sm:grid-cols-2 gap-4">
      <div className="space-y-2">
        <Label htmlFor="phone">Phone</Label>
        <Input
          id="phone"
          value={formData.phone}
          onChange={onPhoneChange}
          placeholder="+1 555-0100"
          autoComplete="off"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="status">Status</Label>
        <Select
          value={formData.status}
          onValueChange={onStatusChange}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Active">Active</SelectItem>
            <SelectItem value="Inactive">Inactive</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  </div>
));
EmployeeForm.displayName = "EmployeeForm";

const AdminEmployees = () => {
  const { employees, addEmployee, updateEmployee, deleteEmployee } = useAppStore();
  const [search, setSearch] = useState("");
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editEmployee, setEditEmployee] = useState<Employee | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    role: "",
    department: "",
    phone: "",
    status: "Active" as "Active" | "Inactive",
  });

  const filteredEmployees = employees.filter(
    (e) =>
      e.name.toLowerCase().includes(search.toLowerCase()) ||
      e.email.toLowerCase().includes(search.toLowerCase()) ||
      e.department.toLowerCase().includes(search.toLowerCase())
  );

  const resetForm = () => {
    setFormData({
      name: "",
      email: "",
      role: "",
      department: "",
      phone: "",
      status: "Active",
    });
  };

  const handleAdd = () => {
    if (!formData.name || !formData.email || !formData.role || !formData.department) {
      toast.error("Please fill in all required fields");
      return;
    }
    addEmployee({
      ...formData,
      joinDate: new Date().toISOString().split("T")[0],
      assignedTasks: 0,
    });
    toast.success("Employee added successfully");
    setIsAddOpen(false);
    resetForm();
  };

  const handleEdit = () => {
    if (!editEmployee) return;
    updateEmployee(editEmployee.id, formData);
    toast.success("Employee updated successfully");
    setEditEmployee(null);
    resetForm();
  };

  const handleDelete = (id: string, name: string) => {
    if (confirm(`Are you sure you want to delete ${name}?`)) {
      deleteEmployee(id);
      toast.success("Employee deleted successfully");
    }
  };

  const openEdit = (employee: Employee) => {
    setEditEmployee(employee);
    setFormData({
      name: employee.name,
      email: employee.email,
      role: employee.role,
      department: employee.department,
      phone: employee.phone || "",
      status: employee.status,
    });
  };

  const handleNameChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({ ...prev, name: e.target.value }));
  }, []);

  const handleEmailChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({ ...prev, email: e.target.value }));
  }, []);

  const handleRoleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({ ...prev, role: e.target.value }));
  }, []);

  const handlePhoneChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({ ...prev, phone: e.target.value }));
  }, []);

  const handleDepartmentChange = useCallback((value: string) => {
    setFormData((prev) => ({ ...prev, department: value }));
  }, []);

  const handleStatusChange = useCallback((value: "Active" | "Inactive") => {
    setFormData((prev) => ({ ...prev, status: value }));
  }, []);

  return (
    <DashboardLayout role="admin">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold">Employees</h1>
            <p className="text-muted-foreground">Manage your team members</p>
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
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Employee
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]" key="add-employee-dialog">
              <DialogHeader>
                <DialogTitle>Add New Employee</DialogTitle>
                <DialogDescription>
                  Fill in the details to add a new team member.
                </DialogDescription>
              </DialogHeader>
              <EmployeeForm
                formData={formData}
                onNameChange={handleNameChange}
                onEmailChange={handleEmailChange}
                onRoleChange={handleRoleChange}
                onPhoneChange={handlePhoneChange}
                onDepartmentChange={handleDepartmentChange}
                onStatusChange={handleStatusChange}
              />
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsAddOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleAdd}>Add Employee</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        <Card>
          <CardHeader>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <CardTitle className="text-lg">All Employees ({employees.length})</CardTitle>
              <div className="relative w-full sm:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search employees..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead className="hidden md:table-cell">Department</TableHead>
                    <TableHead className="hidden sm:table-cell">Role</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="hidden lg:table-cell">Tasks</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredEmployees.map((employee) => (
                    <TableRow key={employee.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full gradient-primary flex items-center justify-center flex-shrink-0">
                            <span className="text-primary-foreground font-medium text-xs">
                              {employee.name.split(" ").map((n) => n[0]).join("")}
                            </span>
                          </div>
                          <div className="min-w-0">
                            <p className="font-medium truncate">{employee.name}</p>
                            <p className="text-xs text-muted-foreground truncate">{employee.email}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="hidden md:table-cell">{employee.department}</TableCell>
                      <TableCell className="hidden sm:table-cell">{employee.role}</TableCell>
                      <TableCell>
                        <Badge variant={employee.status === "Active" ? "success" : "secondary"}>
                          {employee.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="hidden lg:table-cell">{employee.assignedTasks}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => openEdit(employee)}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-destructive hover:text-destructive"
                            onClick={() => handleDelete(employee.id, employee.name)}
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
        <Dialog open={!!editEmployee} onOpenChange={(open) => !open && setEditEmployee(null)}>
          <DialogContent className="sm:max-w-[500px]" key="edit-employee-dialog">
            <DialogHeader>
              <DialogTitle>Edit Employee</DialogTitle>
              <DialogDescription>
                Update the employee details.
              </DialogDescription>
            </DialogHeader>
            <EmployeeForm
              formData={formData}
              onNameChange={handleNameChange}
              onEmailChange={handleEmailChange}
              onRoleChange={handleRoleChange}
              onPhoneChange={handlePhoneChange}
              onDepartmentChange={handleDepartmentChange}
              onStatusChange={handleStatusChange}
            />
            <DialogFooter>
              <Button variant="outline" onClick={() => setEditEmployee(null)}>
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

export default AdminEmployees;
