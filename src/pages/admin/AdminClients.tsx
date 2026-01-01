import { useState, useCallback, memo } from "react";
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
import { useAppStore, Client } from "@/lib/store";
import { Plus, Search, Pencil, Trash2, Building2, Mail, Phone, MapPin } from "lucide-react";
import { toast } from "sonner";

interface ClientFormProps {
  formData: {
    name: string;
    email: string;
    company: string;
    phone: string;
    address: string;
    status: "Active" | "Pending" | "Inactive";
  };
  onNameChange: (value: string) => void;
  onEmailChange: (value: string) => void;
  onCompanyChange: (value: string) => void;
  onPhoneChange: (value: string) => void;
  onAddressChange: (value: string) => void;
  onStatusChange: (value: "Active" | "Pending" | "Inactive") => void;
}

const ClientForm = memo(({
  formData,
  onNameChange,
  onEmailChange,
  onCompanyChange,
  onPhoneChange,
  onAddressChange,
  onStatusChange,
}: ClientFormProps) => (
  <div className="grid gap-4 py-4">
    <div className="grid sm:grid-cols-2 gap-4">
      <div className="space-y-2">
        <Label htmlFor="name">Contact Name *</Label>
        <Input
          id="name"
          value={formData.name}
          onChange={(e) => onNameChange(e.target.value)}
          placeholder="John Smith"
          autoComplete="off"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="company">Company Name *</Label>
        <Input
          id="company"
          value={formData.company}
          onChange={(e) => onCompanyChange(e.target.value)}
          placeholder="TechStart Inc"
          autoComplete="off"
        />
      </div>
    </div>
    <div className="grid sm:grid-cols-2 gap-4">
      <div className="space-y-2">
        <Label htmlFor="email">Email *</Label>
        <Input
          id="email"
          type="email"
          value={formData.email}
          onChange={(e) => onEmailChange(e.target.value)}
          placeholder="john@company.com"
          autoComplete="off"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="phone">Phone</Label>
        <Input
          id="phone"
          value={formData.phone}
          onChange={(e) => onPhoneChange(e.target.value)}
          placeholder="+1 555-0100"
          autoComplete="off"
        />
      </div>
    </div>
    <div className="space-y-2">
      <Label htmlFor="address">Address</Label>
      <Textarea
        id="address"
        value={formData.address}
        onChange={(e) => onAddressChange(e.target.value)}
        placeholder="123 Business Ave, City, State"
        rows={2}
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
          <SelectItem value="Pending">Pending</SelectItem>
          <SelectItem value="Inactive">Inactive</SelectItem>
        </SelectContent>
      </Select>
    </div>
  </div>
));
ClientForm.displayName = "ClientForm";

const AdminClients = () => {
  const { clients, addClient, updateClient, deleteClient } = useAppStore();
  const [search, setSearch] = useState("");
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editClient, setEditClient] = useState<Client | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    company: "",
    phone: "",
    address: "",
    status: "Active" as "Active" | "Pending" | "Inactive",
  });

  const filteredClients = clients.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.company.toLowerCase().includes(search.toLowerCase()) ||
      c.email.toLowerCase().includes(search.toLowerCase())
  );

  const resetForm = () => {
    setFormData({
      name: "",
      email: "",
      company: "",
      phone: "",
      address: "",
      status: "Active",
    });
  };

  const handleAdd = () => {
    if (!formData.name || !formData.email || !formData.company) {
      toast.error("Please fill in all required fields");
      return;
    }
    addClient({
      ...formData,
      projects: 0,
      createdAt: new Date().toISOString().split("T")[0],
    });
    toast.success("Client added successfully");
    setIsAddOpen(false);
    resetForm();
  };

  const handleEdit = () => {
    if (!editClient) return;
    updateClient(editClient.id, formData);
    toast.success("Client updated successfully");
    setEditClient(null);
    resetForm();
  };

  const handleDelete = (id: string, name: string) => {
    if (confirm(`Are you sure you want to delete ${name}?`)) {
      deleteClient(id);
      toast.success("Client deleted successfully");
    }
  };

  const openEdit = (client: Client) => {
    setEditClient(client);
    setFormData({
      name: client.name,
      email: client.email,
      company: client.company,
      phone: client.phone || "",
      address: client.address || "",
      status: client.status,
    });
  };

  const handleNameChange = useCallback((value: string) => {
    setFormData((prev) => ({ ...prev, name: value }));
  }, []);

  const handleEmailChange = useCallback((value: string) => {
    setFormData((prev) => ({ ...prev, email: value }));
  }, []);

  const handleCompanyChange = useCallback((value: string) => {
    setFormData((prev) => ({ ...prev, company: value }));
  }, []);

  const handlePhoneChange = useCallback((value: string) => {
    setFormData((prev) => ({ ...prev, phone: value }));
  }, []);

  const handleAddressChange = useCallback((value: string) => {
    setFormData((prev) => ({ ...prev, address: value }));
  }, []);

  const handleStatusChange = useCallback((value: "Active" | "Pending" | "Inactive") => {
    setFormData((prev) => ({ ...prev, status: value }));
  }, []);

  return (
    <DashboardLayout role="admin">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold">Clients</h1>
            <p className="text-muted-foreground">Manage your client accounts</p>
          </div>
          <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
            <DialogTrigger asChild>
              <Button variant="hero" onClick={resetForm}>
                <Plus className="h-4 w-4 mr-2" />
                Add Client
              </Button>
            </DialogTrigger>
            <DialogContent key="add-client-dialog" className="sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle>Add New Client</DialogTitle>
                <DialogDescription>
                  Fill in the details to add a new client account.
                </DialogDescription>
              </DialogHeader>
              <ClientForm
                formData={formData}
                onNameChange={handleNameChange}
                onEmailChange={handleEmailChange}
                onCompanyChange={handleCompanyChange}
                onPhoneChange={handlePhoneChange}
                onAddressChange={handleAddressChange}
                onStatusChange={handleStatusChange}
              />
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsAddOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleAdd}>Add Client</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search clients..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredClients.map((client) => (
            <Card key={client.id} className="hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Building2 className="h-6 w-6 text-primary" />
                  </div>
                  <Badge variant={
                    client.status === "Active" ? "success" :
                    client.status === "Pending" ? "warning" : "secondary"
                  }>
                    {client.status}
                  </Badge>
                </div>
                <h3 className="font-semibold text-lg mb-1">{client.company}</h3>
                <p className="text-sm text-muted-foreground mb-4">{client.name}</p>
                <div className="space-y-2 text-sm text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4" />
                    <span className="truncate">{client.email}</span>
                  </div>
                  {client.phone && (
                    <div className="flex items-center gap-2">
                      <Phone className="h-4 w-4" />
                      <span>{client.phone}</span>
                    </div>
                  )}
                  {client.address && (
                    <div className="flex items-start gap-2">
                      <MapPin className="h-4 w-4 mt-0.5 flex-shrink-0" />
                      <span className="line-clamp-2">{client.address}</span>
                    </div>
                  )}
                </div>
                <div className="flex items-center justify-between mt-4 pt-4 border-t border-border">
                  <span className="text-sm text-muted-foreground">
                    {client.projects} Projects
                  </span>
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => openEdit(client)}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-destructive hover:text-destructive"
                      onClick={() => handleDelete(client.id, client.company)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Edit Dialog */}
        <Dialog open={!!editClient} onOpenChange={(open) => !open && setEditClient(null)}>
          <DialogContent key="edit-client-dialog" className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Edit Client</DialogTitle>
              <DialogDescription>
                Update the client details.
              </DialogDescription>
            </DialogHeader>
            <ClientForm
              formData={formData}
              onNameChange={handleNameChange}
              onEmailChange={handleEmailChange}
              onCompanyChange={handleCompanyChange}
              onPhoneChange={handlePhoneChange}
              onAddressChange={handleAddressChange}
              onStatusChange={handleStatusChange}
            />
            <DialogFooter>
              <Button variant="outline" onClick={() => setEditClient(null)}>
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

export default AdminClients;
