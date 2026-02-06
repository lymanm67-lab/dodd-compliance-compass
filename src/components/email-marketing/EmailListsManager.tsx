import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Plus, ListFilter, Users, Trash2 } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface EmailList {
  id: string;
  name: string;
  description: string | null;
  type: string;
  contact_count: number;
  created_at: string;
}

export function EmailListsManager() {
  const [lists, setLists] = useState<EmailList[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const { toast } = useToast();

  const fetchLists = async () => {
    const { data } = await supabase
      .from("email_lists")
      .select("*")
      .order("created_at", { ascending: false });
    setLists((data as unknown as EmailList[]) || []);
  };

  useEffect(() => { fetchLists(); }, []);

  const handleCreate = async () => {
    if (!newName) return;
    const { data: user } = await supabase.auth.getUser();
    if (!user.user) return;

    const { error } = await supabase.from("email_lists").insert({
      name: newName,
      description: newDesc || null,
      user_id: user.user.id,
    } as never);

    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
      return;
    }
    setShowCreate(false);
    setNewName("");
    setNewDesc("");
    fetchLists();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this list?")) return;
    await supabase.from("email_lists").delete().eq("id", id);
    fetchLists();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold">Lists & Segments</h2>
          <p className="text-sm text-muted-foreground">Organize contacts into targeted groups</p>
        </div>
        <Dialog open={showCreate} onOpenChange={setShowCreate}>
          <DialogTrigger asChild>
            <Button size="sm">
              <Plus className="h-4 w-4 mr-1" /> New List
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create List</DialogTitle>
            </DialogHeader>
            <div className="space-y-3 pt-2">
              <div>
                <Label>List Name</Label>
                <Input value={newName} onChange={e => setNewName(e.target.value)} placeholder="e.g., Active Clients" />
              </div>
              <div>
                <Label>Description</Label>
                <Textarea value={newDesc} onChange={e => setNewDesc(e.target.value)} placeholder="Optional description..." rows={2} />
              </div>
              <Button className="w-full" onClick={handleCreate}>Create List</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {lists.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <ListFilter className="h-12 w-12 mx-auto mb-4 opacity-30" />
          <p className="text-lg font-medium">No lists yet</p>
          <p className="text-sm">Create lists to segment your contacts</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {lists.map(list => (
            <Card key={list.id} className="hover:border-primary/30 transition-colors">
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold text-sm">{list.name}</h3>
                    {list.description && <p className="text-xs text-muted-foreground mt-0.5">{list.description}</p>}
                    <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Users className="h-3 w-3" /> {list.contact_count} contacts
                      </span>
                      <span>{formatDistanceToNow(new Date(list.created_at), { addSuffix: true })}</span>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <Badge variant="outline" className="text-[10px]">{list.type}</Badge>
                    <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => handleDelete(list.id)}>
                      <Trash2 className="h-3 w-3 text-destructive" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
