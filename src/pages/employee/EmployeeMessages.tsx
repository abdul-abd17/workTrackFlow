import { useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAppStore } from "@/lib/store";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Send, Plus } from "lucide-react";
import { toast } from "sonner";

const EmployeeMessages = () => {
  const { messages, addMessage, markMessageRead } = useAppStore();
  const [isCompose, setIsCompose] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [newMsg, setNewMsg] = useState({ to: "", subject: "", content: "" });

  const myMessages = messages.filter((m) => m.receiverId === "1" || m.senderId === "1");
  const msg = messages.find((m) => m.id === selected);

  const handleSend = () => {
    if (!newMsg.subject || !newMsg.content) { toast.error("Fill all fields"); return; }
    addMessage({ senderId: "1", senderName: "Sarah Chen", senderRole: "employee", receiverId: "admin", receiverName: "Admin", subject: newMsg.subject, content: newMsg.content, read: false, createdAt: new Date().toISOString(), attachments: [] });
    toast.success("Message sent"); setIsCompose(false); setNewMsg({ to: "", subject: "", content: "" });
  };

  const openMessage = (id: string) => { setSelected(id); markMessageRead(id); };

  return (
    <DashboardLayout role="employee" userName="Sarah Chen">
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div><h1 className="text-2xl sm:text-3xl font-bold">Messages</h1><p className="text-muted-foreground">Your conversations</p></div>
          <Button variant="hero" onClick={() => setIsCompose(true)}><Plus className="h-4 w-4 mr-2" />Compose</Button>
        </div>
        <div className="space-y-2">
          {myMessages.map((m) => (
            <Card key={m.id} className={`cursor-pointer hover:shadow-md transition ${!m.read ? "border-primary" : ""}`} onClick={() => openMessage(m.id)}>
              <CardContent className="p-4 flex justify-between items-center">
                <div><p className="font-medium">{m.senderId === "1" ? `To: ${m.receiverName}` : `From: ${m.senderName}`}</p><p className="text-sm text-muted-foreground">{m.subject}</p></div>
                <div className="flex items-center gap-2">{!m.read && <Badge variant="info">New</Badge>}<span className="text-xs text-muted-foreground">{new Date(m.createdAt).toLocaleDateString()}</span></div>
              </CardContent>
            </Card>
          ))}
        </div>
        <Dialog open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
          <DialogContent><DialogHeader><DialogTitle>{msg?.subject}</DialogTitle></DialogHeader>
            {msg && <div className="space-y-4"><p className="text-sm text-muted-foreground">From: {msg.senderName} • {new Date(msg.createdAt).toLocaleString()}</p><p>{msg.content}</p></div>}
          </DialogContent>
        </Dialog>
        <Dialog open={isCompose} onOpenChange={setIsCompose}>
          <DialogContent><DialogHeader><DialogTitle>New Message</DialogTitle></DialogHeader>
            <div className="space-y-4"><Input placeholder="Subject" value={newMsg.subject} onChange={(e) => setNewMsg({ ...newMsg, subject: e.target.value })} /><Textarea placeholder="Message..." value={newMsg.content} onChange={(e) => setNewMsg({ ...newMsg, content: e.target.value })} rows={4} /></div>
            <DialogFooter><Button onClick={handleSend}><Send className="h-4 w-4 mr-2" />Send</Button></DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
};

export default EmployeeMessages;
