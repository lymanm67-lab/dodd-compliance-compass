import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { 
  MapPin, Plus, CheckCircle2, Clock, AlertCircle, 
  Building2, Phone, Mail, Trash2, ChevronDown, ChevronUp 
} from "lucide-react";
import { InPageUpgradeCTA } from "@/components/InPageUpgradeCTA";
import { useSubscription } from "@/hooks/useSubscription";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";

type ApplicationStage = "research" | "contacted" | "application_sent" | "under_review" | "interview" | "approved";

interface CountyApplication {
  id: string;
  countyName: string;
  stage: ApplicationStage;
  contactName?: string;
  contactEmail?: string;
  contactPhone?: string;
  notes?: string;
  startedAt: string;
  updatedAt: string;
}

const STAGES: { id: ApplicationStage; label: string; color: string; days: number }[] = [
  { id: "research", label: "Research", color: "bg-slate-500", days: 7 },
  { id: "contacted", label: "Contacted", color: "bg-blue-500", days: 14 },
  { id: "application_sent", label: "Application Sent", color: "bg-amber-500", days: 21 },
  { id: "under_review", label: "Under Review", color: "bg-purple-500", days: 45 },
  { id: "interview", label: "Interview", color: "bg-indigo-500", days: 60 },
  { id: "approved", label: "Approved", color: "bg-green-500", days: 0 },
];

const LOCAL_STORAGE_KEY = "county-board-applications";

export function CountyBoardTracker() {
  const { hasFeatureAccess } = useSubscription();
  const hasAccess = hasFeatureAccess("county_board_tracker");

  const [applications, setApplications] = useState<CountyApplication[]>([]);
  const [newCounty, setNewCounty] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Load from localStorage
  useEffect(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (saved) {
      try {
        setApplications(JSON.parse(saved));
      } catch (e) {
        console.error("Error loading county applications:", e);
      }
    }
  }, []);

  // Save to localStorage
  useEffect(() => {
    if (applications.length > 0) {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(applications));
    }
  }, [applications]);

  const addApplication = () => {
    if (!newCounty.trim()) return;
    
    const app: CountyApplication = {
      id: crypto.randomUUID(),
      countyName: newCounty.trim(),
      stage: "research",
      startedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    setApplications(prev => [...prev, app]);
    setNewCounty("");
  };

  const updateStage = (id: string, stage: ApplicationStage) => {
    setApplications(prev => 
      prev.map(app => 
        app.id === id 
          ? { ...app, stage, updatedAt: new Date().toISOString() }
          : app
      )
    );
  };

  const updateContact = (id: string, field: string, value: string) => {
    setApplications(prev => 
      prev.map(app => 
        app.id === id 
          ? { ...app, [field]: value, updatedAt: new Date().toISOString() }
          : app
      )
    );
  };

  const removeApplication = (id: string) => {
    setApplications(prev => prev.filter(app => app.id !== id));
  };

  const getStageIndex = (stage: ApplicationStage) => 
    STAGES.findIndex(s => s.id === stage);

  const getEstimatedDays = (stage: ApplicationStage) => {
    const idx = getStageIndex(stage);
    return STAGES.slice(0, idx + 1).reduce((sum, s) => sum + s.days, 0);
  };

  if (!hasAccess) {
    return (
      <InPageUpgradeCTA
        requiredTier="growth"
        featureName="County Board Application Tracker"
        featureDescription="Track your provider applications across Ohio's 88 County Boards with status tracking, contact management, and timeline estimates."
        variant="card"
      />
    );
  }

  const approvedCount = applications.filter(a => a.stage === "approved").length;
  const inProgressCount = applications.filter(a => a.stage !== "approved").length;

  return (
    <Card className="border-blue-500/20 bg-gradient-to-br from-blue-500/5 to-indigo-500/5">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <Building2 className="h-5 w-5 text-blue-600" />
          County Board Application Tracker
          <Badge variant="secondary" className="ml-2">Growth</Badge>
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Track your provider certification applications across Ohio County Boards
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Stats */}
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-card border rounded-lg p-3 text-center">
            <p className="text-2xl font-bold text-blue-600">{applications.length}</p>
            <p className="text-xs text-muted-foreground">Total Counties</p>
          </div>
          <div className="bg-card border rounded-lg p-3 text-center">
            <p className="text-2xl font-bold text-amber-600">{inProgressCount}</p>
            <p className="text-xs text-muted-foreground">In Progress</p>
          </div>
          <div className="bg-card border rounded-lg p-3 text-center">
            <p className="text-2xl font-bold text-green-600">{approvedCount}</p>
            <p className="text-xs text-muted-foreground">Approved</p>
          </div>
        </div>

        {/* Add New */}
        <div className="flex gap-2">
          <Input
            placeholder="Enter county name (e.g., Franklin, Cuyahoga)"
            value={newCounty}
            onChange={(e) => setNewCounty(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addApplication()}
          />
          <Button onClick={addApplication} className="gap-1">
            <Plus className="h-4 w-4" /> Add
          </Button>
        </div>

        {/* Application List */}
        <div className="space-y-2 max-h-[400px] overflow-y-auto">
          {applications.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <MapPin className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p>No applications tracked yet</p>
              <p className="text-xs">Add a county above to start tracking</p>
            </div>
          ) : (
            applications.map((app) => {
              const stageIdx = getStageIndex(app.stage);
              const progress = ((stageIdx + 1) / STAGES.length) * 100;
              const stageInfo = STAGES.find(s => s.id === app.stage);
              const isExpanded = expandedId === app.id;

              return (
                <Collapsible 
                  key={app.id} 
                  open={isExpanded}
                  onOpenChange={() => setExpandedId(isExpanded ? null : app.id)}
                >
                  <div className="border rounded-lg bg-card">
                    <CollapsibleTrigger className="w-full p-3 flex items-center justify-between hover:bg-muted/50 transition-colors">
                      <div className="flex items-center gap-3">
                        <Badge className={`${stageInfo?.color} text-white`}>
                          {stageInfo?.label}
                        </Badge>
                        <span className="font-medium">{app.countyName} County</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-muted-foreground">
                          ~{getEstimatedDays(app.stage)} days
                        </span>
                        {isExpanded ? (
                          <ChevronUp className="h-4 w-4" />
                        ) : (
                          <ChevronDown className="h-4 w-4" />
                        )}
                      </div>
                    </CollapsibleTrigger>

                    <CollapsibleContent>
                      <div className="px-3 pb-3 space-y-3 border-t">
                        {/* Progress */}
                        <div className="pt-3">
                          <Progress value={progress} className="h-2" />
                          <div className="flex justify-between mt-1">
                            {STAGES.map((stage, idx) => (
                              <button
                                key={stage.id}
                                onClick={() => updateStage(app.id, stage.id)}
                                className={`text-xs transition-colors ${
                                  idx <= stageIdx 
                                    ? "text-foreground font-medium" 
                                    : "text-muted-foreground hover:text-foreground"
                                }`}
                              >
                                {idx + 1}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Contact Info */}
                        <div className="grid grid-cols-3 gap-2">
                          <div className="space-y-1">
                            <label className="text-xs text-muted-foreground">Contact Name</label>
                            <Input
                              size={1}
                              placeholder="Name"
                              value={app.contactName || ""}
                              onChange={(e) => updateContact(app.id, "contactName", e.target.value)}
                              className="h-8 text-sm"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-xs text-muted-foreground">Email</label>
                            <Input
                              size={1}
                              placeholder="Email"
                              value={app.contactEmail || ""}
                              onChange={(e) => updateContact(app.id, "contactEmail", e.target.value)}
                              className="h-8 text-sm"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-xs text-muted-foreground">Phone</label>
                            <Input
                              size={1}
                              placeholder="Phone"
                              value={app.contactPhone || ""}
                              onChange={(e) => updateContact(app.id, "contactPhone", e.target.value)}
                              className="h-8 text-sm"
                            />
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex justify-end">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-red-500 hover:text-red-600 hover:bg-red-50"
                            onClick={() => removeApplication(app.id)}
                          >
                            <Trash2 className="h-4 w-4 mr-1" /> Remove
                          </Button>
                        </div>
                      </div>
                    </CollapsibleContent>
                  </div>
                </Collapsible>
              );
            })
          )}
        </div>
      </CardContent>
    </Card>
  );
}
