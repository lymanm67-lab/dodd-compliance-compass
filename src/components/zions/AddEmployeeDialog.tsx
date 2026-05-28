import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { addEmployee, type PortalEmployee } from "@/lib/zions/portalRoster";

export function AddEmployeeDialog({ onAdded, size = "sm" }: { onAdded?: (e: PortalEmployee) => void; size?: "sm" | "default" }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [role, setRole] = useState("DSP");

  const submit = () => {
    if (!name.trim()) {
      toast.error("Name is required");
      return;
    }
    const e = addEmployee(name, role);
    toast.success(`Added ${e.name}`);
    setName(""); setRole("DSP");
    setOpen(false);
    onAdded?.(e);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button type="button" variant="outline" size={size}>
          <UserPlus className="h-4 w-4 mr-1" /> Add employee
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[420px]">
        <DialogHeader>
          <DialogTitle>Add Employee</DialogTitle>
        </DialogHeader>
        <div className="space-y-3">
          <div>
            <Label htmlFor="emp-name" className="text-xs">Full name</Label>
            <Input id="emp-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Jane Doe" />
          </div>
          <div>
            <Label htmlFor="emp-role" className="text-xs">Role</Label>
            <Input id="emp-role" value={role} onChange={(e) => setRole(e.target.value)} placeholder="DSP, RN, LPN, Manager…" />
          </div>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={submit} className="bg-violet-600 hover:bg-violet-700">
            <Plus className="h-4 w-4 mr-1" /> Add
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
