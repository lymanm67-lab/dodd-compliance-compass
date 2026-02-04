import { useState } from "react";
import { useDemo } from "@/contexts/DemoContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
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
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { 
  Pencil, 
  Save, 
  RotateCcw, 
  Target, 
  Calendar, 
  Users, 
  Award,
  Plus,
  Trash2,
  Settings
} from "lucide-react";
import { toast } from "sonner";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { cn } from "@/lib/utils";

interface CustomDemoData {
  commitments: Array<{
    id: string;
    intent: string;
    status: string;
    progress: number;
  }>;
  staffMembers: Array<{
    id: string;
    name: string;
    role: string;
  }>;
  certifications: Array<{
    id: string;
    name: string;
    staff_name: string;
    expiration_date: string;
    status: string;
  }>;
  events: Array<{
    id: string;
    title: string;
    event_date: string;
    event_type: string;
  }>;
}

const defaultCustomData: CustomDemoData = {
  commitments: [
    { id: "custom-1", intent: "Improve documentation quality", status: "active", progress: 65 },
    { id: "custom-2", intent: "Complete staff training program", status: "active", progress: 40 },
  ],
  staffMembers: [
    { id: "custom-staff-1", name: "Sarah Johnson", role: "Program Director" },
    { id: "custom-staff-2", name: "Mike Williams", role: "DSP Lead" },
    { id: "custom-staff-3", name: "Maria Garcia", role: "Training Coordinator" },
  ],
  certifications: [
    { id: "custom-cert-1", name: "CPR/First Aid", staff_name: "Sarah Johnson", expiration_date: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], status: "valid" },
    { id: "custom-cert-2", name: "Med Admin", staff_name: "Mike Williams", expiration_date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], status: "expiring" },
  ],
  events: [
    { id: "custom-event-1", title: "Annual Review", event_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], event_type: "review" },
    { id: "custom-event-2", title: "Training Session", event_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], event_type: "training" },
  ],
};

export function useCustomDemoData() {
  const [customData, setCustomData] = useLocalStorage<CustomDemoData>("customDemoData", defaultCustomData);
  const [isCustomMode, setIsCustomMode] = useLocalStorage<boolean>("isCustomDemoMode", false);
  
  return { 
    customData, 
    setCustomData, 
    isCustomMode, 
    setIsCustomMode,
    resetToDefaults: () => {
      setCustomData(defaultCustomData);
      toast.success("Reset to default demo data");
    }
  };
}

export function DemoDataCustomizer() {
  const { isDemoMode } = useDemo();
  const { customData, setCustomData, isCustomMode, setIsCustomMode, resetToDefaults } = useCustomDemoData();
  const [open, setOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("commitments");

  if (!isDemoMode) return null;

  const handleUpdateCommitment = (id: string, field: string, value: string | number) => {
    setCustomData({
      ...customData,
      commitments: customData.commitments.map(c => 
        c.id === id ? { ...c, [field]: value } : c
      ),
    });
  };

  const handleUpdateStaff = (id: string, field: string, value: string) => {
    setCustomData({
      ...customData,
      staffMembers: customData.staffMembers.map(s => 
        s.id === id ? { ...s, [field]: value } : s
      ),
    });
  };

  const handleUpdateCertification = (id: string, field: string, value: string) => {
    setCustomData({
      ...customData,
      certifications: customData.certifications.map(c => 
        c.id === id ? { ...c, [field]: value } : c
      ),
    });
  };

  const handleUpdateEvent = (id: string, field: string, value: string) => {
    setCustomData({
      ...customData,
      events: customData.events.map(e => 
        e.id === id ? { ...e, [field]: value } : e
      ),
    });
  };

  const addCommitment = () => {
    setCustomData({
      ...customData,
      commitments: [
        ...customData.commitments,
        { id: `custom-${Date.now()}`, intent: "New commitment", status: "active", progress: 0 },
      ],
    });
  };

  const addStaff = () => {
    setCustomData({
      ...customData,
      staffMembers: [
        ...customData.staffMembers,
        { id: `custom-staff-${Date.now()}`, name: "New Staff Member", role: "DSP" },
      ],
    });
  };

  const addCertification = () => {
    setCustomData({
      ...customData,
      certifications: [
        ...customData.certifications,
        { 
          id: `custom-cert-${Date.now()}`, 
          name: "New Certification", 
          staff_name: customData.staffMembers[0]?.name || "Staff",
          expiration_date: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
          status: "valid"
        },
      ],
    });
  };

  const addEvent = () => {
    setCustomData({
      ...customData,
      events: [
        ...customData.events,
        { 
          id: `custom-event-${Date.now()}`, 
          title: "New Event", 
          event_date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
          event_type: "reminder"
        },
      ],
    });
  };

  const removeItem = (type: keyof CustomDemoData, id: string) => {
    setCustomData({
      ...customData,
      [type]: (customData[type] as Array<{ id: string }>).filter(item => item.id !== id),
    });
  };

  const handleSave = () => {
    setIsCustomMode(true);
    toast.success("Custom demo data saved!", {
      description: "Your changes will appear across the app"
    });
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <Tooltip>
        <TooltipTrigger asChild>
          <DialogTrigger asChild>
            <Button 
              size="sm" 
              className="h-6 w-6 p-0 bg-white/20 text-white border border-white/30 hover:bg-white/30"
            >
              <Settings className="h-3 w-3" />
            </Button>
          </DialogTrigger>
        </TooltipTrigger>
        <TooltipContent side="bottom" className="text-xs">Customize</TooltipContent>
      </Tooltip>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Pencil className="h-5 w-5 text-primary" />
            Customize Demo Data
          </DialogTitle>
          <DialogDescription>
            Modify sample data values to match your testing scenarios
          </DialogDescription>
        </DialogHeader>

        <div className="flex items-center gap-2 py-2">
          <Badge variant={isCustomMode ? "default" : "secondary"} className={cn(isCustomMode && "bg-primary")}>
            {isCustomMode ? "Custom Mode Active" : "Using Default Data"}
          </Badge>
          <Button variant="ghost" size="sm" onClick={resetToDefaults} className="gap-1 text-xs">
            <RotateCcw className="h-3 w-3" />
            Reset Defaults
          </Button>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 overflow-hidden flex flex-col">
          <TabsList className="w-full justify-start overflow-x-auto">
            <TabsTrigger value="commitments" className="gap-1 text-xs sm:text-sm px-2 sm:px-3">
              <Target className="h-3.5 w-3.5 shrink-0" />
              <span className="hidden sm:inline">Commitments</span>
              <span className="sm:hidden">Goals</span>
            </TabsTrigger>
            <TabsTrigger value="staff" className="gap-1 text-xs sm:text-sm px-2 sm:px-3">
              <Users className="h-3.5 w-3.5 shrink-0" />
              Staff
            </TabsTrigger>
            <TabsTrigger value="certifications" className="gap-1 text-xs sm:text-sm px-2 sm:px-3">
              <Award className="h-3.5 w-3.5 shrink-0" />
              <span className="hidden sm:inline">Certifications</span>
              <span className="sm:hidden">Certs</span>
            </TabsTrigger>
            <TabsTrigger value="events" className="gap-1 text-xs sm:text-sm px-2 sm:px-3">
              <Calendar className="h-3.5 w-3.5 shrink-0" />
              Events
            </TabsTrigger>
          </TabsList>

          <div className="flex-1 overflow-y-auto py-4 space-y-3">
            {/* Commitments Tab */}
            <TabsContent value="commitments" className="mt-0 space-y-3">
              {customData.commitments.map((commitment) => (
                <Card key={commitment.id} className="p-3">
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 space-y-2">
                        <Label className="text-xs text-muted-foreground">Intent</Label>
                        <Input
                          value={commitment.intent}
                          onChange={(e) => handleUpdateCommitment(commitment.id, "intent", e.target.value)}
                          placeholder="I will..."
                        />
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removeItem("commitments", commitment.id)}
                        className="text-destructive hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <Label className="text-xs text-muted-foreground">Status</Label>
                        <Select
                          value={commitment.status}
                          onValueChange={(v) => handleUpdateCommitment(commitment.id, "status", v)}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="active">Active</SelectItem>
                            <SelectItem value="completed">Completed</SelectItem>
                            <SelectItem value="paused">Paused</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs text-muted-foreground">Progress ({commitment.progress}%)</Label>
                        <Input
                          type="range"
                          min="0"
                          max="100"
                          value={commitment.progress}
                          onChange={(e) => handleUpdateCommitment(commitment.id, "progress", parseInt(e.target.value))}
                          className="h-9"
                        />
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
              <Button onClick={addCommitment} variant="outline" className="w-full gap-2">
                <Plus className="h-4 w-4" />
                Add Commitment
              </Button>
            </TabsContent>

            {/* Staff Tab */}
            <TabsContent value="staff" className="mt-0 space-y-3">
              {customData.staffMembers.map((staff) => (
                <Card key={staff.id} className="p-3">
                  <div className="flex items-center gap-3">
                    <div className="flex-1 grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <Label className="text-xs text-muted-foreground">Name</Label>
                        <Input
                          value={staff.name}
                          onChange={(e) => handleUpdateStaff(staff.id, "name", e.target.value)}
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs text-muted-foreground">Role</Label>
                        <Input
                          value={staff.role}
                          onChange={(e) => handleUpdateStaff(staff.id, "role", e.target.value)}
                        />
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeItem("staffMembers", staff.id)}
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </Card>
              ))}
              <Button onClick={addStaff} variant="outline" className="w-full gap-2">
                <Plus className="h-4 w-4" />
                Add Staff Member
              </Button>
            </TabsContent>

            {/* Certifications Tab */}
            <TabsContent value="certifications" className="mt-0 space-y-3">
              {customData.certifications.map((cert) => (
                <Card key={cert.id} className="p-3">
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 grid grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <Label className="text-xs text-muted-foreground">Certification</Label>
                          <Input
                            value={cert.name}
                            onChange={(e) => handleUpdateCertification(cert.id, "name", e.target.value)}
                          />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs text-muted-foreground">Staff</Label>
                          <Input
                            value={cert.staff_name}
                            onChange={(e) => handleUpdateCertification(cert.id, "staff_name", e.target.value)}
                          />
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removeItem("certifications", cert.id)}
                        className="text-destructive hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <Label className="text-xs text-muted-foreground">Expiration Date</Label>
                        <Input
                          type="date"
                          value={cert.expiration_date}
                          onChange={(e) => handleUpdateCertification(cert.id, "expiration_date", e.target.value)}
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs text-muted-foreground">Status</Label>
                        <Select
                          value={cert.status}
                          onValueChange={(v) => handleUpdateCertification(cert.id, "status", v)}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="valid">Valid</SelectItem>
                            <SelectItem value="expiring">Expiring Soon</SelectItem>
                            <SelectItem value="expired">Expired</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
              <Button onClick={addCertification} variant="outline" className="w-full gap-2">
                <Plus className="h-4 w-4" />
                Add Certification
              </Button>
            </TabsContent>

            {/* Events Tab */}
            <TabsContent value="events" className="mt-0 space-y-3">
              {customData.events.map((event) => (
                <Card key={event.id} className="p-3">
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 space-y-2">
                        <Label className="text-xs text-muted-foreground">Title</Label>
                        <Input
                          value={event.title}
                          onChange={(e) => handleUpdateEvent(event.id, "title", e.target.value)}
                        />
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removeItem("events", event.id)}
                        className="text-destructive hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <Label className="text-xs text-muted-foreground">Date</Label>
                        <Input
                          type="date"
                          value={event.event_date}
                          onChange={(e) => handleUpdateEvent(event.id, "event_date", e.target.value)}
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs text-muted-foreground">Type</Label>
                        <Select
                          value={event.event_type}
                          onValueChange={(v) => handleUpdateEvent(event.id, "event_type", v)}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="review">Review</SelectItem>
                            <SelectItem value="training">Training</SelectItem>
                            <SelectItem value="deadline">Deadline</SelectItem>
                            <SelectItem value="reminder">Reminder</SelectItem>
                            <SelectItem value="certification">Certification</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
              <Button onClick={addEvent} variant="outline" className="w-full gap-2">
                <Plus className="h-4 w-4" />
                Add Event
              </Button>
            </TabsContent>
          </div>
        </Tabs>

        <div className="flex justify-end gap-2 pt-4 border-t">
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button onClick={handleSave} className="gap-2">
            <Save className="h-4 w-4" />
            Save Changes
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
