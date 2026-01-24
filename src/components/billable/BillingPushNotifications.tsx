import { useState, useEffect, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { useToast } from "@/hooks/use-toast";
import {
  Bell,
  BellRing,
  AlertTriangle,
  TrendingDown,
  Clock,
  CheckCircle2,
  XCircle,
  Settings,
  Volume2,
  VolumeX,
  Trash2,
  Eye,
} from "lucide-react";
import { format, differenceInDays, parseISO } from "date-fns";
import { cn } from "@/lib/utils";

interface PushNotification {
  id: string;
  type: "denial_spike" | "deadline_urgent" | "claim_rejected" | "evv_mismatch" | "revenue_drop";
  title: string;
  message: string;
  severity: "critical" | "warning" | "info";
  timestamp: string;
  read: boolean;
  actionUrl?: string;
}

interface NotificationSettings {
  enabled: boolean;
  denialAlerts: boolean;
  deadlineAlerts: boolean;
  evvAlerts: boolean;
  revenueAlerts: boolean;
  soundEnabled: boolean;
  denialThreshold: number;
}

const defaultSettings: NotificationSettings = {
  enabled: true,
  denialAlerts: true,
  deadlineAlerts: true,
  evvAlerts: true,
  revenueAlerts: true,
  soundEnabled: true,
  denialThreshold: 10,
};

const severityConfig = {
  critical: {
    icon: AlertTriangle,
    bgClass: "bg-destructive/10",
    borderClass: "border-destructive/30",
    textClass: "text-destructive",
    badgeClass: "bg-destructive text-destructive-foreground",
  },
  warning: {
    icon: Clock,
    bgClass: "bg-[hsl(var(--traffic-yellow))]/10",
    borderClass: "border-[hsl(var(--traffic-yellow))]/30",
    textClass: "text-[hsl(var(--traffic-yellow))]",
    badgeClass: "bg-[hsl(var(--traffic-yellow))] text-foreground",
  },
  info: {
    icon: Bell,
    bgClass: "bg-primary/10",
    borderClass: "border-primary/30",
    textClass: "text-primary",
    badgeClass: "bg-primary text-primary-foreground",
  },
};

export function BillingPushNotifications() {
  const { toast } = useToast();
  const [settings, setSettings] = useLocalStorage<NotificationSettings>(
    "billing-notification-settings",
    defaultSettings
  );
  const [notifications, setNotifications] = useLocalStorage<PushNotification[]>(
    "billing-push-notifications",
    []
  );
  const [showSettings, setShowSettings] = useState(false);
  const [claims] = useLocalStorage<any[]>("billing-claims", []);
  const [calendarEvents] = useLocalStorage<any[]>("billing-calendar-events", []);

  // Calculate real-time metrics for alert generation
  const metrics = useMemo(() => {
    const deniedClaims = claims.filter((c) => c.status === "denied");
    const denialRate = claims.length > 0 ? (deniedClaims.length / claims.length) * 100 : 0;

    const today = new Date();
    const urgentDeadlines = calendarEvents.filter((e) => {
      const eventDate = parseISO(e.date);
      const daysUntil = differenceInDays(eventDate, today);
      return daysUntil >= 0 && daysUntil <= 3 && e.urgency === "high";
    });

    return { denialRate, urgentDeadlines, deniedClaims };
  }, [claims, calendarEvents]);

  // Generate notifications based on thresholds
  useEffect(() => {
    if (!settings.enabled) return;

    const newNotifications: PushNotification[] = [];

    // Check denial rate
    if (settings.denialAlerts && metrics.denialRate > settings.denialThreshold) {
      const existingDenialAlert = notifications.find(
        (n) => n.type === "denial_spike" && !n.read
      );
      if (!existingDenialAlert) {
        newNotifications.push({
          id: `denial-${Date.now()}`,
          type: "denial_spike",
          title: "High Denial Rate Alert",
          message: `Your denial rate has reached ${metrics.denialRate.toFixed(1)}%, exceeding the ${settings.denialThreshold}% threshold.`,
          severity: metrics.denialRate > 20 ? "critical" : "warning",
          timestamp: new Date().toISOString(),
          read: false,
          actionUrl: "/billable",
        });
      }
    }

    // Check urgent deadlines
    if (settings.deadlineAlerts && metrics.urgentDeadlines.length > 0) {
      metrics.urgentDeadlines.forEach((deadline) => {
        const existingDeadlineAlert = notifications.find(
          (n) => n.type === "deadline_urgent" && n.message.includes(deadline.title)
        );
        if (!existingDeadlineAlert) {
          const daysUntil = differenceInDays(parseISO(deadline.date), new Date());
          newNotifications.push({
            id: `deadline-${deadline.id}-${Date.now()}`,
            type: "deadline_urgent",
            title: "Urgent Deadline Approaching",
            message: `${deadline.title} is due in ${daysUntil === 0 ? "today" : `${daysUntil} day${daysUntil > 1 ? "s" : ""}`}!`,
            severity: daysUntil === 0 ? "critical" : "warning",
            timestamp: new Date().toISOString(),
            read: false,
            actionUrl: "/billable",
          });
        }
      });
    }

    if (newNotifications.length > 0) {
      setNotifications((prev) => [...newNotifications, ...prev].slice(0, 50));

      if (settings.soundEnabled) {
        // Play notification sound (browser API)
        try {
          const audio = new Audio("/notification.mp3");
          audio.volume = 0.3;
          audio.play().catch(() => {});
        } catch {}
      }

      toast({
        title: "New Billing Alert",
        description: newNotifications[0].message,
        variant: newNotifications[0].severity === "critical" ? "destructive" : "default",
      });
    }
  }, [metrics, settings]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const markAsRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const deleteNotification = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const clearAll = () => {
    setNotifications([]);
    toast({
      title: "Notifications Cleared",
      description: "All notifications have been removed.",
    });
  };

  const updateSetting = <K extends keyof NotificationSettings>(
    key: K,
    value: NotificationSettings[K]
  ) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-xl flex items-center gap-2">
            {unreadCount > 0 ? (
              <BellRing className="h-5 w-5 text-destructive animate-pulse" />
            ) : (
              <Bell className="h-5 w-5 text-muted-foreground" />
            )}
            Push Notifications
            {unreadCount > 0 && (
              <Badge variant="destructive" className="ml-2">
                {unreadCount}
              </Badge>
            )}
          </CardTitle>
          <div className="flex gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowSettings(!showSettings)}
            >
              <Settings className="h-4 w-4" />
            </Button>
            {notifications.length > 0 && (
              <>
                <Button variant="ghost" size="sm" onClick={markAllAsRead}>
                  <Eye className="h-4 w-4 mr-1" />
                  Mark Read
                </Button>
                <Button variant="ghost" size="sm" onClick={clearAll}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {/* Settings Panel */}
        {showSettings && (
          <div className="mb-4 p-4 bg-muted/50 rounded-lg space-y-4">
            <h4 className="font-medium text-sm mb-3">Notification Settings</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex items-center justify-between">
                <Label htmlFor="notifications-enabled" className="text-sm">
                  Enable Notifications
                </Label>
                <Switch
                  id="notifications-enabled"
                  checked={settings.enabled}
                  onCheckedChange={(checked) => updateSetting("enabled", checked)}
                />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="sound-enabled" className="text-sm flex items-center gap-1">
                  {settings.soundEnabled ? (
                    <Volume2 className="h-3 w-3" />
                  ) : (
                    <VolumeX className="h-3 w-3" />
                  )}
                  Sound
                </Label>
                <Switch
                  id="sound-enabled"
                  checked={settings.soundEnabled}
                  onCheckedChange={(checked) => updateSetting("soundEnabled", checked)}
                />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="denial-alerts" className="text-sm flex items-center gap-1">
                  <TrendingDown className="h-3 w-3" />
                  High Denial Alerts
                </Label>
                <Switch
                  id="denial-alerts"
                  checked={settings.denialAlerts}
                  onCheckedChange={(checked) => updateSetting("denialAlerts", checked)}
                />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="deadline-alerts" className="text-sm flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  Deadline Alerts
                </Label>
                <Switch
                  id="deadline-alerts"
                  checked={settings.deadlineAlerts}
                  onCheckedChange={(checked) => updateSetting("deadlineAlerts", checked)}
                />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="evv-alerts" className="text-sm">
                  EVV Mismatch Alerts
                </Label>
                <Switch
                  id="evv-alerts"
                  checked={settings.evvAlerts}
                  onCheckedChange={(checked) => updateSetting("evvAlerts", checked)}
                />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="revenue-alerts" className="text-sm">
                  Revenue Drop Alerts
                </Label>
                <Switch
                  id="revenue-alerts"
                  checked={settings.revenueAlerts}
                  onCheckedChange={(checked) => updateSetting("revenueAlerts", checked)}
                />
              </div>
            </div>
            <Separator />
            <div className="flex items-center gap-4">
              <Label className="text-sm whitespace-nowrap">
                Denial Threshold: {settings.denialThreshold}%
              </Label>
              <input
                type="range"
                min="5"
                max="30"
                value={settings.denialThreshold}
                onChange={(e) => updateSetting("denialThreshold", parseInt(e.target.value))}
                className="flex-1"
              />
            </div>
          </div>
        )}

        {/* Notifications List */}
        {notifications.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Bell className="h-10 w-10 mx-auto mb-3 opacity-50" />
            <p className="font-medium">No notifications yet</p>
            <p className="text-sm">
              You'll be alerted when billing thresholds are exceeded
            </p>
          </div>
        ) : (
          <ScrollArea className="h-[300px]">
            <div className="space-y-2">
              {notifications.map((notification) => {
                const config = severityConfig[notification.severity];
                const Icon = config.icon;
                return (
                  <div
                    key={notification.id}
                    className={cn(
                      "p-3 rounded-lg border flex items-start gap-3 transition-all",
                      notification.read ? "opacity-60" : "",
                      config.bgClass,
                      config.borderClass
                    )}
                  >
                    <div
                      className={cn(
                        "w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0",
                        config.bgClass
                      )}
                    >
                      <Icon className={cn("h-4 w-4", config.textClass)} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-medium text-sm">{notification.title}</p>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {notification.message}
                          </p>
                        </div>
                        <Badge className={cn("text-xs flex-shrink-0", config.badgeClass)}>
                          {notification.severity}
                        </Badge>
                      </div>
                      <div className="flex items-center justify-between mt-2">
                        <span className="text-xs text-muted-foreground">
                          {format(parseISO(notification.timestamp), "MMM d, h:mm a")}
                        </span>
                        <div className="flex gap-1">
                          {!notification.read && (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-6 px-2 text-xs"
                              onClick={() => markAsRead(notification.id)}
                            >
                              <CheckCircle2 className="h-3 w-3 mr-1" />
                              Read
                            </Button>
                          )}
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-6 px-2 text-xs"
                            onClick={() => deleteNotification(notification.id)}
                          >
                            <XCircle className="h-3 w-3" />
                          </Button>
                        </div>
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
