import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Search, Edit, Trash2, UserPlus } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

interface Caregiver {
  id: string;
  first_name: string;
  last_name: string;
  employee_id: string | null;
  email: string | null;
  phone: string | null;
  status: string;
  certifications: string[] | null;
}

export function EVVCaregiverManager() {
  const { user } = useAuth();
  const [caregivers, setCaregivers] = useState<Caregiver[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCaregiver, setEditingCaregiver] = useState<Caregiver | null>(null);
  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    employee_id: "",
    email: "",
    phone: "",
    hire_date: "",
    hourly_rate: "",
    notes: ""
  });

  useEffect(() => {
    if (user) fetchCaregivers();
  }, [user]);

  const fetchCaregivers = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("evv_caregivers")
      .select("*")
      .eq("user_id", user?.id)
      .order("last_name");
    
    if (data) setCaregivers(data);
    setLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const submitData = {
      ...formData,
      hourly_rate: formData.hourly_rate ? parseFloat(formData.hourly_rate) : null,
      hire_date: formData.hire_date || null
    };
    
    try {
      if (editingCaregiver) {
        const { error } = await supabase
          .from("evv_caregivers")
          .update(submitData)
          .eq("id", editingCaregiver.id);
        
        if (error) throw error;
        toast.success("Caregiver updated successfully");
      } else {
        const { error } = await supabase
          .from("evv_caregivers")
          .insert({ ...submitData, user_id: user?.id });
        
        if (error) throw error;
        toast.success("Caregiver added successfully");
      }
      
      setIsDialogOpen(false);
      resetForm();
      fetchCaregivers();
    } catch (error: any) {
      toast.error(error.message || "Failed to save caregiver");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this caregiver?")) return;
    
    const { error } = await supabase
      .from("evv_caregivers")
      .delete()
      .eq("id", id);
    
    if (error) {
      toast.error("Failed to delete caregiver");
    } else {
      toast.success("Caregiver deleted");
      fetchCaregivers();
    }
  };

  const resetForm = () => {
    setFormData({
      first_name: "",
      last_name: "",
      employee_id: "",
      email: "",
      phone: "",
      hire_date: "",
      hourly_rate: "",
      notes: ""
    });
    setEditingCaregiver(null);
  };

  const openEditDialog = (caregiver: Caregiver) => {
    setEditingCaregiver(caregiver);
    setFormData({
      first_name: caregiver.first_name,
      last_name: caregiver.last_name,
      employee_id: caregiver.employee_id || "",
      email: caregiver.email || "",
      phone: caregiver.phone || "",
      hire_date: "",
      hourly_rate: "",
      notes: ""
    });
    setIsDialogOpen(true);
  };

  const filteredCaregivers = caregivers.filter((cg) =>
    `${cg.first_name} ${cg.last_name}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
    cg.employee_id?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <CardTitle>Caregivers</CardTitle>
          <div className="flex gap-2 w-full md:w-auto">
            <div className="relative flex-1 md:w-64">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search caregivers..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9"
              />
            </div>
            <Dialog open={isDialogOpen} onOpenChange={(open) => {
              setIsDialogOpen(open);
              if (!open) resetForm();
            }}>
              <DialogTrigger asChild>
                <Button>
                  <UserPlus className="h-4 w-4 mr-2" />
                  Add Caregiver
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>{editingCaregiver ? "Edit Caregiver" : "Add New Caregiver"}</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>First Name *</Label>
                      <Input
                        required
                        value={formData.first_name}
                        onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Last Name *</Label>
                      <Input
                        required
                        value={formData.last_name}
                        onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Employee ID</Label>
                      <Input
                        value={formData.employee_id}
                        onChange={(e) => setFormData({ ...formData, employee_id: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Email</Label>
                      <Input
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Phone</Label>
                      <Input
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Hire Date</Label>
                      <Input
                        type="date"
                        value={formData.hire_date}
                        onChange={(e) => setFormData({ ...formData, hire_date: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Hourly Rate ($)</Label>
                      <Input
                        type="number"
                        step="0.01"
                        value={formData.hourly_rate}
                        onChange={(e) => setFormData({ ...formData, hourly_rate: e.target.value })}
                      />
                    </div>
                    <div className="col-span-2 space-y-2">
                      <Label>Notes</Label>
                      <Textarea
                        value={formData.notes}
                        onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button type="submit">
                      {editingCaregiver ? "Update" : "Add"} Caregiver
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="text-center py-8">Loading caregivers...</div>
        ) : filteredCaregivers.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            No caregivers found. Add your first caregiver to get started.
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Employee ID</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredCaregivers.map((cg) => (
                <TableRow key={cg.id}>
                  <TableCell className="font-medium">
                    {cg.first_name} {cg.last_name}
                  </TableCell>
                  <TableCell>{cg.employee_id || "-"}</TableCell>
                  <TableCell>{cg.email || "-"}</TableCell>
                  <TableCell>{cg.phone || "-"}</TableCell>
                  <TableCell>
                    <Badge variant={cg.status === "active" ? "default" : "secondary"}>
                      {cg.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button size="sm" variant="ghost" onClick={() => openEditDialog(cg)}>
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => handleDelete(cg.id)}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}
