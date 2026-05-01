import { useState } from "react";
import { InlineLoadingState } from "@/components/AuthLoadingState";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Building2, MapPin, Users, Phone, ArrowLeft, Edit, Trash2, ChevronRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { DemoDataBadge } from "@/components/DemoDataBadge";

interface AgencyLocation {
  id: string;
  user_id: string;
  parent_location_id: string | null;
  name: string;
  location_type: string;
  address_line1: string | null;
  city: string | null;
  state: string | null;
  zip_code: string | null;
  phone: string | null;
  manager_name: string | null;
  is_headquarters: boolean;
  is_active: boolean;
  capacity: number | null;
  notes: string | null;
  created_at: string;
}

const LOCATION_TYPES = [
  { value: "headquarters", label: "Headquarters" },
  { value: "branch", label: "Branch Office" },
  { value: "group_home", label: "Group Home" },
  { value: "day_program", label: "Day Program" },
  { value: "remote", label: "Remote/Virtual" },
];

export default function MultiLocationPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: "", location_type: "branch", address_line1: "", city: "", state: "OH",
    zip_code: "", phone: "", manager_name: "", is_headquarters: false, capacity: "",
    notes: "", parent_location_id: "",
  });

  const { data: locations = [], isLoading } = useQuery({
    queryKey: ["agency-locations"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("agency_locations")
        .select("*")
        .order("is_headquarters", { ascending: false })
        .order("name");
      if (error) throw error;
      return data as AgencyLocation[];
    },
    enabled: !!user,
  });

  const saveMutation = useMutation({
    mutationFn: async (data: Record<string, unknown>) => {
      if (editingId) {
        const { error } = await supabase.from("agency_locations").update(data).eq("id", editingId);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("agency_locations").insert([{ ...data, user_id: user!.id } as any]);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["agency-locations"] });
      toast.success(editingId ? "Location updated" : "Location added");
      resetForm();
    },
    onError: () => toast.error("Failed to save location"),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("agency_locations").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["agency-locations"] });
      toast.success("Location removed");
    },
  });

  const resetForm = () => {
    setForm({ name: "", location_type: "branch", address_line1: "", city: "", state: "OH", zip_code: "", phone: "", manager_name: "", is_headquarters: false, capacity: "", notes: "", parent_location_id: "" });
    setEditingId(null);
    setIsDialogOpen(false);
  };

  const handleEdit = (loc: AgencyLocation) => {
    setForm({
      name: loc.name, location_type: loc.location_type, address_line1: loc.address_line1 || "",
      city: loc.city || "", state: loc.state || "OH", zip_code: loc.zip_code || "",
      phone: loc.phone || "", manager_name: loc.manager_name || "",
      is_headquarters: loc.is_headquarters, capacity: loc.capacity?.toString() || "",
      notes: loc.notes || "", parent_location_id: loc.parent_location_id || "",
    });
    setEditingId(loc.id);
    setIsDialogOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    saveMutation.mutate({
      name: form.name, location_type: form.location_type, address_line1: form.address_line1 || null,
      city: form.city || null, state: form.state, zip_code: form.zip_code || null,
      phone: form.phone || null, manager_name: form.manager_name || null,
      is_headquarters: form.is_headquarters, capacity: form.capacity ? parseInt(form.capacity) : null,
      notes: form.notes || null, parent_location_id: form.parent_location_id || null,
    });
  };

  const hq = locations.filter(l => l.is_headquarters);
  const branches = locations.filter(l => !l.is_headquarters);
  const totalCapacity = locations.reduce((sum, l) => sum + (l.capacity || 0), 0);

  return (
    <div className="container mx-auto py-6 space-y-6">
      <DemoDataBadge className="mb-4" />
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex-1">
          <h1 className="text-3xl font-bold tracking-tight">Multi-Location Management</h1>
          <p className="text-muted-foreground">Manage headquarters, branches, and service locations</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={(open) => { if (!open) resetForm(); else setIsDialogOpen(true); }}>
          <DialogTrigger asChild>
            <Button><Plus className="h-4 w-4 mr-2" />Add Location</Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader><DialogTitle>{editingId ? "Edit" : "Add"} Location</DialogTitle></DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2 space-y-2">
                  <Label>Location Name *</Label>
                  <Input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. Community Home A" />
                </div>
                <div className="space-y-2">
                  <Label>Type *</Label>
                  <Select value={form.location_type} onValueChange={v => setForm({ ...form, location_type: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {LOCATION_TYPES.map(t => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Parent Location</Label>
                  <Select value={form.parent_location_id} onValueChange={v => setForm({ ...form, parent_location_id: v })}>
                    <SelectTrigger><SelectValue placeholder="None (top-level)" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">None (top-level)</SelectItem>
                      {locations.filter(l => l.id !== editingId).map(l => (
                        <SelectItem key={l.id} value={l.id}>{l.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="col-span-2 space-y-2">
                  <Label>Address</Label>
                  <Input value={form.address_line1} onChange={e => setForm({ ...form, address_line1: e.target.value })} placeholder="Street address" />
                </div>
                <div className="space-y-2">
                  <Label>City</Label>
                  <Input value={form.city} onChange={e => setForm({ ...form, city: e.target.value })} />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-2">
                    <Label>State</Label>
                    <Input value={form.state} onChange={e => setForm({ ...form, state: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <Label>ZIP</Label>
                    <Input value={form.zip_code} onChange={e => setForm({ ...form, zip_code: e.target.value })} />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Phone</Label>
                  <Input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Manager</Label>
                  <Input value={form.manager_name} onChange={e => setForm({ ...form, manager_name: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Capacity</Label>
                  <Input type="number" value={form.capacity} onChange={e => setForm({ ...form, capacity: e.target.value })} placeholder="# of clients" />
                </div>
                <div className="flex items-center gap-2 pt-6">
                  <Switch checked={form.is_headquarters} onCheckedChange={v => setForm({ ...form, is_headquarters: v })} />
                  <Label>Headquarters</Label>
                </div>
                <div className="col-span-2 space-y-2">
                  <Label>Notes</Label>
                  <Textarea value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} rows={2} />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={resetForm}>Cancel</Button>
                <Button type="submit" disabled={saveMutation.isPending}>
                  {saveMutation.isPending ? "Saving..." : editingId ? "Update" : "Add Location"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card><CardContent className="pt-6 flex items-center gap-3">
          <Building2 className="h-8 w-8 text-primary" />
          <div><p className="text-2xl font-bold">{locations.length}</p><p className="text-xs text-muted-foreground">Total Locations</p></div>
        </CardContent></Card>
        <Card><CardContent className="pt-6 flex items-center gap-3">
          <MapPin className="h-8 w-8 text-primary" />
          <div><p className="text-2xl font-bold">{hq.length}</p><p className="text-xs text-muted-foreground">Headquarters</p></div>
        </CardContent></Card>
        <Card><CardContent className="pt-6 flex items-center gap-3">
          <ChevronRight className="h-8 w-8 text-primary" />
          <div><p className="text-2xl font-bold">{branches.length}</p><p className="text-xs text-muted-foreground">Branches</p></div>
        </CardContent></Card>
        <Card><CardContent className="pt-6 flex items-center gap-3">
          <Users className="h-8 w-8 text-primary" />
          <div><p className="text-2xl font-bold">{totalCapacity}</p><p className="text-xs text-muted-foreground">Total Capacity</p></div>
        </CardContent></Card>
      </div>

      {/* Locations Table */}
      <Card>
        <CardHeader>
          <CardTitle>All Locations</CardTitle>
          <CardDescription>Manage your agency locations and their hierarchy</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <InlineLoadingState message="Loading locations..." />
          ) : locations.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Building2 className="h-12 w-12 mx-auto mb-3 opacity-50" />
              <p className="text-lg font-medium">No locations yet</p>
              <p className="text-sm">Add your headquarters and branch locations to get started.</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Address</TableHead>
                  <TableHead>Manager</TableHead>
                  <TableHead>Capacity</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="w-[100px]">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {locations.map(loc => (
                  <TableRow key={loc.id}>
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2">
                        {loc.is_headquarters && <Badge variant="default" className="text-xs">HQ</Badge>}
                        {loc.name}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">
                        {LOCATION_TYPES.find(t => t.value === loc.location_type)?.label || loc.location_type}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-foreground">
                      {[loc.address_line1, loc.city, loc.state, loc.zip_code].filter(Boolean).join(", ") || "—"}
                    </TableCell>
                    <TableCell>{loc.manager_name || "—"}</TableCell>
                    <TableCell>{loc.capacity || "—"}</TableCell>
                    <TableCell>
                      <Badge variant={loc.is_active ? "default" : "secondary"}>
                        {loc.is_active ? "Active" : "Inactive"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button variant="ghost" size="icon" onClick={() => handleEdit(loc)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => deleteMutation.mutate(loc.id)}>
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
    </div>
  );
}
