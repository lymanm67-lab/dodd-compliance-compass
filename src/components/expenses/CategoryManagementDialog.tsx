import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, GripVertical, DollarSign, Loader2 } from "lucide-react";

interface ExpenseCategory {
  id: string;
  name: string;
  description: string | null;
  provider_type: string | null;
  tax_deductible: boolean;
  tts_guidance: string | null;
  audit_notes: string | null;
  sort_order: number;
  is_active?: boolean;
}

interface CategoryManagementDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  providerType: string;
  onCategoriesUpdated: () => void;
}

const providerTypes = [
  { value: "general", label: "General" },
  { value: "group_home", label: "Group Home" },
  { value: "nemt", label: "NEMT" },
  { value: "home_health", label: "Home Health" },
  { value: "day_program", label: "Day Program" },
];

export function CategoryManagementDialog({
  open,
  onOpenChange,
  providerType,
  onCategoriesUpdated,
}: CategoryManagementDialogProps) {
  const [categories, setCategories] = useState<ExpenseCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingCategory, setEditingCategory] = useState<ExpenseCategory | null>(null);
  const [isAddMode, setIsAddMode] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    provider_type: providerType,
    tax_deductible: false,
    tts_guidance: "",
    audit_notes: "",
  });

  useEffect(() => {
    if (open) {
      fetchCategories();
    }
  }, [open, providerType]);

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("expense_categories")
        .select("*")
        .or(`provider_type.eq.general,provider_type.eq.${providerType}`)
        .order("sort_order");

      if (error) throw error;
      setCategories(data || []);
    } catch (error) {
      console.error("Error fetching categories:", error);
      toast.error("Failed to load categories");
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
      provider_type: providerType,
      tax_deductible: false,
      tts_guidance: "",
      audit_notes: "",
    });
    setEditingCategory(null);
    setIsAddMode(false);
  };

  const handleEdit = (category: ExpenseCategory) => {
    setEditingCategory(category);
    setIsAddMode(false);
    setFormData({
      name: category.name,
      description: category.description || "",
      provider_type: category.provider_type || "general",
      tax_deductible: category.tax_deductible,
      tts_guidance: category.tts_guidance || "",
      audit_notes: category.audit_notes || "",
    });
  };

  const handleAdd = () => {
    resetForm();
    setIsAddMode(true);
  };

  const handleSave = async () => {
    if (!formData.name.trim()) {
      toast.error("Category name is required");
      return;
    }

    setSaving(true);
    try {
      if (editingCategory) {
        const { error } = await supabase
          .from("expense_categories")
          .update({
            name: formData.name,
            description: formData.description || null,
            provider_type: formData.provider_type,
            tax_deductible: formData.tax_deductible,
            tts_guidance: formData.tts_guidance || null,
            audit_notes: formData.audit_notes || null,
          })
          .eq("id", editingCategory.id);

        if (error) throw error;
        toast.success("Category updated");
      } else {
        const maxSortOrder = categories.length > 0 
          ? Math.max(...categories.map(c => c.sort_order)) + 1 
          : 1;

        const { error } = await supabase
          .from("expense_categories")
          .insert({
            name: formData.name,
            description: formData.description || null,
            provider_type: formData.provider_type,
            tax_deductible: formData.tax_deductible,
            tts_guidance: formData.tts_guidance || null,
            audit_notes: formData.audit_notes || null,
            sort_order: maxSortOrder,
            is_active: true,
          });

        if (error) throw error;
        toast.success("Category created");
      }

      resetForm();
      fetchCategories();
      onCategoriesUpdated();
    } catch (error) {
      console.error("Error saving category:", error);
      toast.error("Failed to save category");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (categoryId: string) => {
    if (!confirm("Are you sure you want to delete this category?")) return;

    try {
      const { error } = await supabase
        .from("expense_categories")
        .update({ is_active: false })
        .eq("id", categoryId);

      if (error) throw error;
      toast.success("Category deleted");
      fetchCategories();
      onCategoriesUpdated();
    } catch (error) {
      console.error("Error deleting category:", error);
      toast.error("Failed to delete category");
    }
  };

  const handleReorder = async (categoryId: string, direction: "up" | "down") => {
    const index = categories.findIndex(c => c.id === categoryId);
    if (index === -1) return;
    
    const swapIndex = direction === "up" ? index - 1 : index + 1;
    if (swapIndex < 0 || swapIndex >= categories.length) return;

    const currentCategory = categories[index];
    const swapCategory = categories[swapIndex];

    try {
      await supabase
        .from("expense_categories")
        .update({ sort_order: swapCategory.sort_order })
        .eq("id", currentCategory.id);

      await supabase
        .from("expense_categories")
        .update({ sort_order: currentCategory.sort_order })
        .eq("id", swapCategory.id);

      fetchCategories();
      onCategoriesUpdated();
    } catch (error) {
      console.error("Error reordering:", error);
      toast.error("Failed to reorder");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle>Manage Expense Categories</DialogTitle>
          <DialogDescription>
            Add, edit, delete, or reorder expense categories
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-4 h-[60vh]">
          {/* Category List */}
          <div className="border rounded-lg p-3">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-sm font-medium">Categories</h4>
              <Button size="sm" variant="outline" onClick={handleAdd}>
                <Plus className="h-4 w-4 mr-1" />
                Add
              </Button>
            </div>
            <ScrollArea className="h-[calc(60vh-60px)]">
              {loading ? (
                <div className="flex justify-center py-4">
                  <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                </div>
              ) : (
                <div className="space-y-2">
                  {categories.map((category, index) => (
                    <div
                      key={category.id}
                      className={`flex items-center gap-2 p-2 rounded-md border cursor-pointer transition-colors ${
                        editingCategory?.id === category.id
                          ? "border-primary bg-primary/5"
                          : "hover:bg-muted/50"
                      }`}
                      onClick={() => handleEdit(category)}
                    >
                      <div className="flex flex-col gap-0.5">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-5 w-5"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleReorder(category.id, "up");
                          }}
                          disabled={index === 0}
                        >
                          <GripVertical className="h-3 w-3 rotate-90" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-5 w-5"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleReorder(category.id, "down");
                          }}
                          disabled={index === categories.length - 1}
                        >
                          <GripVertical className="h-3 w-3 -rotate-90" />
                        </Button>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{category.name}</p>
                        <p className="text-xs text-muted-foreground truncate">
                          {category.provider_type}
                        </p>
                      </div>
                      {category.tax_deductible && (
                        <Badge variant="outline" className="text-xs shrink-0">
                          <DollarSign className="h-3 w-3" />
                        </Badge>
                      )}
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 shrink-0 text-destructive hover:text-destructive"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(category.id);
                        }}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>
          </div>

          {/* Edit Form */}
          <div className="border rounded-lg p-3">
            <h4 className="text-sm font-medium mb-3">
              {isAddMode ? "Add Category" : editingCategory ? "Edit Category" : "Select a category"}
            </h4>
            {(isAddMode || editingCategory) && (
              <ScrollArea className="h-[calc(60vh-60px)]">
                <div className="space-y-4 pr-2">
                  <div>
                    <Label htmlFor="name">Name *</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Category name"
                    />
                  </div>

                  <div>
                    <Label htmlFor="description">Description</Label>
                    <Input
                      id="description"
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      placeholder="Short description"
                    />
                  </div>

                  <div>
                    <Label htmlFor="provider_type">Provider Type</Label>
                    <Select
                      value={formData.provider_type}
                      onValueChange={(value) => setFormData({ ...formData, provider_type: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {providerTypes.map((type) => (
                          <SelectItem key={type.value} value={type.value}>
                            {type.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex items-center justify-between">
                    <Label htmlFor="tax_deductible">Tax Deductible</Label>
                    <Switch
                      id="tax_deductible"
                      checked={formData.tax_deductible}
                      onCheckedChange={(checked) =>
                        setFormData({ ...formData, tax_deductible: checked })
                      }
                    />
                  </div>

                  <div>
                    <Label htmlFor="tts_guidance">TTS Guidance</Label>
                    <Textarea
                      id="tts_guidance"
                      value={formData.tts_guidance}
                      onChange={(e) => setFormData({ ...formData, tts_guidance: e.target.value })}
                      placeholder="Text-to-speech guidance for this category"
                      rows={3}
                    />
                  </div>

                  <div>
                    <Label htmlFor="audit_notes">Audit Notes</Label>
                    <Textarea
                      id="audit_notes"
                      value={formData.audit_notes}
                      onChange={(e) => setFormData({ ...formData, audit_notes: e.target.value })}
                      placeholder="Notes for audit purposes"
                      rows={3}
                    />
                  </div>
                </div>
              </ScrollArea>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
          {(isAddMode || editingCategory) && (
            <>
              <Button variant="ghost" onClick={resetForm}>
                Cancel
              </Button>
              <Button onClick={handleSave} disabled={saving}>
                {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                {isAddMode ? "Create" : "Save Changes"}
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
