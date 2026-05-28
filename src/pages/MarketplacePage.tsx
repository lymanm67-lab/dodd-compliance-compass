import { useState } from "react";
import { PreviewBanner } from "@/components/common/PreviewBanner";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import {
  Store, Webhook, Key, Code, CheckCircle, ExternalLink,
  Plus, Copy, Eye, EyeOff, RefreshCw, Shield, Puzzle, Zap
} from "lucide-react";
import { DemoDataBadge } from "@/components/DemoDataBadge";
import { LiveDemoToggle, useLiveMode } from "@/components/LiveDemoToggle";


const MARKETPLACE_APPS = [
  { id: "1", name: "QuickBooks Online", category: "Payroll", status: "connected", description: "Sync timesheets and payroll data", logo: "📊" },
  { id: "2", name: "Gusto", category: "Payroll", status: "connected", description: "Employee payroll and benefits", logo: "💰" },
  { id: "3", name: "Sandata", category: "EVV", status: "available", description: "Electronic Visit Verification aggregator", logo: "📍" },
  { id: "4", name: "Therap", category: "EHR", status: "available", description: "Documentation and incident reporting", logo: "📋" },
  { id: "5", name: "CareLogic", category: "EHR", status: "available", description: "Clinical care management system", logo: "🏥" },
  { id: "6", name: "Relias", category: "Training", status: "available", description: "Staff training and compliance LMS", logo: "🎓" },
  { id: "7", name: "DocuSign", category: "Documents", status: "available", description: "Electronic signature platform", logo: "✍️" },
  { id: "8", name: "Stripe", category: "Payments", status: "connected", description: "Payment processing and billing", logo: "💳" },
];

const WEBHOOKS = [
  { id: "1", event: "evv.clock_in", url: "https://api.example.com/webhooks/evv", status: "active", lastTriggered: "2 min ago", successRate: 99.8 },
  { id: "2", event: "payroll.processed", url: "https://api.example.com/webhooks/payroll", status: "active", lastTriggered: "6 hrs ago", successRate: 100 },
  { id: "3", event: "employee.onboarded", url: "https://api.example.com/webhooks/hr", status: "active", lastTriggered: "2 days ago", successRate: 97.5 },
  { id: "4", event: "compliance.alert", url: "https://api.example.com/webhooks/compliance", status: "paused", lastTriggered: "—", successRate: 0 },
];

const API_KEYS = [
  { id: "1", name: "Production API Key", prefix: "fos_live_", created: "Jan 15, 2026", lastUsed: "2 min ago", status: "active" },
  { id: "2", name: "Staging API Key", prefix: "fos_test_", created: "Feb 1, 2026", lastUsed: "3 days ago", status: "active" },
  { id: "3", name: "Legacy Integration Key", prefix: "fos_v1_", created: "Nov 10, 2025", lastUsed: "45 days ago", status: "inactive" },
];

const WEBHOOK_EVENTS = [
  "evv.clock_in", "evv.clock_out", "evv.approved",
  "payroll.run_started", "payroll.processed", "payroll.failed",
  "employee.created", "employee.onboarded", "employee.terminated",
  "compliance.alert", "compliance.cert_expiring", "compliance.audit_ready",
  "billing.claim_submitted", "billing.claim_paid", "billing.claim_denied",
  "schedule.shift_created", "schedule.shift_changed", "schedule.no_show",
];

export default function MarketplacePage() {
  const { liveMode } = useLiveMode("livedemo:marketplace");
  const [activeTab, setActiveTab] = useState("apps");
  const [showKeys, setShowKeys] = useState<Record<string, boolean>>({});

  return (
    <div className="container mx-auto py-6 px-4 space-y-6 max-w-7xl">
      <div className="flex items-center justify-between gap-2 flex-wrap mb-4">
        {!liveMode ? <DemoDataBadge /> : <div />}
        <LiveDemoToggle storageKey="livedemo:marketplace" />
      </div>
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight flex items-center gap-2">
            <Store className="h-7 w-7 text-violet-400" /> Marketplace & API
          </h1>
          <p className="text-muted-foreground mt-1">Third-party apps, webhook registry, and API ecosystem</p>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Connected Apps", value: "3", icon: Puzzle, color: "text-emerald-400" },
          { label: "Active Webhooks", value: "3", icon: Webhook, color: "text-sky-400" },
          { label: "API Keys", value: "2", icon: Key, color: "text-amber-400" },
          { label: "API Calls (24h)", value: "12,847", icon: Zap, color: "text-violet-400" },
        ].map(c => (
          <Card key={c.label}>
            <CardContent className="p-4">
              <div className="flex items-center gap-2 text-sm text-foreground mb-1">
                <c.icon className={`h-4 w-4 ${c.color}`} /> {c.label}
              </div>
              <div className="text-xl font-bold">{c.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <PreviewBanner
        message="Preview – Webhooks and API Keys are not yet available. The public API is on the roadmap."
        storageKey="marketplace-api"
      />

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="apps">App Marketplace</TabsTrigger>
          <TabsTrigger value="docs">API Reference</TabsTrigger>
        </TabsList>

        <TabsContent value="apps" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {MARKETPLACE_APPS.map(app => (
              <Card key={app.id} className="hover:border-primary/40 transition-colors">
                <CardContent className="p-5">
                  <div className="flex items-start gap-4">
                    <div className="text-3xl">{app.logo}</div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-semibold">{app.name}</span>
                        <Badge variant="secondary" className="text-xs">{app.category}</Badge>
                      </div>
                      <p className="text-sm text-foreground mb-3">{app.description}</p>
                      {app.status === "connected" ? (
                        <div className="flex items-center gap-2">
                          <Badge className="bg-emerald-500/20 text-emerald-400"><CheckCircle className="h-3 w-3 mr-1" />Connected</Badge>
                          <Button variant="outline" size="sm">Configure</Button>
                        </div>
                      ) : (
                        <Button size="sm" variant="outline" className="gap-1">
                          <Plus className="h-3 w-3" /> Install
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="webhooks" className="space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="font-semibold">Webhook Registry</h3>
              <p className="text-sm text-foreground">Subscribe to real-time events from FocusOS</p>
            </div>
            <Button className="gap-1"><Plus className="h-4 w-4" /> Add Webhook</Button>
          </div>
          
          {WEBHOOKS.map(wh => (
            <Card key={wh.id}>
              <CardContent className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <code className="text-sm font-mono bg-muted px-2 py-0.5 rounded">{wh.event}</code>
                    <Badge className={wh.status === "active" ? "bg-emerald-500/20 text-emerald-400" : "bg-muted text-muted-foreground"}>
                      {wh.status}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">{wh.url}</p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right text-sm">
                    <p>Last: {wh.lastTriggered}</p>
                    {wh.successRate > 0 && <p className="text-xs text-emerald-400">{wh.successRate}% success</p>}
                  </div>
                  <Switch defaultChecked={wh.status === "active"} />
                </div>
              </CardContent>
            </Card>
          ))}

          <Card>
            <CardHeader><CardTitle className="text-lg">Available Events</CardTitle></CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {WEBHOOK_EVENTS.map(e => (
                  <code key={e} className="text-xs bg-muted px-2 py-1 rounded font-mono">{e}</code>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="api-keys" className="space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="font-semibold">API Keys</h3>
              <p className="text-sm text-foreground">Manage API keys for programmatic access</p>
            </div>
            <Button className="gap-1" onClick={() => toast.success("New API key generated")}><Plus className="h-4 w-4" /> Generate Key</Button>
          </div>

          {API_KEYS.map(key => (
            <Card key={key.id}>
              <CardContent className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div>
                  <p className="font-medium">{key.name}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <code className="text-xs bg-muted px-2 py-0.5 rounded font-mono">
                      {showKeys[key.id] ? `${key.prefix}sk_a1b2c3d4e5f6...` : `${key.prefix}sk_••••••••••••`}
                    </code>
                    <Button variant="ghost" size="sm" className="h-6 w-6 p-0" onClick={() => setShowKeys(prev => ({ ...prev, [key.id]: !prev[key.id] }))}>
                      {showKeys[key.id] ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                    </Button>
                    <Button variant="ghost" size="sm" className="h-6 w-6 p-0" onClick={() => { navigator.clipboard.writeText(`${key.prefix}sk_demo_key`); toast.success("Copied"); }}>
                      <Copy className="h-3 w-3" />
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">Created: {key.created} · Last used: {key.lastUsed}</p>
                </div>
                <Badge className={key.status === "active" ? "bg-emerald-500/20 text-emerald-400" : "bg-muted text-muted-foreground"}>
                  {key.status}
                </Badge>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="docs" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Code className="h-5 w-5 text-violet-400" /> API Reference</CardTitle>
              <CardDescription>RESTful API documentation for FocusOS platform integration</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 rounded-lg bg-muted/30 font-mono text-sm">
                <p className="text-muted-foreground mb-2"># Base URL</p>
                <p>https://api.focusos.com/v1</p>
                <p className="text-muted-foreground mt-4 mb-2"># Authentication</p>
                <p>Authorization: Bearer {"<your_api_key>"}</p>
              </div>
              <div className="space-y-2">
                {[
                  { method: "GET", path: "/employees", desc: "List all employees" },
                  { method: "POST", path: "/payroll/runs", desc: "Create a new payroll run" },
                  { method: "GET", path: "/evv/visits", desc: "List EVV visit records" },
                  { method: "POST", path: "/documents/send", desc: "Send document for e-signature" },
                  { method: "GET", path: "/compliance/certifications", desc: "List certification statuses" },
                  { method: "GET", path: "/billing/claims", desc: "List billing claims" },
                  { method: "POST", path: "/webhooks", desc: "Register a webhook endpoint" },
                  { method: "GET", path: "/reports/generate", desc: "Generate custom report" },
                ].map(ep => (
                  <div key={ep.path} className="flex items-center gap-3 p-2 rounded hover:bg-muted/30">
                    <Badge className={ep.method === "GET" ? "bg-emerald-500/20 text-emerald-400" : "bg-sky-500/20 text-sky-400"} variant="secondary">
                      {ep.method}
                    </Badge>
                    <code className="text-sm font-mono flex-1">{ep.path}</code>
                    <span className="text-sm text-foreground">{ep.desc}</span>
                  </div>
                ))}
              </div>
              <Button variant="outline" className="gap-1">
                <ExternalLink className="h-4 w-4" /> Full API Documentation
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
