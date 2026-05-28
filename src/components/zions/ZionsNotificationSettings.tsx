import { useEffect, useState } from "react";
import { Bell, Settings as SettingsIcon, Save, Mail, User as UserIcon, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetDescription,
  SheetFooter,
} from "@/components/ui/sheet";
import { toast } from "sonner";
import {
  getZionsNotifSettings,
  setZionsNotifSettings,
  type ZionsNotifSettings,
} from "@/lib/zions/notifications";

export function ZionsNotificationSettings() {
  const [open, setOpen] = useState(false);
  const [s, setS] = useState<ZionsNotifSettings>(() => getZionsNotifSettings());

  useEffect(() => {
    if (open) setS(getZionsNotifSettings());
  }, [open]);

  const save = () => {
    setZionsNotifSettings(s);
    toast.success("Notification settings saved");
    setOpen(false);
  };

  const evtLabel = (k: keyof ZionsNotifSettings["events"]) =>
    ({ clockIn: "Clock In", clockOut: "Clock Out", formSubmit: "Form Submissions" }[k]);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="outline" size="sm" className="gap-1">
          <SettingsIcon className="h-4 w-4" />
          <span className="hidden sm:inline">Notifications</span>
        </Button>
      </SheetTrigger>
      <SheetContent className="w-full sm:max-w-md overflow-y-auto">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5" /> Staff Activity Notifications
          </SheetTitle>
          <SheetDescription>
            Pick who gets notified when staff clock in/out or submit forms.
          </SheetDescription>
        </SheetHeader>

        <div className="space-y-6 py-4">
          {/* Primary recipient */}
          <section className="space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <UserIcon className="h-4 w-4" /> Primary recipient
            </div>
            <div>
              <Label className="text-xs">Name</Label>
              <Input
                value={s.primaryName}
                onChange={(e) => setS({ ...s, primaryName: e.target.value })}
              />
            </div>
            <div>
              <Label className="text-xs">Email</Label>
              <Input
                type="email"
                placeholder="devaner@zionscaregivers.com"
                value={s.primaryEmail}
                onChange={(e) => setS({ ...s, primaryEmail: e.target.value })}
              />
            </div>
          </section>

          <Separator />

          {/* Designee */}
          <section className="space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <Mail className="h-4 w-4" /> Designee (optional)
            </div>
            <p className="text-[11px] text-muted-foreground">
              Cover when you're unavailable. Receives the same notifications.
            </p>
            <div>
              <Label className="text-xs">Name</Label>
              <Input
                placeholder="QA Lead, Office Manager, etc."
                value={s.designeeName}
                onChange={(e) => setS({ ...s, designeeName: e.target.value })}
              />
            </div>
            <div>
              <Label className="text-xs">Email</Label>
              <Input
                type="email"
                placeholder="designee@zionscaregivers.com"
                value={s.designeeEmail}
                onChange={(e) => setS({ ...s, designeeEmail: e.target.value })}
              />
            </div>
          </section>

          <Separator />

          {/* Events */}
          <section className="space-y-2">
            <div className="text-sm font-semibold">Notify me when staff…</div>
            {(["clockIn", "clockOut", "formSubmit"] as const).map((k) => (
              <div
                key={k}
                className="flex items-center justify-between rounded-lg border p-3"
              >
                <div className="text-sm">{evtLabel(k)}</div>
                <Switch
                  checked={s.events[k]}
                  onCheckedChange={(v) =>
                    setS({ ...s, events: { ...s.events, [k]: !!v } })
                  }
                />
              </div>
            ))}
          </section>

          <Separator />

          {/* Channels */}
          <section className="space-y-2">
            <div className="text-sm font-semibold">Channels</div>
            <div className="flex items-center justify-between rounded-lg border p-3">
              <div>
                <div className="text-sm">Email</div>
                <div className="text-[11px] text-muted-foreground">
                  Sent to primary + designee
                </div>
              </div>
              <Switch
                checked={s.channels.email}
                onCheckedChange={(v) =>
                  setS({ ...s, channels: { ...s.channels, email: !!v } })
                }
              />
            </div>
            <div className="flex items-center justify-between rounded-lg border p-3">
              <div>
                <div className="text-sm">In-app (bell)</div>
                <div className="text-[11px] text-muted-foreground">
                  Recent activity feed in this portal
                </div>
              </div>
              <Switch
                checked={s.channels.inApp}
                onCheckedChange={(v) =>
                  setS({ ...s, channels: { ...s.channels, inApp: !!v } })
                }
              />
            </div>
          </section>
        </div>

        <SheetFooter>
          <Button onClick={save} className="gap-2">
            <Save className="h-4 w-4" /> Save settings
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
