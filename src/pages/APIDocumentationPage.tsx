import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowLeft, Code2, Key, Webhook, BookOpen, Copy, CheckCircle2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { toast } from "sonner";

const API_ENDPOINTS = [
  { method: "GET", path: "/api/v1/clients", description: "List all clients", auth: true, tier: "Enterprise" },
  { method: "GET", path: "/api/v1/clients/:id", description: "Get client details", auth: true, tier: "Enterprise" },
  { method: "GET", path: "/api/v1/evv/visits", description: "List EVV visits", auth: true, tier: "Enterprise" },
  { method: "POST", path: "/api/v1/evv/clock-in", description: "Clock in a visit", auth: true, tier: "Enterprise" },
  { method: "POST", path: "/api/v1/evv/clock-out", description: "Clock out a visit", auth: true, tier: "Enterprise" },
  { method: "GET", path: "/api/v1/billing/claims", description: "List billing claims", auth: true, tier: "Enterprise" },
  { method: "POST", path: "/api/v1/billing/claims", description: "Submit a new claim", auth: true, tier: "Enterprise" },
  { method: "GET", path: "/api/v1/compliance/events", description: "List compliance events", auth: true, tier: "Professional" },
  { method: "GET", path: "/api/v1/staff/certifications", description: "List staff certifications", auth: true, tier: "Professional" },
  { method: "GET", path: "/api/v1/reports/financial", description: "Financial summary report", auth: true, tier: "Enterprise" },
  { method: "POST", path: "/api/v1/webhooks", description: "Register a webhook", auth: true, tier: "Enterprise" },
  { method: "DELETE", path: "/api/v1/webhooks/:id", description: "Remove a webhook", auth: true, tier: "Enterprise" },
];

const WEBHOOK_EVENTS = [
  { event: "evv.visit.completed", description: "Fired when a visit is clocked out" },
  { event: "billing.claim.submitted", description: "Fired when a claim is submitted" },
  { event: "billing.claim.paid", description: "Fired when a claim payment is received" },
  { event: "billing.claim.denied", description: "Fired when a claim is denied" },
  { event: "compliance.event.due", description: "Fired 7 days before a compliance deadline" },
  { event: "staff.certification.expiring", description: "Fired 30 days before certification expiry" },
];

const methodColors: Record<string, string> = {
  GET: "bg-blue-500/10 text-blue-700 border-blue-200",
  POST: "bg-green-500/10 text-green-700 border-green-200",
  PUT: "bg-yellow-500/10 text-yellow-700 border-yellow-200",
  DELETE: "bg-red-500/10 text-red-700 border-red-200",
};

export default function APIDocumentationPage() {
  const navigate = useNavigate();
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const copyToClipboard = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    toast.success("Copied to clipboard");
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const exampleCode = `// Authentication
const response = await fetch('https://api.focusos.app/api/v1/evv/visits', {
  headers: {
    'Authorization': 'Bearer YOUR_API_KEY',
    'Content-Type': 'application/json',
  },
});

const data = await response.json();
console.log(data.visits);`;

  const webhookExample = `// Webhook payload example
{
  "event": "evv.visit.completed",
  "timestamp": "2026-03-25T14:30:00Z",
  "data": {
    "visit_id": "uuid-here",
    "staff_name": "Maria Johnson",
    "client_name": "James W.",
    "clock_in": "2026-03-25T07:00:00Z",
    "clock_out": "2026-03-25T15:00:00Z",
    "location": "Community Home A",
    "gps_verified": true
  }
}`;

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex-1">
          <h1 className="text-3xl font-bold tracking-tight">API Documentation</h1>
          <p className="text-muted-foreground">REST API reference for enterprise integrations</p>
        </div>
        <Badge variant="outline" className="text-sm">v1.0 Beta</Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card><CardContent className="pt-6 flex items-center gap-3">
          <Code2 className="h-8 w-8 text-primary" />
          <div><p className="text-2xl font-bold">{API_ENDPOINTS.length}</p><p className="text-xs text-muted-foreground">API Endpoints</p></div>
        </CardContent></Card>
        <Card><CardContent className="pt-6 flex items-center gap-3">
          <Webhook className="h-8 w-8 text-primary" />
          <div><p className="text-2xl font-bold">{WEBHOOK_EVENTS.length}</p><p className="text-xs text-muted-foreground">Webhook Events</p></div>
        </CardContent></Card>
        <Card><CardContent className="pt-6 flex items-center gap-3">
          <Key className="h-8 w-8 text-primary" />
          <div><p className="text-2xl font-bold">Bearer</p><p className="text-xs text-muted-foreground">Auth Method</p></div>
        </CardContent></Card>
      </div>

      <Tabs defaultValue="endpoints">
        <TabsList>
          <TabsTrigger value="endpoints"><Code2 className="h-4 w-4 mr-1" />Endpoints</TabsTrigger>
          <TabsTrigger value="webhooks"><Webhook className="h-4 w-4 mr-1" />Webhooks</TabsTrigger>
          <TabsTrigger value="quickstart"><BookOpen className="h-4 w-4 mr-1" />Quick Start</TabsTrigger>
        </TabsList>

        <TabsContent value="endpoints">
          <Card>
            <CardHeader>
              <CardTitle>API Endpoints</CardTitle>
              <CardDescription>All endpoints require authentication via Bearer token</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              {API_ENDPOINTS.map((ep, i) => (
                <div key={i} className="flex items-center gap-3 p-3 rounded-lg border hover:bg-muted/30 transition-colors group">
                  <Badge className={`${methodColors[ep.method]} font-mono text-xs w-16 justify-center`}>{ep.method}</Badge>
                  <code className="text-sm font-mono flex-1">{ep.path}</code>
                  <span className="text-sm text-muted-foreground hidden md:inline">{ep.description}</span>
                  <Badge variant="outline" className="text-xs">{ep.tier}</Badge>
                  <Button variant="ghost" size="icon" className="opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => copyToClipboard(ep.path, i)}>
                    {copiedIndex === i ? <CheckCircle2 className="h-4 w-4 text-green-600" /> : <Copy className="h-4 w-4" />}
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="webhooks">
          <Card>
            <CardHeader>
              <CardTitle>Webhook Events</CardTitle>
              <CardDescription>Register webhooks to receive real-time notifications</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {WEBHOOK_EVENTS.map((wh, i) => (
                <div key={i} className="flex items-center gap-3 p-3 rounded-lg border">
                  <Badge variant="outline" className="font-mono text-xs">{wh.event}</Badge>
                  <span className="text-sm text-muted-foreground">{wh.description}</span>
                </div>
              ))}
              <div className="mt-6">
                <h3 className="font-semibold mb-2">Example Payload</h3>
                <pre className="bg-muted p-4 rounded-lg text-xs overflow-x-auto font-mono">{webhookExample}</pre>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="quickstart">
          <Card>
            <CardHeader>
              <CardTitle>Quick Start Guide</CardTitle>
              <CardDescription>Get started with the FocusOS API in minutes</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-3">
                <h3 className="font-semibold">1. Get your API Key</h3>
                <p className="text-sm text-muted-foreground">API keys are available on Enterprise tier. Navigate to Settings → API Keys to generate your key.</p>
              </div>
              <div className="space-y-3">
                <h3 className="font-semibold">2. Make your first request</h3>
                <div className="relative">
                  <pre className="bg-muted p-4 rounded-lg text-xs overflow-x-auto font-mono">{exampleCode}</pre>
                  <Button variant="ghost" size="icon" className="absolute top-2 right-2" onClick={() => { navigator.clipboard.writeText(exampleCode); toast.success("Copied!"); }}>
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <div className="space-y-3">
                <h3 className="font-semibold">3. Rate Limits</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3 rounded-lg border">
                    <p className="font-medium">Professional</p>
                    <p className="text-2xl font-bold">100/min</p>
                  </div>
                  <div className="p-3 rounded-lg border">
                    <p className="font-medium">Enterprise</p>
                    <p className="text-2xl font-bold">1000/min</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
