import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { toast } from "sonner";
import { Bell, ShieldCheck, Clock, FileText, Users, CheckCircle2, X } from "lucide-react";

interface PushNotificationPrefsProps {
  onVisibilityChange?: (visible: boolean) => void;
}

export function PushNotificationPrefs({ onVisibilityChange }: PushNotificationPrefsProps) {
  const [visible, setVisible] = useState(true);
  const [certExpiry, setCertExpiry] = useState(true);
  const [complianceDeadlines, setComplianceDeadlines] = useState(true);
  const [evvReminders, setEvvReminders] = useState(false);
  const [billingAlerts, setBillingAlerts] = useState(true);
  const [trainingDue, setTrainingDue] = useState(false);

  const hide = () => {
    setVisible(false);
    onVisibilityChange?.(false);
  };

  if (!visible) return null;

  const requestPermission = async () => {
    if (!("Notification" in window)) {
      toast.error("Push notifications not supported in this browser");
      return;
    }
    const permission = await Notification.requestPermission();
    if (permission === "granted") {
      toast.success("Push notifications enabled!");
      new Notification("FocusOS™", { body: "You'll now receive compliance alerts", icon: "/favicon.ico" });
    } else {
      toast.error("Notification permission denied");
    }
  };

  const prefs = [
    { label: "Certification Expirations", desc: "30, 14, 7 days before expiry", state: certExpiry, set: setCertExpiry, icon: ShieldCheck },
    { label: "Compliance Deadlines", desc: "Calendar events & regulatory dates", state: complianceDeadlines, set: setComplianceDeadlines, icon: Clock },
    { label: "EVV Clock-in Reminders", desc: "Missed or pending verifications", state: evvReminders, set: setEvvReminders, icon: Users },
    { label: "Billing Alerts", desc: "Denied claims & payment updates", state: billingAlerts, set: setBillingAlerts, icon: FileText },
    { label: "Training Due", desc: "Staff training expiration alerts", state: trainingDue, set: setTrainingDue, icon: Users },
  ];

  return (
    <Card className="border-0 shadow-lg">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="text-lg flex items-center gap-2 min-w-0">
            <div className="p-2 rounded-lg bg-gradient-to-br from-amber-500 to-orange-600 flex-shrink-0">
              <Bell className="h-4 w-4 text-white" />
            </div>
            <Tooltip>
              <TooltipTrigger asChild>
                <span className="truncate">Push Notifications</span>
              </TooltipTrigger>
              <TooltipContent>Push Notifications</TooltipContent>
            </Tooltip>
          </CardTitle>
          <div className="flex items-center gap-1.5 flex-shrink-0">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="outline" size="sm" onClick={requestPermission} className="text-xs gap-1">
                  <Bell className="h-3 w-3" /> <span className="hidden sm:inline">Enable</span>
                </Button>
              </TooltipTrigger>
              <TooltipContent>Enable push notifications</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" className="h-7 w-7" onClick={hide}>
                  <X className="h-3.5 w-3.5 text-muted-foreground" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Hide panel</TooltipContent>
            </Tooltip>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        {prefs.map(({ label, desc, state, set, icon: Icon }) => (
          <div key={label} className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
            <div className="flex items-center gap-2.5">
              <Icon className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium text-foreground">{label}</p>
                <p className="text-[10px] text-muted-foreground">{desc}</p>
              </div>
            </div>
            <Switch checked={state} onCheckedChange={set} />
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
