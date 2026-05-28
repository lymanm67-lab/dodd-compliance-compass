import { useState } from "react";
import { AppLayout } from "@/components/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Network, Search, Users, Mail, Phone, MapPin, ChevronDown, ChevronRight } from "lucide-react";
import { DemoDataBadge } from "@/components/DemoDataBadge";
import { LiveDemoToggle, useLiveMode } from "@/components/LiveDemoToggle";

interface OrgNode {
  id: string;
  name: string;
  title: string;
  department: string;
  email: string;
  phone: string;
  location: string;
  reports: OrgNode[];
}

const orgData: OrgNode = {
  id: "1", name: "Sarah Johnson", title: "Agency Owner / CEO", department: "Executive", email: "sarah@agency.com", phone: "(614) 555-0100", location: "Columbus HQ",
  reports: [
    {
      id: "2", name: "Maria Gonzalez", title: "DSP Lead", department: "Direct Care", email: "maria@agency.com", phone: "(614) 555-0101", location: "Columbus HQ",
      reports: [
        { id: "4", name: "James Williams", title: "DSP", department: "Direct Care", email: "james@agency.com", phone: "(614) 555-0102", location: "Columbus HQ", reports: [] },
        { id: "5", name: "David Chen", title: "DSP", department: "Direct Care", email: "david@agency.com", phone: "(614) 555-0104", location: "Columbus HQ", reports: [] },
      ],
    },
    {
      id: "3", name: "Aisha Patel", title: "QA / Compliance Lead", department: "Administration", email: "aisha@agency.com", phone: "(614) 555-0103", location: "Cleveland Office",
      reports: [
        { id: "7", name: "Rachel Kim", title: "Compliance Analyst", department: "Administration", email: "rachel@agency.com", phone: "(614) 555-0107", location: "Cleveland Office", reports: [] },
      ],
    },
    {
      id: "6", name: "Lisa Thompson", title: "Billing Specialist", department: "Finance", email: "lisa@agency.com", phone: "(614) 555-0105", location: "Columbus HQ",
      reports: [],
    },
  ],
};

function flattenOrg(node: OrgNode): OrgNode[] {
  return [node, ...node.reports.flatMap(flattenOrg)];
}

function OrgTreeNode({ node, depth = 0 }: { node: OrgNode; depth?: number }) {
  const [expanded, setExpanded] = useState(true);
  const hasReports = node.reports.length > 0;

  return (
    <div className={depth > 0 ? "ml-6 border-l border-border pl-4" : ""}>
      <div className="flex items-center gap-2 py-2">
        {hasReports ? (
          <button onClick={() => setExpanded(!expanded)} className="text-muted-foreground hover:text-foreground">
            {expanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
          </button>
        ) : <div className="w-4" />}
        <Card className="bg-card border-border flex-1 hover:border-primary/50 transition-colors">
          <CardContent className="p-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                <span className="text-sm font-bold text-primary">{node.name.split(" ").map(n => n[0]).join("")}</span>
              </div>
              <div>
                <p className="font-medium text-foreground text-sm">{node.name}</p>
                <p className="text-xs text-muted-foreground">{node.title}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="text-xs">{node.department}</Badge>
              {hasReports && <Badge variant="secondary" className="text-xs">{node.reports.length} reports</Badge>}
            </div>
          </CardContent>
        </Card>
      </div>
      {expanded && node.reports.map(child => (
        <OrgTreeNode key={child.id} node={child} depth={depth + 1} />
      ))}
    </div>
  );
}

export default function OrgChartPage() {
  const { liveMode, setLiveMode } = useLiveMode("livedemo:org-chart");
  const [search, setSearch] = useState("");
  const allEmployees = liveMode ? [] : flattenOrg(orgData);
  const filtered = allEmployees.filter(e =>
    `${e.name} ${e.title} ${e.department} ${e.email}`.toLowerCase().includes(search.toLowerCase())
  );

  const departments = [...new Set(allEmployees.map(e => e.department))];

  return (
    <AppLayout>
      <div className="container mx-auto p-4 md:p-6 space-y-6 max-w-7xl">
        {!liveMode && <DemoDataBadge className="mb-2" />}
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-foreground flex items-center gap-2">
              <Network className="h-7 w-7 text-indigo-400" />
              Org Chart & Directory
            </h1>
            <p className="text-muted-foreground mt-1">Visual reporting hierarchy & searchable staff directory</p>
          </div>
          <LiveDemoToggle storageKey="livedemo:org-chart" value={liveMode} onChange={setLiveMode} />
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "Total Staff", value: allEmployees.length, color: "text-primary" },
            { label: "Departments", value: departments.length, color: "text-violet-400" },
            { label: "Locations", value: [...new Set(allEmployees.map(e => e.location))].length, color: "text-sky-400" },
            { label: "Direct Reports (Avg)", value: "2.3", color: "text-amber-400" },
          ].map(s => (
            <Card key={s.label} className="bg-card border-border">
              <CardContent className="p-4">
                <p className="text-sm text-foreground">{s.label}</p>
                <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <Tabs defaultValue="chart">
          <TabsList>
            <TabsTrigger value="chart">Org Chart</TabsTrigger>
            <TabsTrigger value="directory">Staff Directory</TabsTrigger>
          </TabsList>

          <TabsContent value="chart" className="mt-4">
            <Card className="bg-card border-border">
              <CardContent className="p-4">
                {liveMode ? (
                  <p className="text-sm text-muted-foreground p-6 text-center">No org chart yet. Add employees in Employee Records to build your hierarchy.</p>
                ) : (
                  <OrgTreeNode node={orgData} />
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="directory" className="mt-4 space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search staff by name, title, department..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtered.map(emp => (
                <Card key={emp.id} className="bg-card border-border hover:border-primary/50 transition-colors">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                        <span className="text-lg font-bold text-primary">{emp.name.split(" ").map(n => n[0]).join("")}</span>
                      </div>
                      <div>
                        <p className="font-semibold text-foreground">{emp.name}</p>
                        <p className="text-sm text-foreground">{emp.title}</p>
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2 text-sm text-foreground">
                        <Users className="h-3.5 w-3.5" />{emp.department}
                      </div>
                      <div className="flex items-center gap-2 text-sm text-foreground">
                        <Mail className="h-3.5 w-3.5" />{emp.email}
                      </div>
                      <div className="flex items-center gap-2 text-sm text-foreground">
                        <Phone className="h-3.5 w-3.5" />{emp.phone}
                      </div>
                      <div className="flex items-center gap-2 text-sm text-foreground">
                        <MapPin className="h-3.5 w-3.5" />{emp.location}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </AppLayout>
  );
}
