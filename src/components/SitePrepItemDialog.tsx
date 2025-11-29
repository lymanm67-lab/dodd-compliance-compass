import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { VoiceRecorder } from "@/components/VoiceRecorder";
import { format } from "date-fns";
import { CalendarIcon, User, FileText, CheckCircle2, Circle, Clock, Mic } from "lucide-react";
import { cn } from "@/lib/utils";
import { SitePrepItem, SitePrepItemState, SitePrepStatus, sampleStaff } from "@/complianceModels";

interface SitePrepItemDialogProps {
  item: SitePrepItem | null;
  state: SitePrepItemState | undefined;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUpdate: (itemId: string, updates: Partial<SitePrepItemState>) => void;
  onStatusChange: (itemId: string) => void;
}

const statusConfig: Record<SitePrepStatus, { label: string; icon: React.ElementType; color: string; bgColor: string }> = {
  not_started: { label: "Not Started", icon: Circle, color: "text-muted-foreground", bgColor: "bg-muted/50" },
  in_progress: { label: "In Progress", icon: Clock, color: "text-traffic-yellow", bgColor: "bg-traffic-yellow/10" },
  done: { label: "Done", icon: CheckCircle2, color: "text-traffic-green", bgColor: "bg-traffic-green/10" },
};

export function SitePrepItemDialog({
  item,
  state,
  open,
  onOpenChange,
  onUpdate,
  onStatusChange,
}: SitePrepItemDialogProps) {
  const [dueDate, setDueDate] = useState<Date | undefined>(undefined);
  const [assignedTo, setAssignedTo] = useState<string>("");
  const [notes, setNotes] = useState<string>("");

  useEffect(() => {
    if (state) {
      setDueDate(state.dueDate ? new Date(state.dueDate) : undefined);
      setAssignedTo(state.assignedTo || "");
      setNotes(state.notes || "");
    } else {
      setDueDate(undefined);
      setAssignedTo("");
      setNotes("");
    }
  }, [state, item]);

  if (!item) return null;

  const currentStatus: SitePrepStatus = state?.status || "not_started";
  const config = statusConfig[currentStatus];
  const StatusIcon = config.icon;

  const handleSave = () => {
    onUpdate(item.id, {
      dueDate: dueDate?.toISOString(),
      assignedTo: assignedTo || undefined,
      notes: notes || undefined,
    });
    onOpenChange(false);
  };

  const handleVoiceTranscript = (text: string) => {
    setNotes((prev) => (prev ? `${prev}\n${text}` : text));
  };

  const assignedStaff = sampleStaff.find((s) => s.id === assignedTo);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold pr-8">
            {item.text}
          </DialogTitle>
          {item.hint && (
            <p className="text-sm text-muted-foreground">{item.hint}</p>
          )}
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Status Section with Visual Guide */}
          <div className="space-y-3">
            <Label className="text-sm font-medium">Status</Label>
            <div className="flex items-center gap-3">
              <button
                onClick={() => onStatusChange(item.id)}
                className={cn(
                  "flex items-center gap-2 px-4 py-2 rounded-lg transition-all border-2",
                  config.bgColor,
                  currentStatus === "done" ? "border-traffic-green" :
                  currentStatus === "in_progress" ? "border-traffic-yellow" :
                  "border-border"
                )}
              >
                <StatusIcon className={cn("h-5 w-5", config.color)} />
                <span className="font-medium">{config.label}</span>
              </button>
              <span className="text-sm text-muted-foreground">
                Click to advance →
              </span>
            </div>
            
            {/* Status Flow Visual */}
            <div className="flex items-center gap-2 p-3 bg-muted/30 rounded-lg text-xs">
              <span className="flex items-center gap-1">
                <Circle className="h-3 w-3 text-muted-foreground" />
                Not Started
              </span>
              <span className="text-muted-foreground">→</span>
              <span className="flex items-center gap-1">
                <Clock className="h-3 w-3 text-traffic-yellow" />
                In Progress
              </span>
              <span className="text-muted-foreground">→</span>
              <span className="flex items-center gap-1">
                <CheckCircle2 className="h-3 w-3 text-traffic-green" />
                Done
              </span>
            </div>
          </div>

          {/* Due Date */}
          <div className="space-y-2">
            <Label className="text-sm font-medium flex items-center gap-2">
              <CalendarIcon className="h-4 w-4" />
              Due Date
            </Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    "w-full justify-start text-left font-normal",
                    !dueDate && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {dueDate ? format(dueDate, "PPP") : "Select a due date"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={dueDate}
                  onSelect={setDueDate}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>

          {/* Assign to Staff */}
          <div className="space-y-2">
            <Label className="text-sm font-medium flex items-center gap-2">
              <User className="h-4 w-4" />
              Assign to Staff
            </Label>
            <Select value={assignedTo} onValueChange={setAssignedTo}>
              <SelectTrigger>
                <SelectValue placeholder="Select a staff member" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">
                  <span className="text-muted-foreground">Unassigned</span>
                </SelectItem>
                {sampleStaff.map((staff) => (
                  <SelectItem key={staff.id} value={staff.id}>
                    <div className="flex items-center gap-2">
                      <span>{staff.name}</span>
                      <Badge variant="secondary" className="text-xs">
                        {staff.role}
                      </Badge>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {assignedStaff && (
              <p className="text-xs text-muted-foreground">
                {assignedStaff.location && `Location: ${assignedStaff.location}`}
              </p>
            )}
          </div>

          {/* Notes with Voice Input */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-sm font-medium flex items-center gap-2">
                <FileText className="h-4 w-4" />
                Notes
              </Label>
              <VoiceRecorder
                onTranscript={handleVoiceTranscript}
                className="scale-90"
              />
            </div>
            <Textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add notes about this task... Use the microphone button for voice-to-text input."
              className="min-h-[100px]"
            />
            <p className="text-xs text-muted-foreground flex items-center gap-1">
              <Mic className="h-3 w-3" />
              Click "Voice Input" to dictate notes using your microphone
            </p>
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-4 border-t">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSave}>Save Changes</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
