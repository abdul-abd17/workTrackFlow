import { useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileUpload } from "@/components/ui/file-upload";
import { File, Download, Trash2 } from "lucide-react";
import { toast } from "sonner";

interface Doc { id: string; name: string; size: number; type: string; uploadedAt: string; }

const EmployeeDocuments = () => {
  const [docs, setDocs] = useState<Doc[]>([
    { id: "1", name: "Contract_Template.pdf", size: 245000, type: "application/pdf", uploadedAt: "2024-12-20" },
    { id: "2", name: "Tax_Guidelines.docx", size: 156000, type: "application/docx", uploadedAt: "2024-12-18" },
  ]);

  const handleUpload = (files: FileList | null) => {
    if (!files) return;
    const newDocs = Array.from(files).map((f, i) => ({ id: String(Date.now() + i), name: f.name, size: f.size, type: f.type, uploadedAt: new Date().toISOString().split("T")[0] }));
    setDocs([...docs, ...newDocs]);
    toast.success("Documents uploaded");
  };

  const handleDelete = (id: string) => { setDocs(docs.filter((d) => d.id !== id)); toast.success("Document deleted"); };

  return (
    <DashboardLayout role="employee" userName="Sarah Chen">
      <div className="space-y-6">
        <div><h1 className="text-2xl sm:text-3xl font-bold">Documents</h1><p className="text-muted-foreground">Manage your files</p></div>
        <Card><CardHeader><CardTitle>Upload Documents</CardTitle></CardHeader><CardContent><FileUpload onFilesSelected={handleUpload} accept=".pdf,.doc,.docx,.xls,.xlsx" /></CardContent></Card>
        <Card><CardHeader><CardTitle>My Documents ({docs.length})</CardTitle></CardHeader>
          <CardContent><div className="space-y-2">
            {docs.map((d) => (
              <div key={d.id} className="flex items-center justify-between p-3 bg-secondary/30 rounded-lg">
                <div className="flex items-center gap-3"><File className="h-5 w-5 text-primary" /><div><p className="font-medium">{d.name}</p><p className="text-xs text-muted-foreground">{(d.size / 1024).toFixed(1)} KB • {d.uploadedAt}</p></div></div>
                <div className="flex gap-1"><Button variant="ghost" size="icon"><Download className="h-4 w-4" /></Button><Button variant="ghost" size="icon" onClick={() => handleDelete(d.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button></div>
              </div>
            ))}
          </div></CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default EmployeeDocuments;
