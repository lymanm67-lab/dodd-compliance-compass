import { useState, useEffect } from "react";
import { Bell, BellOff, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useDODDSubscription } from "@/hooks/useDODDSubscription";
import { useAuth } from "@/hooks/useAuth";
import { Link } from "react-router-dom";

const IMPACT_LEVELS = [
  { value: "critical", label: "Critical", color: "bg-destructive/10 text-destructive" },
  { value: "high", label: "High", color: "bg-orange-500/10 text-orange-700" },
  { value: "medium", label: "Medium", color: "bg-amber-500/10 text-amber-700" },
  { value: "low", label: "Low", color: "bg-emerald-500/10 text-emerald-700" },
];

const COMMON_AREAS = [
  "Certification",
  "Documentation",
  "Medication",
  "Training",
  "ISP",
  "Person-Centered Planning",
  "Reporting",
  "Compliance",
  "Waiver Services",
  "Staffing",
  "Health & Safety",
  "Rights",
];

export function DODDSubscriptionDialog() {
  const { user } = useAuth();
  const { subscription, isLoading, upsertSubscription, deleteSubscription, isUpdating, isDeleting } = useDODDSubscription();
  const [open, setOpen] = useState(false);
  
  const [impactLevels, setImpactLevels] = useState<string[]>([]);
  const [affectedAreas, setAffectedAreas] = useState<string[]>([]);
  const [customArea, setCustomArea] = useState("");
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [notifyAll, setNotifyAll] = useState(false);

  useEffect(() => {
    if (subscription) {
      setImpactLevels(subscription.impact_levels || []);
      setAffectedAreas(subscription.affected_areas || []);
      setEmailNotifications(subscription.email_notifications);
      setNotifyAll(subscription.notify_all);
    }
  }, [subscription]);

  const toggleImpactLevel = (level: string) => {
    setImpactLevels(prev => 
      prev.includes(level) 
        ? prev.filter(l => l !== level)
        : [...prev, level]
    );
  };

  const toggleArea = (area: string) => {
    setAffectedAreas(prev =>
      prev.includes(area)
        ? prev.filter(a => a !== area)
        : [...prev, area]
    );
  };

  const addCustomArea = () => {
    if (customArea.trim() && !affectedAreas.includes(customArea.trim())) {
      setAffectedAreas(prev => [...prev, customArea.trim()]);
      setCustomArea("");
    }
  };

  const handleSave = () => {
    upsertSubscription({
      impact_levels: impactLevels,
      affected_areas: affectedAreas,
      email_notifications: emailNotifications,
      notify_all: notifyAll,
    });
  };

  const handleUnsubscribe = () => {
    deleteSubscription();
    setOpen(false);
  };

  if (!user) {
    return (
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button variant="outline" className="gap-2">
            <Bell className="h-4 w-4" />
            Subscribe
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Sign in Required</DialogTitle>
            <DialogDescription>
              Please sign in to subscribe to DODD change notifications.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-center pt-4">
            <Button asChild>
              <Link to="/auth">Sign In</Link>
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant={subscription ? "default" : "outline"} className="gap-2">
          {subscription ? <Bell className="h-4 w-4" /> : <BellOff className="h-4 w-4" />}
          {subscription ? "Subscribed" : "Subscribe"}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>DODD Change Notifications</DialogTitle>
          <DialogDescription>
            Choose which updates you want to be notified about
          </DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className="py-8 text-center text-muted-foreground">Loading...</div>
        ) : (
          <div className="space-y-6 py-4">
            {/* Notify All Toggle */}
            <div className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
              <div>
                <Label className="font-medium">Notify me of all changes</Label>
                <p className="text-sm text-muted-foreground">
                  Get alerts for every new DODD update
                </p>
              </div>
              <Switch
                checked={notifyAll}
                onCheckedChange={setNotifyAll}
              />
            </div>

            {!notifyAll && (
              <>
                {/* Impact Levels */}
                <div className="space-y-3">
                  <Label className="font-medium">Impact Levels</Label>
                  <p className="text-sm text-muted-foreground">
                    Select which severity levels to monitor
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {IMPACT_LEVELS.map(level => (
                      <Badge
                        key={level.value}
                        variant="outline"
                        className={`cursor-pointer transition-all ${
                          impactLevels.includes(level.value)
                            ? level.color + " border-2"
                            : "opacity-60 hover:opacity-100"
                        }`}
                        onClick={() => toggleImpactLevel(level.value)}
                      >
                        {impactLevels.includes(level.value) && "✓ "}
                        {level.label}
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Affected Areas */}
                <div className="space-y-3">
                  <Label className="font-medium">Affected Areas</Label>
                  <p className="text-sm text-muted-foreground">
                    Select topics you want to track
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {COMMON_AREAS.map(area => (
                      <Badge
                        key={area}
                        variant="outline"
                        className={`cursor-pointer transition-all ${
                          affectedAreas.includes(area)
                            ? "bg-primary/10 text-primary border-primary/30 border-2"
                            : "opacity-60 hover:opacity-100"
                        }`}
                        onClick={() => toggleArea(area)}
                      >
                        {affectedAreas.includes(area) && "✓ "}
                        {area}
                      </Badge>
                    ))}
                  </div>

                  {/* Custom areas */}
                  {affectedAreas.filter(a => !COMMON_AREAS.includes(a)).length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-2 border-t">
                      {affectedAreas.filter(a => !COMMON_AREAS.includes(a)).map(area => (
                        <Badge
                          key={area}
                          variant="secondary"
                          className="gap-1"
                        >
                          {area}
                          <button onClick={() => toggleArea(area)}>
                            <X className="h-3 w-3" />
                          </button>
                        </Badge>
                      ))}
                    </div>
                  )}

                  <div className="flex gap-2">
                    <Input
                      placeholder="Add custom area..."
                      value={customArea}
                      onChange={(e) => setCustomArea(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addCustomArea())}
                    />
                    <Button type="button" variant="outline" onClick={addCustomArea}>
                      Add
                    </Button>
                  </div>
                </div>
              </>
            )}

            {/* Email Toggle */}
            <div className="flex items-center justify-between p-4 rounded-lg border">
              <div>
                <Label className="font-medium">Email Notifications</Label>
                <p className="text-sm text-muted-foreground">
                  Receive alerts via email
                </p>
              </div>
              <Switch
                checked={emailNotifications}
                onCheckedChange={setEmailNotifications}
              />
            </div>

            {/* Summary */}
            {!notifyAll && (impactLevels.length > 0 || affectedAreas.length > 0) && (
              <div className="p-4 rounded-lg bg-muted/30 text-sm">
                <p className="font-medium mb-2">You'll be notified when:</p>
                <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                  {impactLevels.length > 0 && (
                    <li>Changes with {impactLevels.join(", ")} impact</li>
                  )}
                  {affectedAreas.length > 0 && (
                    <li>Changes affecting: {affectedAreas.slice(0, 3).join(", ")}{affectedAreas.length > 3 && ` +${affectedAreas.length - 3} more`}</li>
                  )}
                </ul>
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-2 pt-4 border-t">
              {subscription && (
                <Button
                  variant="ghost"
                  onClick={handleUnsubscribe}
                  disabled={isDeleting}
                  className="text-destructive hover:text-destructive"
                >
                  Unsubscribe
                </Button>
              )}
              <div className="flex-1" />
              <Button variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button 
                onClick={handleSave} 
                disabled={isUpdating || (!notifyAll && impactLevels.length === 0 && affectedAreas.length === 0)}
              >
                {isUpdating ? "Saving..." : "Save Preferences"}
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
