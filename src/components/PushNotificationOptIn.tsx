import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Bell, BellOff, X } from "lucide-react";
import { toast } from "sonner";

const PUSH_PROMPT_KEY = "focusos_push_prompt_shown";
const PUSH_INTERACTION_COUNT_KEY = "focusos_interaction_count";
const REQUIRED_INTERACTIONS = 5; // Show after 5 meaningful interactions

export function usePushInteractionTracker() {
  const increment = () => {
    const shown = localStorage.getItem(PUSH_PROMPT_KEY);
    if (shown) return;
    const count = parseInt(localStorage.getItem(PUSH_INTERACTION_COUNT_KEY) || "0", 10);
    localStorage.setItem(PUSH_INTERACTION_COUNT_KEY, String(count + 1));
  };
  return { trackInteraction: increment };
}

export function PushNotificationOptIn() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!("Notification" in window)) return;
    if (Notification.permission === "granted" || Notification.permission === "denied") return;

    const shown = localStorage.getItem(PUSH_PROMPT_KEY);
    if (shown) return;

    const checkCount = () => {
      const count = parseInt(localStorage.getItem(PUSH_INTERACTION_COUNT_KEY) || "0", 10);
      if (count >= REQUIRED_INTERACTIONS) {
        setOpen(true);
      }
    };

    const interval = setInterval(checkCount, 10000);
    checkCount();
    return () => clearInterval(interval);
  }, []);

  const handleEnable = async () => {
    try {
      const permission = await Notification.requestPermission();
      if (permission === "granted") {
        toast.success("Notifications enabled! You'll get compliance alerts and reminders.");
      } else {
        toast.info("No worries — you can enable notifications later in Settings.");
      }
    } catch {
      toast.error("Unable to enable notifications on this device.");
    }
    localStorage.setItem(PUSH_PROMPT_KEY, "true");
    setOpen(false);
  };

  const handleDismiss = () => {
    localStorage.setItem(PUSH_PROMPT_KEY, "true");
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) handleDismiss(); }}>
      <DialogContent className="sm:max-w-sm" aria-describedby="push-desc">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5 text-primary" aria-hidden="true" />
            Stay in the Loop
          </DialogTitle>
          <DialogDescription id="push-desc">
            Get notified about expiring certifications, upcoming audits, and compliance alerts.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 py-2">
          <div className="flex items-start gap-3 text-sm text-muted-foreground">
            <Bell className="h-4 w-4 mt-0.5 text-primary shrink-0" aria-hidden="true" />
            <span>Certification expiration reminders</span>
          </div>
          <div className="flex items-start gap-3 text-sm text-muted-foreground">
            <Bell className="h-4 w-4 mt-0.5 text-primary shrink-0" aria-hidden="true" />
            <span>Audit deadline alerts</span>
          </div>
          <div className="flex items-start gap-3 text-sm text-muted-foreground">
            <Bell className="h-4 w-4 mt-0.5 text-primary shrink-0" aria-hidden="true" />
            <span>DODD regulatory change updates</span>
          </div>
        </div>

        <div className="flex gap-2 pt-2">
          <Button variant="outline" className="flex-1" onClick={handleDismiss}>
            <BellOff className="h-4 w-4 mr-1" aria-hidden="true" /> Not Now
          </Button>
          <Button className="flex-1" onClick={handleEnable}>
            <Bell className="h-4 w-4 mr-1" aria-hidden="true" /> Enable
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
