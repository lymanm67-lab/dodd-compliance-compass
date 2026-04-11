import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Progress } from "@/components/ui/progress";
import {
  Smartphone, Bell, WifiOff, MapPin, CheckCircle, Clock,
  Shield, Fingerprint, Battery, Download, Settings, Gauge
} from "lucide-react";

export default function NativeMobilePage() {
  return (
    <div className="container mx-auto py-6 px-4 space-y-6 max-w-5xl">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight flex items-center gap-2">
          <Smartphone className="h-7 w-7 text-sky-400" /> Native Mobile App
        </h1>
        <p className="text-muted-foreground mt-1">Push notifications, offline EVV, biometric login & GPS verification</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "App Version", value: "2.4.1", icon: Smartphone, color: "text-sky-400" },
          { label: "Offline Queue", value: "0 pending", icon: WifiOff, color: "text-emerald-400" },
          { label: "Push Status", value: "Active", icon: Bell, color: "text-amber-400" },
          { label: "GPS Accuracy", value: "±3m", icon: MapPin, color: "text-violet-400" },
        ].map(c => (
          <Card key={c.label}>
            <CardContent className="p-4">
              <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                <c.icon className={`h-4 w-4 ${c.color}`} /> {c.label}
              </div>
              <div className="text-xl font-bold">{c.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Push Notifications */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Bell className="h-5 w-5 text-amber-400" /> Push Notification Preferences</CardTitle>
          <CardDescription>Manage what notifications you receive on your mobile device</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {[
            { label: "Shift Reminders", desc: "Get notified 30 min before each scheduled shift", enabled: true },
            { label: "Clock-In/Out Alerts", desc: "Reminders to clock in at service start and end", enabled: true },
            { label: "Compliance Deadlines", desc: "Alerts for upcoming certification expirations", enabled: true },
            { label: "Payroll Processed", desc: "Notification when your pay stub is available", enabled: true },
            { label: "PTO Approval", desc: "Updates when time-off requests are approved/denied", enabled: true },
            { label: "Schedule Changes", desc: "Alerts for shift swaps and schedule updates", enabled: false },
            { label: "Training Due", desc: "Reminders for required training completions", enabled: true },
            { label: "Incident Reports", desc: "Alerts when new incidents require your attention", enabled: false },
          ].map(n => (
            <div key={n.label} className="flex items-center justify-between">
              <div>
                <p className="font-medium text-sm">{n.label}</p>
                <p className="text-xs text-muted-foreground">{n.desc}</p>
              </div>
              <Switch defaultChecked={n.enabled} />
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Offline EVV */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><WifiOff className="h-5 w-5 text-slate-400" /> Offline EVV</CardTitle>
          <CardDescription>Electronic Visit Verification works without internet — syncs when connected</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-lg bg-muted/30">
              <p className="text-sm text-muted-foreground mb-1">Cached Clients</p>
              <p className="text-2xl font-bold text-sky-400">12</p>
              <p className="text-xs text-muted-foreground">Last updated: 2 min ago</p>
            </div>
            <div className="p-4 rounded-lg bg-muted/30">
              <p className="text-sm text-muted-foreground mb-1">Cached Service Codes</p>
              <p className="text-2xl font-bold text-emerald-400">24</p>
              <p className="text-xs text-muted-foreground">All codes cached</p>
            </div>
            <div className="p-4 rounded-lg bg-muted/30">
              <p className="text-sm text-muted-foreground mb-1">Offline Storage</p>
              <p className="text-2xl font-bold text-amber-400">4.2 MB</p>
              <Progress value={8} className="h-2 mt-1" />
              <p className="text-xs text-muted-foreground">of 50 MB limit</p>
            </div>
          </div>
          <div className="flex items-center justify-between">
            <div><p className="font-medium text-sm">Auto-sync on reconnect</p><p className="text-xs text-muted-foreground">Automatically upload queued visits when internet is restored</p></div>
            <Switch defaultChecked />
          </div>
          <div className="flex items-center justify-between">
            <div><p className="font-medium text-sm">GPS capture in offline mode</p><p className="text-xs text-muted-foreground">Record GPS coordinates even when offline (syncs later)</p></div>
            <Switch defaultChecked />
          </div>
        </CardContent>
      </Card>

      {/* Security & Biometrics */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Shield className="h-5 w-5 text-emerald-400" /> Security & Biometrics</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {[
            { label: "Biometric Login (Face ID / Fingerprint)", desc: "Use biometrics instead of password", icon: Fingerprint, enabled: true },
            { label: "Auto-lock after 5 minutes", desc: "Lock app when inactive for security", icon: Clock, enabled: true },
            { label: "Require PIN for payroll access", desc: "Extra security layer for sensitive data", icon: Shield, enabled: false },
          ].map(s => (
            <div key={s.label} className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <s.icon className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="font-medium text-sm">{s.label}</p>
                  <p className="text-xs text-muted-foreground">{s.desc}</p>
                </div>
              </div>
              <Switch defaultChecked={s.enabled} />
            </div>
          ))}
        </CardContent>
      </Card>

      {/* App Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Gauge className="h-5 w-5 text-violet-400" /> App Status</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: "iOS", value: "Available", status: "live" },
              { label: "Android", value: "Available", status: "live" },
              { label: "Last Update", value: "Apr 8, 2026", status: "info" },
              { label: "Rating", value: "4.8 ★", status: "info" },
            ].map(s => (
              <div key={s.label} className="p-3 rounded-lg bg-muted/30 text-center">
                <p className="text-xs text-muted-foreground">{s.label}</p>
                <p className="font-semibold mt-1">{s.value}</p>
                {s.status === "live" && <Badge className="bg-emerald-500/20 text-emerald-400 text-xs mt-1">Live</Badge>}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
