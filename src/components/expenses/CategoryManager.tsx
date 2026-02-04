import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Trash2, Plus, Pencil, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface ExpenseCategory {
  id: string;
  name: string;
  description?: string | null;
  provider_type: string | null;
  tax_deductible?: boolean;
}

interface CategoryManagerProps {
  categories: ExpenseCategory[];
  onCategoriesChange: () => void;
  providerType?: string;
}

export function CategoryManager({ categories, onCategoriesChange, providerType = "general" }: CategoryManagerProps) {
  const [open, setOpen] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newName, setNewName] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [newTaxDeductible, setNewTaxDeductible] = useState(false);
  const [loading, setLoading] = useState(false);

  const resetForm = () => {
    setNewName("");
    setNewDescription("");
    setNewTaxDeductible(false);
    setIsAdding(false);
    setEditingId(null);
  };

  const handleAdd = async () => {
    if (!newName.trim()) {
      toast.error("Category name is required");
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase
        .from("expense_categories")
        .insert({
          name: newName.trim(),
          description: newDescription.trim() || null,
          provider_type: providerType,
          tax_deductible: newTaxDeductible,
          is_active: true,
          sort_order: 200 + categories.length,
        });

      if (error) throw error;

      toast.success("Category added!");
      resetForm();
      onCategoriesChange();
    } catch (error) {
      console.error("Error adding category:", error);
      toast.error("Failed to add category");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (id: string) => {
    if (!newName.trim()) {
      toast.error("Category name is required");
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase
        .from("expense_categories")
        .update({
          name: newName.trim(),
          description: newDescription.trim() || null,
          tax_deductible: newTaxDeductible,
        })
        .eq("id", id);

      if (error) throw error;

      toast.success("Category updated!");
      resetForm();
      onCategoriesChange();
    } catch (error) {
      console.error("Error updating category:", error);
      toast.error("Failed to update category");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete "${name}"? This cannot be undone.`)) return;

    setLoading(true);
    try {
      const { error } = await supabase
        .from("expense_categories")
        .delete()
        .eq("id", id);

      if (error) throw error;

      toast.success("Category deleted!");
      onCategoriesChange();
    } catch (error) {
      console.error("Error deleting category:", error);
      toast.error("Failed to delete category");
    } finally {
      setLoading(false);
    }
  };

  const startEdit = (cat: ExpenseCategory) => {
    setEditingId(cat.id);
    setNewName(cat.name);
    setNewDescription(cat.description || "");
    setNewTaxDeductible(cat.tax_deductible || false);
    setIsAdding(false);
  };

  return (
    <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) resetForm(); }}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" className="w-full justify-start text-primary">
          <Plus className="h-4 w-4 mr-2" />
          Manage Categories
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Manage Expense Categories</DialogTitle>
        </DialogHeader>

        <ScrollArea className="max-h-[300px] pr-2">
          <div className="space-y-2">
            {categories.map((cat) => (
              <div key={cat.id} className="flex items-center justify-between p-2 rounded-md border bg-background hover:bg-muted/50">
                {editingId === cat.id ? (
                  <div className="flex-1 space-y-2">
                    <Input
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      placeholder="Category name"
                    />
                    <Input
                      value={newDescription}
                      onChange={(e) => setNewDescription(e.target.value)}
                      placeholder="Description (optional)"
                    />
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={newTaxDeductible}
                        onCheckedChange={setNewTaxDeductible}
                      />
                      <Label className="text-sm">Tax Deductible</Label>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" onClick={() => handleUpdate(cat.id)} disabled={loading}>
                        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save"}
                      </Button>
                      <Button size="sm" variant="outline" onClick={resetForm}>Cancel</Button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div>
                      <p className="font-medium text-sm">{cat.name}</p>
                      {cat.description && (
                        <p className="text-xs text-muted-foreground">{cat.description}</p>
                      )}
                    </div>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => startEdit(cat)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive" onClick={() => handleDelete(cat.id, cat.name)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        </ScrollArea>

        {isAdding ? (
          <div className="space-y-3 pt-2 border-t">
            <Input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="New category name"
              autoFocus
            />
            <Input
              value={newDescription}
              onChange={(e) => setNewDescription(e.target.value)}
              placeholder="Description (optional)"
            />
            <div className="flex items-center gap-2">
              <Switch
                checked={newTaxDeductible}
                onCheckedChange={setNewTaxDeductible}
              />
              <Label className="text-sm">Tax Deductible</Label>
            </div>
            <div className="flex gap-2">
              <Button onClick={handleAdd} disabled={loading}>
                {loading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Plus className="h-4 w-4 mr-2" />}
                Add Category
              </Button>
              <Button variant="outline" onClick={resetForm}>Cancel</Button>
            </div>
          </div>
        ) : (
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAdding(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Add New Category
            </Button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}
