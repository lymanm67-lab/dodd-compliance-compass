import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { 
  Crown, 
  Plus, 
  Search, 
  Calendar, 
  Mail, 
  Edit, 
  Trash2,
  RefreshCw,
  CheckCircle2,
  XCircle
} from "lucide-react";
import { format, parseISO, addMonths } from "date-fns";

interface ConsultingClient {
  id: string;
  user_id: string;
  granted_at: string;
  expires_at: string | null;
  contract_start: string | null;
  contract_end: string | null;
  notes: string | null;
  is_active: boolean;
  created_at: string;
  user_email?: string;
}

export function ConsultingClientAdmin() {
  const [clients, setClients] = useState<ConsultingClient[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [editingClient, setEditingClient] = useState<ConsultingClient | null>(null);
  
  const [formData, setFormData] = useState({
    userId: "",
    contractStart: "",
    contractEnd: "",
    expiresAt: "",
    notes: "",
    isActive: true,
  });

  useEffect(() => {
    fetchClients();
  }, []);

  const fetchClients = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("consulting_clients")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setClients(data || []);
    } catch (error) {
      console.error("Error fetching consulting clients:", error);
      toast.error("Failed to load consulting clients");
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      userId: "",
      contractStart: "",
      contractEnd: "",
      expiresAt: format(addMonths(new Date(), 6), "yyyy-MM-dd"),
      notes: "",
      isActive: true,
    });
    setEditingClient(null);
  };

  const handleAddClient = async () => {
    if (!formData.userId) {
      toast.error("Please enter a user ID");
      return;
    }

    // Validate UUID format
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(formData.userId)) {
      toast.error("Invalid user ID format. Please enter a valid UUID.");
      return;
    }

    try {
      const clientData = {
        user_id: formData.userId,
        contract_start: formData.contractStart || null,
        contract_end: formData.contractEnd || null,
        expires_at: formData.expiresAt || null,
        notes: formData.notes || null,
        is_active: formData.isActive,
      };

      if (editingClient) {
        const { error } = await supabase
          .from("consulting_clients")
          .update(clientData)
          .eq("id", editingClient.id);
        
        if (error) throw error;
        toast.success("Consulting client updated");
      } else {
        const { error } = await supabase
          .from("consulting_clients")
          .insert(clientData);
        
        if (error) {
          if (error.code === "23505") {
            toast.error("This user is already a consulting client");
          } else {
            throw error;
          }
          return;
        }
        toast.success("Consulting client added - Enterprise access granted");
      }

      setShowAddDialog(false);
      resetForm();
      fetchClients();
    } catch (error: any) {
      console.error("Error saving consulting client:", error);
      toast.error(error.message || "Failed to save consulting client");
    }
  };

  const handleToggleActive = async (client: ConsultingClient) => {
    try {
      const { error } = await supabase
        .from("consulting_clients")
        .update({ is_active: !client.is_active })
        .eq("id", client.id);

      if (error) throw error;
      
      toast.success(client.is_active ? "Access revoked" : "Access restored");
      fetchClients();
    } catch (error) {
      toast.error("Failed to update status");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Remove this consulting client? They will lose Enterprise access.")) return;

    try {
      const { error } = await supabase
        .from("consulting_clients")
        .delete()
        .eq("id", id);

      if (error) throw error;
      toast.success("Consulting client removed");
      fetchClients();
    } catch (error) {
      toast.error("Failed to delete");
    }
  };

  const handleEdit = (client: ConsultingClient) => {
    setEditingClient(client);
    setFormData({
      userId: client.user_id,
      contractStart: client.contract_start || "",
      contractEnd: client.contract_end || "",
      expiresAt: client.expires_at ? format(parseISO(client.expires_at), "yyyy-MM-dd") : "",
      notes: client.notes || "",
      isActive: client.is_active,
    });
    setShowAddDialog(true);
  };

  const filteredClients = clients.filter(client => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      client.user_email?.toLowerCase().includes(query) ||
      client.notes?.toLowerCase().includes(query)
    );
  });

  const isExpired = (expiresAt: string | null) => {
    if (!expiresAt) return false;
    return new Date(expiresAt) < new Date();
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Crown className="h-5 w-5 text-accent" />
              Consulting Clients
            </CardTitle>
            <CardDescription>
              Manage clients with free Enterprise access
            </CardDescription>
          </div>
          <Dialog open={showAddDialog} onOpenChange={(open) => { setShowAddDialog(open); if (!open) resetForm(); }}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Plus className="h-4 w-4" />
                Add Client
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{editingClient ? "Edit" : "Add"} Consulting Client</DialogTitle>
                <DialogDescription>
                  Grant free Enterprise access to consulting clients
                </DialogDescription>
              </DialogHeader>
              
              <div className="space-y-4 my-4">
                <div className="space-y-2">
                  <Label>User ID *</Label>
                  <Input
                    placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
                    value={formData.userId}
                    onChange={(e) => setFormData(prev => ({ ...prev, userId: e.target.value }))}
                    disabled={!!editingClient}
                  />
                  <p className="text-xs text-muted-foreground">
                    Enter the user's UUID from their account (found in user list)
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Contract Start</Label>
                    <Input
                      type="date"
                      value={formData.contractStart}
                      onChange={(e) => setFormData(prev => ({ ...prev, contractStart: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Contract End</Label>
                    <Input
                      type="date"
                      value={formData.contractEnd}
                      onChange={(e) => setFormData(prev => ({ ...prev, contractEnd: e.target.value }))}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Access Expires</Label>
                  <Input
                    type="date"
                    value={formData.expiresAt}
                    onChange={(e) => setFormData(prev => ({ ...prev, expiresAt: e.target.value }))}
                  />
                  <p className="text-xs text-muted-foreground">
                    Default: 6 months. Leave empty for no expiration.
                  </p>
                </div>

                <div className="space-y-2">
                  <Label>Notes</Label>
                  <Input
                    placeholder="Contract details, agency name, etc."
                    value={formData.notes}
                    onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <Label>Active</Label>
                  <Switch
                    checked={formData.isActive}
                    onCheckedChange={(checked) => setFormData(prev => ({ ...prev, isActive: checked }))}
                  />
                </div>
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => { setShowAddDialog(false); resetForm(); }}>
                  Cancel
                </Button>
                <Button onClick={handleAddClient}>
                  {editingClient ? "Update" : "Grant Access"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="flex gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by email or notes..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Button variant="outline" onClick={fetchClients} disabled={loading}>
              <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            </Button>
          </div>

          {loading ? (
            <div className="text-center py-8">
              <RefreshCw className="h-6 w-6 animate-spin mx-auto text-muted-foreground" />
            </div>
          ) : filteredClients.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Crown className="h-12 w-12 mx-auto mb-3 opacity-50" />
              <p>No consulting clients yet</p>
              <p className="text-sm">Add clients to grant them free Enterprise access</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Contract Period</TableHead>
                  <TableHead>Expires</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredClients.map((client) => (
                  <TableRow key={client.id}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Mail className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium">{client.user_id.slice(0, 8)}...</span>
                      </div>
                      {client.notes && (
                        <p className="text-xs text-muted-foreground mt-1">{client.notes}</p>
                      )}
                    </TableCell>
                    <TableCell>
                      {client.contract_start && client.contract_end ? (
                        <div className="flex items-center gap-1 text-sm">
                          <Calendar className="h-3 w-3" />
                          {format(parseISO(client.contract_start), "MMM d")} - {format(parseISO(client.contract_end), "MMM d, yyyy")}
                        </div>
                      ) : (
                        <span className="text-muted-foreground text-sm">Not set</span>
                      )}
                    </TableCell>
                    <TableCell>
                      {client.expires_at ? (
                        <Badge variant={isExpired(client.expires_at) ? "destructive" : "secondary"}>
                          {format(parseISO(client.expires_at), "MMM d, yyyy")}
                        </Badge>
                      ) : (
                        <Badge variant="outline">Never</Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      {client.is_active && !isExpired(client.expires_at) ? (
                        <Badge className="bg-[hsl(var(--traffic-green))] text-white gap-1">
                          <CheckCircle2 className="h-3 w-3" />
                          Active
                        </Badge>
                      ) : (
                        <Badge variant="secondary" className="gap-1">
                          <XCircle className="h-3 w-3" />
                          {isExpired(client.expires_at) ? "Expired" : "Inactive"}
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleToggleActive(client)}
                        >
                          {client.is_active ? (
                            <XCircle className="h-4 w-4 text-destructive" />
                          ) : (
                            <CheckCircle2 className="h-4 w-4 text-[hsl(var(--traffic-green))]" />
                          )}
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleEdit(client)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-destructive"
                          onClick={() => handleDelete(client.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
