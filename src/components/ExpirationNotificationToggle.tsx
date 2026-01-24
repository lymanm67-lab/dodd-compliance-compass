import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Bell, BellOff, BellRing, Loader2, Info, CheckCircle2 } from "lucide-react";
import { useExpirationNotifications } from "@/hooks/useExpirationNotifications";

export function ExpirationNotificationToggle() {
  const {
    isSupported,
    notificationsEnabled,
    permissionStatus,
    loading,
    requestPermission,
    checkExpirations,
  } = useExpirationNotifications();

  if (!isSupported) {
    return (
      <Card className="border-muted">
        <CardContent className="pt-6">
          <div className="flex items-center gap-3 text-muted-foreground">
            <BellOff className="h-5 w-5" />
            <p className="text-sm">Push notifications are not supported in this browser</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center gap-2">
          <BellRing className="h-5 w-5 text-accent" />
          Expiration Notifications
        </CardTitle>
        <CardDescription>
          Get browser alerts when certifications are expiring
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {permissionStatus === "denied" ? (
          <div className="flex items-start gap-3 p-3 rounded-lg bg-destructive/10 text-destructive">
            <BellOff className="h-5 w-5 mt-0.5" />
            <div>
              <p className="font-medium text-sm">Notifications Blocked</p>
              <p className="text-xs mt-1">
                Please enable notifications in your browser settings to receive alerts.
              </p>
            </div>
          </div>
        ) : notificationsEnabled ? (
          <>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="h-5 w-5 text-[hsl(var(--traffic-green))]" />
                <div>
                  <p className="font-medium text-sm">Notifications Enabled</p>
                  <p className="text-xs text-muted-foreground">
                    You'll receive alerts for expiring certifications
                  </p>
                </div>
              </div>
              <Badge variant="outline" className="text-[hsl(var(--traffic-green))] border-[hsl(var(--traffic-green))]">
                Active
              </Badge>
            </div>

            <div className="pt-3 border-t border-border">
              <div className="flex items-center justify-between">
                <Label htmlFor="auto-check" className="text-sm">
                  Auto-check expirations
                </Label>
                <Switch id="auto-check" checked disabled />
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Automatically checks every hour for items expiring within 7 days
              </p>
            </div>

            <Button 
              variant="outline" 
              className="w-full" 
              onClick={checkExpirations}
              disabled={loading}
            >
              {loading ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Bell className="h-4 w-4 mr-2" />
              )}
              Check Now
            </Button>
          </>
        ) : (
          <>
            <div className="flex items-start gap-3 p-3 rounded-lg bg-muted">
              <Info className="h-5 w-5 text-muted-foreground mt-0.5" />
              <div>
                <p className="text-sm">
                  Enable push notifications to receive alerts when staff certifications 
                  are expiring within 7 days.
                </p>
              </div>
            </div>

            <ul className="text-xs text-muted-foreground space-y-1 ml-4">
              <li>• Alerts for expired certifications</li>
              <li>• Warnings 7 days before expiration</li>
              <li>• Includes both certifications and training</li>
            </ul>

            <Button 
              className="w-full" 
              onClick={requestPermission}
            >
              <Bell className="h-4 w-4 mr-2" />
              Enable Notifications
            </Button>
          </>
        )}
      </CardContent>
    </Card>
  );
}
