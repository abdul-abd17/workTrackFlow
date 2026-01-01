import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";

const ClientSettings = () => (
  <DashboardLayout role="client" userName="TechStart Inc">
    <div className="space-y-6">
      <div><h1 className="text-2xl sm:text-3xl font-bold">Settings</h1><p className="text-muted-foreground">Manage your account</p></div>
      <Card><CardHeader><CardTitle>Company Profile</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2"><Label>Company Name</Label><Input defaultValue="TechStart Inc" /></div>
            <div className="space-y-2"><Label>Contact Email</Label><Input defaultValue="john@techstart.com" /></div>
            <div className="space-y-2"><Label>Phone</Label><Input defaultValue="+1 555-1001" /></div>
          </div>
          <Button onClick={() => toast.success("Settings saved")}>Save Changes</Button>
        </CardContent>
      </Card>
      <Card><CardHeader><CardTitle>Notifications</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="flex justify-between"><div><p className="font-medium">Project Updates</p><p className="text-sm text-muted-foreground">Get notified on project progress</p></div><Switch defaultChecked /></div>
          <div className="flex justify-between"><div><p className="font-medium">New Messages</p><p className="text-sm text-muted-foreground">Notify on new messages</p></div><Switch defaultChecked /></div>
        </CardContent>
      </Card>
    </div>
  </DashboardLayout>
);

export default ClientSettings;
