import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Clock, 
  MapPin, 
  AlertTriangle, 
  CheckCircle, 
  XCircle,
  Shield,
  TrendingUp,
  FileText,
  ExternalLink,
  Info,
  Plus,
  Trash2
} from "lucide-react";
import { toast } from "sonner";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface EVVDiscrepancy {
  id: string;
  type: "time" | "location" | "missing" | "mismatch";
  staffName: string;
  clientName: string;
  serviceDate: string;
  description: string;
  resolved: boolean;
  addedAt: string;
}

const discrepancyTypes = {
  time: { label: "Time Mismatch", icon: Clock, color: "text-amber-600", bg: "bg-amber-100 dark:bg-amber-900/30" },
  location: { label: "Location Issue", icon: MapPin, color: "text-blue-600", bg: "bg-blue-100 dark:bg-blue-900/30" },
  missing: { label: "Missing Entry", icon: XCircle, color: "text-destructive", bg: "bg-destructive/10" },
  mismatch: { label: "Claim Mismatch", icon: AlertTriangle, color: "text-orange-600", bg: "bg-orange-100 dark:bg-orange-900/30" },
};

const evvResources = [
  {
    title: "Ohio EVV Requirements Overview",
    url: "https://dodd.ohio.gov/search/?search_query=EVV",
    description: "Complete guide to Electronic Visit Verification requirements",
  },
  {
    title: "Approved EVV Vendors",
    url: "https://dodd.ohio.gov/search/?search_query=EVV+vendor",
    description: "List of approved EVV system vendors in Ohio",
  },
  {
    title: "EVV Compliance Checklist",
    url: "https://dodd.ohio.gov/search/?search_query=EVV+compliance",
    description: "Ensure your EVV practices meet state requirements",
  },
  {
    title: "EVV Exception Requests",
    url: "https://dodd.ohio.gov/search/?search_query=EVV+exception",
    description: "When and how to request EVV exemptions",
  },
];

export function EVVComplianceTracker() {
  const [discrepancies, setDiscrepancies] = useLocalStorage<EVVDiscrepancy[]>("evv-discrepancies", []);
  const [showResolved, setShowResolved] = useState(false);
  const [newDiscrepancy, setNewDiscrepancy] = useState({
    type: "time" as EVVDiscrepancy["type"],
    staffName: "",
    clientName: "",
    serviceDate: "",
    description: "",
  });

  const addDiscrepancy = () => {
    if (!newDiscrepancy.staffName || !newDiscrepancy.serviceDate) {
      toast.error("Please fill in required fields");
      return;
    }

    const discrepancy: EVVDiscrepancy = {
      id: crypto.randomUUID(),
      ...newDiscrepancy,
      resolved: false,
      addedAt: new Date().toISOString(),
    };

    setDiscrepancies([discrepancy, ...discrepancies]);
    setNewDiscrepancy({
      type: "time",
      staffName: "",
      clientName: "",
      serviceDate: "",
      description: "",
    });
    toast.success("Discrepancy logged");
  };

  const toggleResolved = (id: string) => {
    setDiscrepancies(discrepancies.map(d => 
      d.id === id ? { ...d, resolved: !d.resolved } : d
    ));
    toast.success("Status updated");
  };

  const deleteDiscrepancy = (id: string) => {
    setDiscrepancies(discrepancies.filter(d => d.id !== id));
    toast.success("Discrepancy removed");
  };

  const filteredDiscrepancies = showResolved 
    ? discrepancies 
    : discrepancies.filter(d => !d.resolved);

  const stats = {
    total: discrepancies.length,
    resolved: discrepancies.filter(d => d.resolved).length,
    pending: discrepancies.filter(d => !d.resolved).length,
    complianceRate: discrepancies.length > 0 
      ? Math.round((discrepancies.filter(d => d.resolved).length / discrepancies.length) * 100)
      : 100,
  };

  return (
    <Card className="border-blue-500/20">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2">
          <Shield className="w-5 h-5 text-blue-600" />
          EVV Compliance Tracker
        </CardTitle>
        <CardDescription>
          Track and resolve Electronic Visit Verification discrepancies
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Stats Overview */}
        <div className="grid grid-cols-4 gap-3">
          <div className="text-center p-3 rounded-lg bg-muted/50">
            <p className="text-2xl font-bold">{stats.total}</p>
            <p className="text-xs text-muted-foreground">Total Logged</p>
          </div>
          <div className="text-center p-3 rounded-lg bg-destructive/10">
            <p className="text-2xl font-bold text-destructive">{stats.pending}</p>
            <p className="text-xs text-muted-foreground">Pending</p>
          </div>
          <div className="text-center p-3 rounded-lg bg-green-500/10">
            <p className="text-2xl font-bold text-green-600">{stats.resolved}</p>
            <p className="text-xs text-muted-foreground">Resolved</p>
          </div>
          <div className="text-center p-3 rounded-lg bg-blue-500/10 border border-blue-500/20">
            <p className="text-2xl font-bold text-blue-600">{stats.complianceRate}%</p>
            <p className="text-xs text-muted-foreground">Resolved Rate</p>
          </div>
        </div>

        {/* Compliance Progress */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-muted-foreground" />
              Resolution Progress
            </span>
            <span className="font-medium">{stats.resolved}/{stats.total}</span>
          </div>
          <Progress value={stats.complianceRate} className="h-2" />
        </div>

        <Tabs defaultValue="tracker" className="space-y-4">
          <TabsList className="flex flex-wrap h-auto gap-1 w-full sm:grid sm:grid-cols-3">
            <TabsTrigger value="tracker" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[70px] gap-1">
              <AlertTriangle className="w-3 h-3" />
              Issues
            </TabsTrigger>
            <TabsTrigger value="add" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[70px] gap-1">
              <Plus className="w-3 h-3" />
              New
            </TabsTrigger>
            <TabsTrigger value="resources" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[70px] gap-1">
              <FileText className="w-3 h-3" />
              Help
            </TabsTrigger>
          </TabsList>

          {/* Discrepancy List */}
          <TabsContent value="tracker" className="space-y-4">
            <div className="flex items-center justify-between">
              <Label className="flex items-center gap-2 text-sm">
                <Switch 
                  checked={showResolved} 
                  onCheckedChange={setShowResolved}
                  className="scale-75"
                />
                Show resolved
              </Label>
              <Badge variant="outline">
                {filteredDiscrepancies.length} items
              </Badge>
            </div>

            {filteredDiscrepancies.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <CheckCircle className="w-12 h-12 mx-auto mb-3 text-green-500" />
                <p className="font-medium">No pending discrepancies!</p>
                <p className="text-sm">Great work keeping EVV records aligned.</p>
              </div>
            ) : (
              <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2">
                {filteredDiscrepancies.map((d) => {
                  const typeConfig = discrepancyTypes[d.type];
                  const TypeIcon = typeConfig.icon;
                  
                  return (
                    <div 
                      key={d.id} 
                      className={`p-3 rounded-lg border ${d.resolved ? 'bg-muted/30 opacity-60' : 'bg-card'}`}
                    >
                      <div className="flex items-start gap-3">
                        <div className={`p-1.5 rounded-full ${typeConfig.bg} flex-shrink-0`}>
                          <TypeIcon className={`w-4 h-4 ${typeConfig.color}`} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap mb-1">
                            <Badge variant="secondary" className="text-xs">
                              {typeConfig.label}
                            </Badge>
                            <span className="text-xs text-muted-foreground">
                              {new Date(d.serviceDate).toLocaleDateString()}
                            </span>
                          </div>
                          <p className="text-sm font-medium">
                            {d.staffName} {d.clientName && `→ ${d.clientName}`}
                          </p>
                          {d.description && (
                            <p className="text-xs text-muted-foreground mt-1">{d.description}</p>
                          )}
                        </div>
                        <div className="flex gap-1 flex-shrink-0">
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8"
                                onClick={() => toggleResolved(d.id)}
                              >
                                {d.resolved ? (
                                  <XCircle className="w-4 h-4 text-muted-foreground" />
                                ) : (
                                  <CheckCircle className="w-4 h-4 text-green-600" />
                                )}
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>{d.resolved ? "Mark Unresolved" : "Mark Resolved"}</p>
                            </TooltipContent>
                          </Tooltip>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-destructive"
                                onClick={() => deleteDiscrepancy(d.id)}
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>Delete</p>
                            </TooltipContent>
                          </Tooltip>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </TabsContent>

          {/* Add New Discrepancy */}
          <TabsContent value="add" className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="type">Type</Label>
                <select
                  id="type"
                  value={newDiscrepancy.type}
                  onChange={(e) => setNewDiscrepancy({ ...newDiscrepancy, type: e.target.value as EVVDiscrepancy["type"] })}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  {Object.entries(discrepancyTypes).map(([key, config]) => (
                    <option key={key} value={key}>{config.label}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="serviceDate">Service Date *</Label>
                <Input
                  id="serviceDate"
                  type="date"
                  value={newDiscrepancy.serviceDate}
                  onChange={(e) => setNewDiscrepancy({ ...newDiscrepancy, serviceDate: e.target.value })}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="staffName">Staff Name *</Label>
                <Input
                  id="staffName"
                  placeholder="e.g. John Smith"
                  value={newDiscrepancy.staffName}
                  onChange={(e) => setNewDiscrepancy({ ...newDiscrepancy, staffName: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="clientName">Client (Optional)</Label>
                <Input
                  id="clientName"
                  placeholder="e.g. Jane Doe"
                  value={newDiscrepancy.clientName}
                  onChange={(e) => setNewDiscrepancy({ ...newDiscrepancy, clientName: e.target.value })}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Input
                id="description"
                placeholder="Brief description of the discrepancy..."
                value={newDiscrepancy.description}
                onChange={(e) => setNewDiscrepancy({ ...newDiscrepancy, description: e.target.value })}
              />
            </div>
            <Button onClick={addDiscrepancy} className="w-full gap-2">
              <Plus className="w-4 h-4" />
              Log Discrepancy
            </Button>
          </TabsContent>

          {/* Resources */}
          <TabsContent value="resources" className="space-y-3">
            {evvResources.map((resource, idx) => (
              <a
                key={idx}
                href={resource.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-3 p-3 rounded-lg border bg-card hover:bg-muted/50 transition-colors group"
              >
                <div className="p-1.5 rounded-lg bg-blue-500/10 text-blue-600 group-hover:bg-blue-500 group-hover:text-white transition-colors">
                  <FileText className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-medium">{resource.title}</h4>
                  <p className="text-xs text-muted-foreground">{resource.description}</p>
                </div>
                <ExternalLink className="w-4 h-4 text-muted-foreground group-hover:text-blue-600 flex-shrink-0" />
              </a>
            ))}

            <div className="p-3 rounded-lg bg-muted/50 border mt-4">
              <div className="flex items-start gap-2">
                <Info className="w-4 h-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                <p className="text-xs text-muted-foreground">
                  EVV discrepancies can lead to claim denials and audits. 
                  Run EVV reports weekly and resolve issues before submitting claims.
                </p>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
