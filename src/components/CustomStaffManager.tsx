import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "@/hooks/use-toast";
import { Plus, Pencil, Trash2, Users } from "lucide-react";
import type { StaffMember } from "@/complianceModels";

interface CustomStaffManagerProps {
  staff: StaffMember[];
  onStaffChange: (staff: StaffMember[]) => void;
}

const roles = ["DSP", "Supervisor", "Manager", "Admin", "Nurse"];

export function CustomStaffManager({ staff, onStaffChange }: CustomStaffManagerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState<StaffMember | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    role: "",
    location: "",
  });

  const resetForm = () => {
    setFormData({ name: "", role: "", location: "" });
    setEditingStaff(null);
  };

  const handleSave = () => {
    if (!formData.name || !formData.role) {
      toast({
        title: "Missing Information",
        description: "Please enter a name and select a role.",
        variant: "destructive",
      });
      return;
    }

    if (editingStaff) {
      // Update existing
      onStaffChange(
        staff.map(s =>
          s.id === editingStaff.id
            ? { ...s, name: formData.name, role: formData.role, location: formData.location }
            : s
        )
      );
      toast({ title: "Staff member updated" });
    } else {
      // Add new
      const newStaff: StaffMember = {
        id: `staff_${Date.now()}`,
        name: formData.name,
        role: formData.role,
        location: formData.location || undefined,
      };
      onStaffChange([...staff, newStaff]);
      toast({ title: "Staff member added" });
    }

    resetForm();
    setIsOpen(false);
  };

  const handleEdit = (member: StaffMember) => {
    setEditingStaff(member);
    setFormData({
      name: member.name,
      role: member.role,
      location: member.location || "",
    });
    setIsOpen(true);
  };

  const handleDelete = (id: string) => {
    onStaffChange(staff.filter(s => s.id !== id));
    toast({ title: "Staff member removed" });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Users className="h-5 w-5 text-navy" />
          <h3 className="font-medium">Staff Members ({staff.length})</h3>
        </div>
        <Dialog open={isOpen} onOpenChange={(open) => { setIsOpen(open); if (!open) resetForm(); }}>
          <DialogTrigger asChild>
            <Button size="sm" className="bg-gold text-navy hover:bg-gold/90 gap-1">
              <Plus className="h-4 w-4" />
              Add Staff
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingStaff ? "Edit Staff Member" : "Add Staff Member"}</DialogTitle>
              <DialogDescription>
                {editingStaff
                  ? "Update the staff member's information."
                  : "Add a new staff member to track their training."}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="name">Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Enter full name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="role">Role *</Label>
                <Select
                  value={formData.role}
                  onValueChange={(value) => setFormData(prev => ({ ...prev, role: value }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select role..." />
                  </SelectTrigger>
                  <SelectContent>
                    {roles.map(role => (
                      <SelectItem key={role} value={role}>{role}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="location">Location (optional)</Label>
                <Input
                  id="location"
                  value={formData.location}
                  onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
                  placeholder="e.g., Main Office, Site A"
                />
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => { setIsOpen(false); resetForm(); }}>
                Cancel
              </Button>
              <Button onClick={handleSave} className="bg-gold text-navy hover:bg-gold/90">
                {editingStaff ? "Update" : "Add"} Staff
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {staff.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground border rounded-lg bg-muted/30">
          <Users className="h-8 w-8 mx-auto mb-2 opacity-50" />
          <p>No staff members yet. Add your first staff member to start tracking training.</p>
        </div>
      ) : (
        <div className="border rounded-lg divide-y">
          {staff.map(member => (
            <div key={member.id} className="flex items-center justify-between p-3 hover:bg-muted/30">
              <div>
                <p className="font-medium">{member.name}</p>
                <p className="text-sm text-muted-foreground">
                  {member.role}
                  {member.location && ` • ${member.location}`}
                </p>
              </div>
              <div className="flex gap-1">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleEdit(member)}
                  className="h-8 w-8"
                >
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleDelete(member.id)}
                  className="h-8 w-8 text-destructive hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
