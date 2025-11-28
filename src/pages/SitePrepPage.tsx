import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Layout } from "@/components/Layout";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { SitePrepPDFExport } from "@/components/SitePrepPDFExport";
import {
  SitePrepItemState,
  SitePrepStatus,
  sitePrepItems,
  complianceDomains,
} from "@/complianceModels";
import {
  CheckCircle2,
  Circle,
  Clock,
  RotateCcw,
  Building2,
  Shield,
  Users,
  Crown,
  Star,
} from "lucide-react";
import { cn } from "@/lib/utils";

const domainIcons: Record<string, React.ElementType> = {
  structure: Building2,
  compliance: Shield,
  accountability: Users,
  leadership: Crown,
  excellence: Star,
};

const statusConfig: Record<SitePrepStatus, { label: string; icon: React.ElementType; color: string }> = {
  not_started: { label: "Not Started", icon: Circle, color: "text-muted-foreground" },
  in_progress: { label: "In Progress", icon: Clock, color: "text-traffic-yellow" },
  done: { label: "Done", icon: CheckCircle2, color: "text-traffic-green" },
};

export default function SitePrepPage() {
  const [itemStates, setItemStates] = useLocalStorage<SitePrepItemState[]>("sitePrepStates", []);
  const [activeTab, setActiveTab] = useState("all");

  const getItemStatus = (itemId: string): SitePrepStatus => {
    const state = itemStates.find(s => s.itemId === itemId);
    return state?.status || "not_started";
  };

  const cycleStatus = (itemId: string) => {
    const currentStatus = getItemStatus(itemId);
    const nextStatus: SitePrepStatus = 
      currentStatus === "not_started" ? "in_progress" :
      currentStatus === "in_progress" ? "done" : "not_started";

    setItemStates(prev => {
      const existing = prev.find(s => s.itemId === itemId);
      if (existing) {
        return prev.map(s => s.itemId === itemId ? { ...s, status: nextStatus } : s);
      }
      return [...prev, { itemId, status: nextStatus }];
    });
  };

  const resetAll = () => {
    if (confirm("Reset all checklist items? This cannot be undone.")) {
      setItemStates([]);
    }
  };

  const stats = useMemo(() => {
    const completed = itemStates.filter(s => s.status === "done").length;
    const inProgress = itemStates.filter(s => s.status === "in_progress").length;
    const total = sitePrepItems.length;
    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { completed, inProgress, total, percentage };
  }, [itemStates]);

  const domainStats = useMemo(() => {
    return complianceDomains.map(domain => {
      const domainItems = sitePrepItems.filter(item => item.domainId === domain.id);
      const completed = domainItems.filter(item => getItemStatus(item.id) === "done").length;
      const percentage = domainItems.length > 0 ? Math.round((completed / domainItems.length) * 100) : 0;
      return { ...domain, total: domainItems.length, completed, percentage };
    });
  }, [itemStates]);

  const filteredItems = useMemo(() => {
    if (activeTab === "all") return sitePrepItems;
    return sitePrepItems.filter(item => item.domainId === activeTab);
  }, [activeTab]);

  return (
    <Layout>
      <div className="py-6 px-4">
        <div className="container mx-auto max-w-4xl">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h1 className="text-3xl font-display font-bold text-foreground">
                Site Visit Prep
              </h1>
              <p className="text-muted-foreground mt-1">
                Prepare for your next DODD survey or audit
              </p>
            </div>
            <div className="flex gap-2">
              <SitePrepPDFExport states={itemStates} />
              <Button variant="outline" onClick={resetAll}>
                <RotateCcw className="h-4 w-4 mr-2" />
                Reset
              </Button>
            </div>
          </div>

          {/* Risk Framing Note */}
          <Card className="mb-6 bg-navy/5 border-navy/20">
            <CardContent className="py-4">
              <p className="text-sm text-muted-foreground">
                <strong className="text-foreground">Not just a checklist:</strong> Each incomplete item represents 
                potential risk — to your certification, your finances, or your team's wellbeing. 
                Completing these items reduces your chances of being cited and increases confidence for your next survey.
              </p>
            </CardContent>
          </Card>

          {/* Progress Overview */}
          <Card className="mb-6">
            <CardContent className="py-6">
              <div className="flex items-center gap-4 mb-4">
                <Progress value={stats.percentage} className="flex-1 h-4" />
                <span className="text-3xl font-bold text-foreground">
                  {stats.percentage}%
                </span>
              </div>
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <p className="text-2xl font-bold text-traffic-green">{stats.completed}</p>
                  <p className="text-sm text-muted-foreground">Completed</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-traffic-yellow">{stats.inProgress}</p>
                  <p className="text-sm text-muted-foreground">In Progress</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-muted-foreground">{stats.total - stats.completed - stats.inProgress}</p>
                  <p className="text-sm text-muted-foreground">Remaining</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Domain Progress */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-6">
            {domainStats.map(domain => {
              const Icon = domainIcons[domain.id] || Shield;
              return (
                <Card 
                  key={domain.id}
                  className={cn(
                    "cursor-pointer transition-all hover:shadow-md",
                    activeTab === domain.id && "ring-2 ring-gold"
                  )}
                  onClick={() => setActiveTab(domain.id)}
                >
                  <CardContent className="p-3 text-center">
                    <Icon className="h-5 w-5 mx-auto mb-1 text-navy" />
                    <p className="text-xs font-medium truncate">{domain.name}</p>
                    <p className="text-lg font-bold text-foreground">{domain.percentage}%</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Tabs */}
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="mb-4 flex-wrap h-auto">
              <TabsTrigger value="all">All Items</TabsTrigger>
              {complianceDomains.map(domain => (
                <TabsTrigger key={domain.id} value={domain.id}>
                  {domain.name}
                </TabsTrigger>
              ))}
            </TabsList>

            <TabsContent value={activeTab}>
              <Card>
                <CardContent className="p-4">
                  <div className="space-y-2">
                    {filteredItems.map(item => {
                      const status = getItemStatus(item.id);
                      const config = statusConfig[status];
                      const StatusIcon = config.icon;
                      const domain = complianceDomains.find(d => d.id === item.domainId);

                      return (
                        <div
                          key={item.id}
                          className={cn(
                            "flex items-start gap-3 p-3 rounded-lg cursor-pointer transition-all",
                            status === "done" ? "bg-traffic-green/10" :
                            status === "in_progress" ? "bg-traffic-yellow/10" :
                            "bg-muted/50 hover:bg-muted"
                          )}
                          onClick={() => cycleStatus(item.id)}
                        >
                          <StatusIcon className={cn("h-5 w-5 mt-0.5 flex-shrink-0", config.color)} />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <p className={cn(
                                "font-medium",
                                status === "done" && "line-through text-muted-foreground"
                              )}>
                                {item.text}
                              </p>
                              {activeTab === "all" && domain && (
                                <Badge variant="secondary" className="text-xs">
                                  {domain.name}
                                </Badge>
                              )}
                            </div>
                            {item.hint && (
                              <p className="text-sm text-muted-foreground mt-0.5">{item.hint}</p>
                            )}
                          </div>
                          <Badge variant="outline" className={cn("flex-shrink-0 text-xs", config.color)}>
                            {config.label}
                          </Badge>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>

          {/* Instructions */}
          <p className="text-sm text-muted-foreground text-center mt-4">
            Click any item to cycle through: Not Started → In Progress → Done
          </p>
        </div>
      </div>
    </Layout>
  );
}
