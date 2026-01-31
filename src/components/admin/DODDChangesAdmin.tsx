import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Calendar, Edit, Plus, Trash2, AlertTriangle, X } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface DODDChange {
  id: string;
  title: string;
  description: string;
  change_type: string;
  impact_level: string;
  effective_date: string | null;
  announcement_date: string | null;
  affected_areas: string[];
  oac_reference: string | null;
  orc_reference: string | null;
  source_url: string | null;
  action_items: string[] | null;
  full_details: string | null;
  status: string;
  is_featured: boolean;
  created_at: string;
}

type FormData = Omit<DODDChange, "id" | "created_at">;

const initialFormData: FormData = {
  title: "",
  description: "",
  change_type: "new_rule",
  impact_level: "medium",
  effective_date: null,
  announcement_date: new Date().toISOString().split("T")[0],
  affected_areas: [],
  oac_reference: null,
  orc_reference: null,
  source_url: null,
  action_items: [],
  full_details: null,
  status: "upcoming",
  is_featured: false,
};

export function DODDChangesAdmin() {
  const queryClient = useQueryClient();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingChange, setEditingChange] = useState<DODDChange | null>(null);
  const [formData, setFormData] = useState<FormData>(initialFormData);
  const [newAffectedArea, setNewAffectedArea] = useState("");
  const [newActionItem, setNewActionItem] = useState("");

  const { data: changes = [], isLoading } = useQuery({
    queryKey: ["admin-dodd-changes"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("dodd_changes")
        .select("*")
        .order("created_at", { ascending: false });
      
      if (error) throw error;
      return data as DODDChange[];
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: FormData) => {
      const { data: insertedData, error } = await supabase
        .from("dodd_changes")
        .insert([data])
        .select("id")
        .single();
      
      if (error) throw error;
      return insertedData;
    },
    onSuccess: async (data) => {
      queryClient.invalidateQueries({ queryKey: ["admin-dodd-changes"] });
      queryClient.invalidateQueries({ queryKey: ["dodd-changes"] });
      toast.success("DODD change created successfully");
      
      // Trigger notifications in background
      if (data?.id) {
        try {
          await supabase.functions.invoke("dodd-change-notifications", {
            body: { change_id: data.id },
          });
          console.log("Notification function triggered for change:", data.id);
        } catch (notifyError) {
          console.error("Failed to trigger notifications:", notifyError);
        }
      }
      
      setIsDialogOpen(false);
      resetForm();
    },
    onError: (error) => {
      toast.error("Failed to create DODD change");
      console.error(error);
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: FormData }) => {
      const { error } = await supabase
        .from("dodd_changes")
        .update(data)
        .eq("id", id);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-dodd-changes"] });
      queryClient.invalidateQueries({ queryKey: ["dodd-changes"] });
      toast.success("DODD change updated successfully");
      setIsDialogOpen(false);
      resetForm();
    },
    onError: (error) => {
      toast.error("Failed to update DODD change");
      console.error(error);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("dodd_changes")
        .delete()
        .eq("id", id);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-dodd-changes"] });
      queryClient.invalidateQueries({ queryKey: ["dodd-changes"] });
      toast.success("DODD change deleted successfully");
    },
    onError: (error) => {
      toast.error("Failed to delete DODD change");
      console.error(error);
    },
  });

  const resetForm = () => {
    setFormData(initialFormData);
    setEditingChange(null);
    setNewAffectedArea("");
    setNewActionItem("");
  };

  const handleEdit = (change: DODDChange) => {
    setEditingChange(change);
    setFormData({
      title: change.title,
      description: change.description,
      change_type: change.change_type,
      impact_level: change.impact_level,
      effective_date: change.effective_date,
      announcement_date: change.announcement_date,
      affected_areas: change.affected_areas || [],
      oac_reference: change.oac_reference,
      orc_reference: change.orc_reference,
      source_url: change.source_url,
      action_items: change.action_items || [],
      full_details: change.full_details,
      status: change.status,
      is_featured: change.is_featured,
    });
    setIsDialogOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (editingChange) {
      updateMutation.mutate({ id: editingChange.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const addAffectedArea = () => {
    if (newAffectedArea.trim()) {
      setFormData(prev => ({
        ...prev,
        affected_areas: [...prev.affected_areas, newAffectedArea.trim()],
      }));
      setNewAffectedArea("");
    }
  };

  const removeAffectedArea = (index: number) => {
    setFormData(prev => ({
      ...prev,
      affected_areas: prev.affected_areas.filter((_, i) => i !== index),
    }));
  };

  const addActionItem = () => {
    if (newActionItem.trim()) {
      setFormData(prev => ({
        ...prev,
        action_items: [...(prev.action_items || []), newActionItem.trim()],
      }));
      setNewActionItem("");
    }
  };

  const removeActionItem = (index: number) => {
    setFormData(prev => ({
      ...prev,
      action_items: (prev.action_items || []).filter((_, i) => i !== index),
    }));
  };

  const impactColors: Record<string, string> = {
    low: "bg-emerald-500/10 text-emerald-700",
    medium: "bg-amber-500/10 text-amber-700",
    high: "bg-orange-500/10 text-orange-700",
    critical: "bg-destructive/10 text-destructive",
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">DODD Changes Management</h2>
          <p className="text-muted-foreground">Add and manage regulatory updates</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={(open) => {
          setIsDialogOpen(open);
          if (!open) resetForm();
        }}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Add Change
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingChange ? "Edit" : "Add"} DODD Change</DialogTitle>
              <DialogDescription>
                {editingChange ? "Update the details of this regulatory change" : "Add a new regulatory change or update"}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2 space-y-2">
                  <Label htmlFor="title">Title *</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                    required
                  />
                </div>

                <div className="col-span-2 space-y-2">
                  <Label htmlFor="description">Description *</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label>Change Type *</Label>
                  <Select
                    value={formData.change_type}
                    onValueChange={(value) => setFormData(prev => ({ ...prev, change_type: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="new_rule">New Rule</SelectItem>
                      <SelectItem value="amendment">Amendment</SelectItem>
                      <SelectItem value="retiring">Retiring</SelectItem>
                      <SelectItem value="guidance">Guidance</SelectItem>
                      <SelectItem value="deadline">Deadline</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Impact Level *</Label>
                  <Select
                    value={formData.impact_level}
                    onValueChange={(value) => setFormData(prev => ({ ...prev, impact_level: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                      <SelectItem value="critical">Critical</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Status *</Label>
                  <Select
                    value={formData.status}
                    onValueChange={(value) => setFormData(prev => ({ ...prev, status: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="upcoming">Upcoming</SelectItem>
                      <SelectItem value="effective">Effective</SelectItem>
                      <SelectItem value="retired">Retired</SelectItem>
                      <SelectItem value="cancelled">Cancelled</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="effective_date">Effective Date</Label>
                  <Input
                    id="effective_date"
                    type="date"
                    value={formData.effective_date || ""}
                    onChange={(e) => setFormData(prev => ({ 
                      ...prev, 
                      effective_date: e.target.value || null 
                    }))}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="announcement_date">Announcement Date</Label>
                  <Input
                    id="announcement_date"
                    type="date"
                    value={formData.announcement_date || ""}
                    onChange={(e) => setFormData(prev => ({ 
                      ...prev, 
                      announcement_date: e.target.value || null 
                    }))}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="oac_reference">OAC Reference</Label>
                  <Input
                    id="oac_reference"
                    value={formData.oac_reference || ""}
                    onChange={(e) => setFormData(prev => ({ 
                      ...prev, 
                      oac_reference: e.target.value || null 
                    }))}
                    placeholder="e.g., 5123:2-9-01"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="orc_reference">ORC Reference</Label>
                  <Input
                    id="orc_reference"
                    value={formData.orc_reference || ""}
                    onChange={(e) => setFormData(prev => ({ 
                      ...prev, 
                      orc_reference: e.target.value || null 
                    }))}
                    placeholder="e.g., 5126.01"
                  />
                </div>

                <div className="col-span-2 space-y-2">
                  <Label htmlFor="source_url">Source URL</Label>
                  <Input
                    id="source_url"
                    type="url"
                    value={formData.source_url || ""}
                    onChange={(e) => setFormData(prev => ({ 
                      ...prev, 
                      source_url: e.target.value || null 
                    }))}
                    placeholder="https://..."
                  />
                </div>

                <div className="col-span-2 space-y-2">
                  <Label>Affected Areas</Label>
                  <div className="flex gap-2">
                    <Input
                      value={newAffectedArea}
                      onChange={(e) => setNewAffectedArea(e.target.value)}
                      placeholder="Add affected area..."
                      onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addAffectedArea())}
                    />
                    <Button type="button" variant="outline" onClick={addAffectedArea}>
                      Add
                    </Button>
                  </div>
                  <div className="flex gap-2 flex-wrap mt-2">
                    {formData.affected_areas.map((area, i) => (
                      <Badge key={i} variant="secondary" className="gap-1">
                        {area}
                        <button type="button" onClick={() => removeAffectedArea(i)}>
                          <X className="h-3 w-3" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="col-span-2 space-y-2">
                  <Label htmlFor="full_details">Full Details (Premium)</Label>
                  <Textarea
                    id="full_details"
                    value={formData.full_details || ""}
                    onChange={(e) => setFormData(prev => ({ 
                      ...prev, 
                      full_details: e.target.value || null 
                    }))}
                    placeholder="Detailed information for premium users..."
                    className="min-h-[100px]"
                  />
                </div>

                <div className="col-span-2 space-y-2">
                  <Label>Action Items (Premium)</Label>
                  <div className="flex gap-2">
                    <Input
                      value={newActionItem}
                      onChange={(e) => setNewActionItem(e.target.value)}
                      placeholder="Add action item..."
                      onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addActionItem())}
                    />
                    <Button type="button" variant="outline" onClick={addActionItem}>
                      Add
                    </Button>
                  </div>
                  <ul className="space-y-2 mt-2">
                    {(formData.action_items || []).map((item, i) => (
                      <li key={i} className="flex items-center gap-2 text-sm bg-muted/50 p-2 rounded">
                        <span className="flex-1">{item}</span>
                        <button type="button" onClick={() => removeActionItem(i)}>
                          <X className="h-4 w-4 text-muted-foreground hover:text-foreground" />
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="col-span-2 flex items-center space-x-2">
                  <Switch
                    id="is_featured"
                    checked={formData.is_featured}
                    onCheckedChange={(checked) => setFormData(prev => ({ 
                      ...prev, 
                      is_featured: checked 
                    }))}
                  />
                  <Label htmlFor="is_featured">Featured (shows in alert section)</Label>
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>
                  {editingChange ? "Update" : "Create"} Change
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Changes List */}
      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 bg-muted animate-pulse rounded-lg" />
          ))}
        </div>
      ) : changes.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <AlertTriangle className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">No DODD changes yet. Add your first one!</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {changes.map((change) => (
            <Card key={change.id}>
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge className={impactColors[change.impact_level]}>
                        {change.impact_level}
                      </Badge>
                      <Badge variant="outline">{change.change_type}</Badge>
                      <Badge variant="secondary">{change.status}</Badge>
                      {change.is_featured && (
                        <Badge className="bg-primary/10 text-primary">Featured</Badge>
                      )}
                    </div>
                    <CardTitle className="text-lg">{change.title}</CardTitle>
                    <CardDescription className="line-clamp-2">{change.description}</CardDescription>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button variant="ghost" size="icon" onClick={() => handleEdit(change)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Edit</p>
                      </TooltipContent>
                    </Tooltip>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>Delete</p>
                          </TooltipContent>
                        </Tooltip>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete DODD Change?</AlertDialogTitle>
                          <AlertDialogDescription>
                            This will permanently delete "{change.title}". This action cannot be undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => deleteMutation.mutate(change.id)}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                          >
                            Delete
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  {change.effective_date && (
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      Effective: {format(new Date(change.effective_date), "MMM d, yyyy")}
                    </span>
                  )}
                  {change.affected_areas && change.affected_areas.length > 0 && (
                    <span>{change.affected_areas.length} affected areas</span>
                  )}
                  {change.action_items && change.action_items.length > 0 && (
                    <span>{change.action_items.length} action items</span>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}