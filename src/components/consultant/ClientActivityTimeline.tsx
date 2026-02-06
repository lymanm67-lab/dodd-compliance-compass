import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useConsultantActivities, type NewActivityInput } from "@/hooks/useConsultantActivities";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import {
  Phone,
  Mail,
  Users,
  MapPin,
  FileText,
  Plus,
  Trash2,
  Clock,
  Loader2,
} from "lucide-react";

const activityTypes = [
  { value: "call", label: "Phone Call", icon: Phone, color: "text-blue-400" },
  { value: "email", label: "Email", icon: Mail, color: "text-emerald-400" },
  { value: "meeting", label: "Meeting", icon: Users, color: "text-purple-400" },
  { value: "site_visit", label: "Site Visit", icon: MapPin, color: "text-amber-400" },
  { value: "note", label: "Note", icon: FileText, color: "text-cyan-400" },
];

function getActivityIcon(type: string) {
  const config = activityTypes.find(t => t.value === type);
  if (!config) return { Icon: FileText, color: "text-muted-foreground" };
  return { Icon: config.icon, color: config.color };
}

interface Props {
  clientId: string;
  clientName: string;
}

export function ClientActivityTimeline({ clientId, clientName }: Props) {
  const { activities, isLoading, addActivity, deleteActivity } = useConsultantActivities(clientId);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<Omit<NewActivityInput, "client_id">>({
    activity_type: "note",
    title: "",
    description: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    addActivity.mutate({ ...form, client_id: clientId }, {
      onSuccess: () => {
        setForm({ activity_type: "note", title: "", description: "" });
        setShowForm(false);
      },
    });
  };

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm flex items-center gap-2">
            <Clock className="h-4 w-4 text-cyan-400" />
            Activity Timeline
          </CardTitle>
          <Button size="sm" variant="outline" className="h-7 text-xs gap-1" onClick={() => setShowForm(!showForm)}>
            <Plus className="h-3 w-3" />
            Log Activity
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {showForm && (
          <form onSubmit={handleSubmit} className="space-y-2 p-3 rounded-lg border border-border bg-muted/30">
            <Select value={form.activity_type} onValueChange={v => setForm(prev => ({ ...prev, activity_type: v }))}>
              <SelectTrigger className="h-8 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {activityTypes.map(t => (
                  <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Input
              value={form.title}
              onChange={e => setForm(prev => ({ ...prev, title: e.target.value }))}
              placeholder="Activity title..."
              className="h-8 text-xs"
              required
            />
            <Textarea
              value={form.description || ""}
              onChange={e => setForm(prev => ({ ...prev, description: e.target.value }))}
              placeholder="Details (optional)..."
              rows={2}
              className="text-xs"
            />
            <div className="flex gap-2">
              <Button type="submit" size="sm" className="h-7 text-xs" disabled={addActivity.isPending}>
                {addActivity.isPending ? <Loader2 className="h-3 w-3 animate-spin" /> : "Save"}
              </Button>
              <Button type="button" size="sm" variant="ghost" className="h-7 text-xs" onClick={() => setShowForm(false)}>
                Cancel
              </Button>
            </div>
          </form>
        )}

        {isLoading ? (
          <div className="py-4 text-center"><Loader2 className="h-5 w-5 animate-spin mx-auto text-muted-foreground" /></div>
        ) : activities.length === 0 ? (
          <p className="text-xs text-muted-foreground text-center py-4">No activities logged yet</p>
        ) : (
          <ScrollArea className="max-h-[350px]">
            <div className="relative pl-5 space-y-3">
              <div className="absolute left-[7px] top-1 bottom-1 w-px bg-border" />
              {activities.map(activity => {
                const { Icon, color } = getActivityIcon(activity.activity_type);
                return (
                  <div key={activity.id} className="relative group">
                    <div className={cn("absolute left-[-17px] top-1 p-1 rounded-full bg-background border border-border z-10")}>
                      <Icon className={cn("h-3 w-3", color)} />
                    </div>
                    <div className="p-2 rounded-md hover:bg-muted/50 transition-colors">
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="text-xs font-medium">{activity.title}</p>
                          {activity.description && (
                            <p className="text-[11px] text-muted-foreground mt-0.5">{activity.description}</p>
                          )}
                        </div>
                        <button
                          onClick={() => deleteActivity.mutate(activity.id)}
                          className="opacity-0 group-hover:opacity-100 p-1 hover:text-destructive transition-all"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge variant="outline" className="text-[10px] h-4 px-1.5">{activity.activity_type}</Badge>
                        <span className="text-[10px] text-muted-foreground">
                          {format(new Date(activity.activity_date), "MMM d, yyyy h:mm a")}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  );
}
