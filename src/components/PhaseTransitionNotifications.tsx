import { useEffect, useState } from "react";
import { useSiteVisitDate } from "@/hooks/useSiteVisitDate";
import { gamePlanPhases, getPhaseForDaysRemaining } from "@/data/gamePlanContent";
import { differenceInDays, isPast, isToday } from "date-fns";
import { toast } from "sonner";
import { Bell, BellOff, Calendar, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
} from "@/components/ui/dialog";

const STORAGE_KEY = "phase-transition-notifications";
const LAST_PHASE_KEY = "last-notified-phase";

interface NotificationSettings {
  enabled: boolean;
  browserNotifications: boolean;
  toastNotifications: boolean;
}

export function PhaseTransitionNotifications() {
  const { siteVisitDate } = useSiteVisitDate();
  const [settings, setSettings] = useState<NotificationSettings>({
    enabled: true,
    browserNotifications: false,
    toastNotifications: true,
  });
  const [isOpen, setIsOpen] = useState(false);
  const [browserPermission, setBrowserPermission] = useState<NotificationPermission>("default");

  // Load settings from localStorage
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        setSettings(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse notification settings", e);
      }
    }
    
    if ("Notification" in window) {
      setBrowserPermission(Notification.permission);
    }
  }, []);

  // Save settings to localStorage
  const updateSettings = (newSettings: Partial<NotificationSettings>) => {
    const updated = { ...settings, ...newSettings };
    setSettings(updated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  };

  // Request browser notification permission
  const requestBrowserPermission = async () => {
    if (!("Notification" in window)) {
      toast.error("Browser notifications are not supported");
      return;
    }

    const permission = await Notification.requestPermission();
    setBrowserPermission(permission);
    
    if (permission === "granted") {
      updateSettings({ browserNotifications: true });
      toast.success("Browser notifications enabled!");
    } else {
      toast.error("Browser notification permission denied");
    }
  };

  // Check for phase transitions
  useEffect(() => {
    if (!siteVisitDate || !settings.enabled) return;

    const checkPhaseTransition = () => {
      const days = differenceInDays(siteVisitDate, new Date());
      let daysRemaining = days;
      if (isPast(siteVisitDate) && !isToday(siteVisitDate)) {
        daysRemaining = -1;
      } else if (isToday(siteVisitDate)) {
        daysRemaining = 0;
      }

      const currentPhase = getPhaseForDaysRemaining(daysRemaining);
      if (!currentPhase) return;

      const lastNotifiedPhase = localStorage.getItem(LAST_PHASE_KEY);
      
      // If we haven't notified about this phase yet
      if (lastNotifiedPhase !== currentPhase.id) {
        // Show toast notification
        if (settings.toastNotifications) {
          toast.info(
            `Phase ${currentPhase.phase}: ${currentPhase.title}`,
            {
              description: `${currentPhase.daysRange} - ${currentPhase.subtitle}`,
              duration: 8000,
              action: {
                label: "View",
                onClick: () => {
                  window.location.href = "/game-plan";
                },
              },
            }
          );
        }

        // Show browser notification
        if (settings.browserNotifications && browserPermission === "granted") {
          new Notification(`Phase ${currentPhase.phase}: ${currentPhase.title}`, {
            body: `${currentPhase.daysRange} - ${currentPhase.subtitle}`,
            icon: "/pwa-192x192.png",
            tag: "phase-transition",
          });
        }

        // Remember we notified about this phase
        localStorage.setItem(LAST_PHASE_KEY, currentPhase.id);
      }
    };

    // Check immediately
    checkPhaseTransition();

    // Check every hour
    const interval = setInterval(checkPhaseTransition, 60 * 60 * 1000);
    
    return () => clearInterval(interval);
  }, [siteVisitDate, settings, browserPermission]);

  // Get current phase info
  const getCurrentPhaseInfo = () => {
    if (!siteVisitDate) return null;
    
    const days = differenceInDays(siteVisitDate, new Date());
    let daysRemaining = days;
    if (isPast(siteVisitDate) && !isToday(siteVisitDate)) {
      daysRemaining = -1;
    } else if (isToday(siteVisitDate)) {
      daysRemaining = 0;
    }

    return getPhaseForDaysRemaining(daysRemaining);
  };

  const currentPhase = getCurrentPhaseInfo();

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button 
          variant="outline" 
          size="sm" 
          className={`gap-2 ${
            settings.enabled 
              ? "bg-gradient-to-r from-pink-500/10 to-rose-500/10 border-pink-500/30 hover:from-pink-500/20 hover:to-rose-500/20 text-pink-600 dark:text-pink-400"
              : "bg-muted/50 text-muted-foreground"
          }`}
        >
          {settings.enabled ? (
            <Bell className="h-4 w-4" />
          ) : (
            <BellOff className="h-4 w-4" />
          )}
          Phase Alerts
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5" />
            Phase Transition Notifications
          </DialogTitle>
          <DialogDescription>
            Get notified when you enter a new phase in your 90-day countdown
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Current Phase Display */}
          {currentPhase && (
            <Card className="border-primary/30 bg-primary/5">
              <CardContent className="py-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Current Phase</p>
                    <p className="font-semibold">
                      Phase {currentPhase.phase}: {currentPhase.title}
                    </p>
                    <p className="text-sm text-muted-foreground">{currentPhase.daysRange}</p>
                  </div>
                  <Badge variant="outline" className="text-primary">
                    Active
                  </Badge>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Notification Settings */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="enabled">Enable Notifications</Label>
                <p className="text-sm text-muted-foreground">
                  Get alerts when you enter a new phase
                </p>
              </div>
              <Switch
                id="enabled"
                checked={settings.enabled}
                onCheckedChange={(checked) => updateSettings({ enabled: checked })}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="toast">In-App Notifications</Label>
                <p className="text-sm text-muted-foreground">
                  Show toast messages when phases change
                </p>
              </div>
              <Switch
                id="toast"
                checked={settings.toastNotifications}
                onCheckedChange={(checked) => updateSettings({ toastNotifications: checked })}
                disabled={!settings.enabled}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="browser">Browser Notifications</Label>
                <p className="text-sm text-muted-foreground">
                  Get desktop notifications even when not on the site
                </p>
              </div>
              {browserPermission === "granted" ? (
                <Switch
                  id="browser"
                  checked={settings.browserNotifications}
                  onCheckedChange={(checked) => updateSettings({ browserNotifications: checked })}
                  disabled={!settings.enabled}
                />
              ) : (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={requestBrowserPermission}
                  disabled={!settings.enabled}
                >
                  Enable
                </Button>
              )}
            </div>
          </div>

          {/* Phase Preview */}
          <div className="space-y-2">
            <p className="text-sm font-medium">Upcoming Phases</p>
            <div className="space-y-1 max-h-48 overflow-y-auto">
              {gamePlanPhases.map((phase) => (
                <div
                  key={phase.id}
                  className={`flex items-center justify-between p-2 rounded-lg text-sm ${
                    currentPhase?.id === phase.id
                      ? "bg-primary/10 border border-primary/30"
                      : "bg-muted/50"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="font-medium">Phase {phase.phase}</span>
                    <ChevronRight className="h-3 w-3 text-muted-foreground" />
                    <span className="text-muted-foreground">{phase.title}</span>
                  </div>
                  <Badge variant="outline" className="text-xs">
                    {phase.daysRange}
                  </Badge>
                </div>
              ))}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
