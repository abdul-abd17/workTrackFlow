import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";

const EmployeeSettings = () => (
  <DashboardLayout role="employee" userName="Sarah Chen">
    <div className="space-y-6">
      <div><h1 className="text-2xl sm:text-3xl font-bold">Settings</h1><p className="text-muted-foreground">Manage your preferences</p></div>
      <Card><CardHeader><CardTitle>Profile</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2"><Label>Name</Label><Input defaultValue="Sarah Chen" /></div>
            <div className="space-y-2"><Label>Email</Label><Input defaultValue="sarah@taskwise.com" /></div>
          </div>
          <Button onClick={() => toast.success("Profile saved")}>Save</Button>
        </CardContent>
      </Card>
      <Card><CardHeader><CardTitle>Notifications</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="flex justify-between"><div><p className="font-medium">Task Updates</p><p className="text-sm text-muted-foreground">Get notified on task changes</p></div><Switch defaultChecked /></div>
          <div className="flex justify-between"><div><p className="font-medium">Messages</p><p className="text-sm text-muted-foreground">Notify on new messages</p></div><Switch defaultChecked /></div>
        </CardContent>
      </Card>
    </div>
  </DashboardLayout>
);

export default EmployeeSettings;
