import { useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileUpload } from "@/components/ui/file-upload";
import { File, Download, Upload } from "lucide-react";
import { toast } from "sonner";

const ClientDocuments = () => {
  const [docs, setDocs] = useState([
    { id: "1", name: "Q3_Financial_Statements.pdf", size: 524000, uploadedAt: "2024-12-15" },
    { id: "2", name: "Business_License.pdf", size: 156000, uploadedAt: "2024-12-10" },
  ]);

  const handleUpload = (files: FileList | null) => {
    if (!files) return;
    const newDocs = Array.from(files).map((f, i) => ({ id: String(Date.now() + i), name: f.name, size: f.size, uploadedAt: new Date().toISOString().split("T")[0] }));
    setDocs([...docs, ...newDocs]);
    toast.success("Documents uploaded successfully");
  };

  return (
    <DashboardLayout role="client" userName="TechStart Inc">
      <div className="space-y-6">
        <div><h1 className="text-2xl sm:text-3xl font-bold">Documents</h1><p className="text-muted-foreground">Upload and manage your documents</p></div>
        <Card><CardHeader><CardTitle className="flex items-center gap-2"><Upload className="h-5 w-5" />Upload Documents</CardTitle></CardHeader><CardContent><FileUpload onFilesSelected={handleUpload} /></CardContent></Card>
        <Card><CardHeader><CardTitle>Uploaded Documents</CardTitle></CardHeader>
          <CardContent><div className="space-y-2">
            {docs.map((d) => (
              <div key={d.id} className="flex items-center justify-between p-3 bg-secondary/30 rounded-lg">
                <div className="flex items-center gap-3"><File className="h-5 w-5 text-primary" /><div><p className="font-medium">{d.name}</p><p className="text-xs text-muted-foreground">{(d.size / 1024).toFixed(1)} KB • {d.uploadedAt}</p></div></div>
                <Button variant="ghost" size="icon"><Download className="h-4 w-4" /></Button>
              </div>
            ))}
          </div></CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default ClientDocuments;
