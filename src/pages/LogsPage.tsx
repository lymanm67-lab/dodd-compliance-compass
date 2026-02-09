import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Layout } from "@/components/Layout";
import { PageSEOConfig } from "@/components/seo/PageSEO";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { useDemo } from "@/contexts/DemoContext";
import { DemoModeActivationTip } from "@/components/DemoModeActivationTip";
import { useDemoSettings } from "@/components/DemoSettingsPanel";
import { useProviderType } from "@/hooks/useProviderType";
import {
  LogEntry,
  LogType,
  ConsultantLogType,
  logTypes,
  consultantLogTypes,
} from "@/complianceModels";
import { demoComplianceLogs, demoConsultantLogs } from "@/lib/demoDataSeeder";
import {
  Plus,
  CalendarIcon,
  Search,
  FileText,
  Trash2,
  Home,
  FolderSearch,
  Pill,
  ClipboardList,
  MapPin,
  FileSearch,
  Users,
  ShieldCheck,
  RotateCcw,
  GraduationCap,
  Bot,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { format, parseISO } from "date-fns";

// Provider log type config
const logTypeIcons: Record<LogType, React.ElementType> = {
  "Home visit": Home,
  "File audit": FolderSearch,
  "Medication check": Pill,
  "Internal monitoring": ClipboardList,
  "Training": ClipboardList,
};

const logTypeColors: Record<LogType, string> = {
  "Home visit": "bg-blue-500",
  "File audit": "bg-purple-500",
  "Medication check": "bg-green-500",
  "Internal monitoring": "bg-orange-500",
  "Training": "bg-teal-500",
};

// Consultant log type config
const consultantLogTypeIcons: Record<ConsultantLogType, React.ElementType> = {
  "Site Review": MapPin,
  "Policy Audit": FileSearch,
  "Client Consultation": Users,
  "Mock Survey": ShieldCheck,
  "Corrective Action Follow-up": RotateCcw,
  "Training Delivered": GraduationCap,
};

const consultantLogTypeColors: Record<ConsultantLogType, string> = {
  "Site Review": "bg-cyan-500",
  "Policy Audit": "bg-violet-500",
  "Client Consultation": "bg-pink-500",
  "Mock Survey": "bg-amber-500",
  "Corrective Action Follow-up": "bg-red-500",
  "Training Delivered": "bg-emerald-500",
};

export default function LogsPage() {
  const [storedLogs, setStoredLogs] = useLocalStorage<LogEntry[]>("complianceLogs", []);
  const [storedConsultantLogs, setStoredConsultantLogs] = useLocalStorage<LogEntry[]>("consultantActivityLogs", []);
  const { isDemoMode } = useDemo();
  const { settings } = useDemoSettings();
  const { providerType } = useProviderType();
  const isConsultant = providerType === "consultant";

  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState<string>("all");
  const [showAddLog, setShowAddLog] = useState(false);

  // Select appropriate data based on role
  const activeLogs = isConsultant ? storedConsultantLogs : storedLogs;
  const setActiveLogs = isConsultant ? setStoredConsultantLogs : setStoredLogs;
  const demoLogs = isConsultant ? demoConsultantLogs : demoComplianceLogs;
  const activeLogTypes = isConsultant ? consultantLogTypes : logTypes;
  const activeIcons = isConsultant
    ? (consultantLogTypeIcons as Record<string, React.ElementType>)
    : (logTypeIcons as Record<string, React.ElementType>);
  const activeColors = isConsultant
    ? (consultantLogTypeColors as Record<string, string>)
    : (logTypeColors as Record<string, string>);

  // Use demo data when demo mode is active and no stored logs
  const logs = isDemoMode && settings.showLogs && activeLogs.length === 0 ? demoLogs : activeLogs;
  const setLogs = setActiveLogs;

  const [newLog, setNewLog] = useState({
    type: "" as string,
    location: "",
    date: undefined as Date | undefined,
    notes: "",
  });

  const filteredLogs = useMemo(() => {
    return logs
      .filter(log => {
        if (filterType !== "all" && log.type !== filterType) return false;
        if (searchTerm) {
          const term = searchTerm.toLowerCase();
          return (
            log.location.toLowerCase().includes(term) ||
            log.notes.toLowerCase().includes(term) ||
            log.type.toLowerCase().includes(term)
          );
        }
        return true;
      })
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [logs, searchTerm, filterType]);

  const handleAddLog = () => {
    if (!newLog.type || !newLog.location || !newLog.date) return;

    const entry: LogEntry = {
      id: crypto.randomUUID(),
      type: newLog.type as LogType | ConsultantLogType,
      location: newLog.location,
      date: format(newLog.date, "yyyy-MM-dd"),
      notes: newLog.notes,
    };

    setLogs(prev => [entry, ...prev]);
    setShowAddLog(false);
    setNewLog({ type: "", location: "", date: undefined, notes: "" });
  };

  const handleDeleteLog = (id: string) => {
    if (confirm("Delete this log entry?")) {
      setLogs(prev => prev.filter(l => l.id !== id));
    }
  };

  const logCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    activeLogTypes.forEach(type => {
      counts[type] = 0;
    });
    logs.forEach(log => {
      if (counts[log.type] !== undefined) {
        counts[log.type]++;
      }
    });
    return counts;
  }, [logs, activeLogTypes]);

  // Consultant-specific copy
  const pageTitle = isConsultant ? "Consulting Activity Logs" : "Compliance Logs";
  const pageSubtitle = isConsultant
    ? "Track client engagements and consulting activities"
    : "Track monitoring and audit activities";
  const framingNote = isConsultant
    ? "Every documented engagement protects your practice and demonstrates value to clients. Thorough activity logs are your evidence trail for accountability, liability protection, and measurable outcomes."
    : "Regular monitoring catches small problems before they become citations. Each log entry here is evidence of your proactive quality assurance — and protection if questions arise later.";
  const emptyMessage = isConsultant
    ? "No consulting activity logs recorded yet"
    : "No compliance logs recorded yet";
  const dialogTitle = isConsultant ? "Log Consulting Activity" : "Add Log Entry";
  const dialogDesc = isConsultant
    ? "Record a client engagement or consulting activity"
    : "Record a compliance monitoring activity";
  const locationLabel = isConsultant ? "Client / Agency *" : "Location/Individual *";
  const locationPlaceholder = isConsultant
    ? "e.g., ABC Group Home, Sunrise Agency"
    : "e.g., Main Office, John Doe's home";

  return (
    <Layout>
      <PageSEOConfig page="logs" />
      <div className="py-6 px-4">
        <div className="container mx-auto max-w-4xl">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h1 className="text-xl sm:text-2xl md:text-3xl font-display font-bold text-foreground whitespace-nowrap">
                {pageTitle}
              </h1>
              <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                {pageSubtitle}
              </p>
            </div>
            <Button onClick={() => setShowAddLog(true)} className="bg-gold text-navy hover:bg-gold/90 flex-shrink-0">
              <Plus className="h-4 w-4 mr-2" />
              {isConsultant ? "Log Activity" : "Add Log Entry"}
            </Button>
          </div>
          {/* Demo Mode Activation Tip */}
          <DemoModeActivationTip
            description="sample compliance and activity logs"
            className="mb-6"
          />

          {/* Risk Framing Note */}
          <Card className="mb-6 bg-navy/5 border-navy/20">
            <CardContent className="py-4">
              <p className="text-sm text-muted-foreground">
                <strong className="text-foreground">
                  {isConsultant ? "Document everything:" : "More than record keeping:"}
                </strong>{" "}
                {framingNote}
              </p>
            </CardContent>
          </Card>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-6">
            {activeLogTypes.map(type => {
              const Icon = activeIcons[type] || FileText;
              const count = logCounts[type] ?? 0;
              const colorClass = activeColors[type] || "bg-gray-500";
              return (
                <Card
                  key={type}
                  className={cn(
                    "cursor-pointer transition-all hover:shadow-md",
                    filterType === type && "ring-2 ring-gold"
                  )}
                  onClick={() => setFilterType(filterType === type ? "all" : type)}
                >
                  <CardContent className="p-4 flex items-center gap-3">
                    <div className={cn("w-10 h-10 rounded-full flex items-center justify-center", colorClass)}>
                      <Icon className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-foreground">{count}</p>
                      <p className="text-xs text-muted-foreground">{type}s</p>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Search and Filter */}
          <div className="flex gap-3 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search logs..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={filterType} onValueChange={(v) => setFilterType(v)}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Filter by type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                {activeLogTypes.map(type => (
                  <SelectItem key={type} value={type}>{type}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Logs List */}
          <Card>
            <CardContent className="p-4">
              {filteredLogs.length > 0 ? (
                <div className="space-y-3">
                  {filteredLogs.map(log => {
                    const Icon = activeIcons[log.type] || FileText;
                    const colorClass = activeColors[log.type] || "bg-gray-500";
                    return (
                      <div
                        key={log.id}
                        className="flex items-start gap-3 p-4 rounded-lg bg-muted/50"
                      >
                        <div className={cn("w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0", colorClass)}>
                          <Icon className="h-5 w-5 text-white" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap mb-1">
                            <Badge variant="secondary">{log.type}</Badge>
                            <span className="text-sm font-medium text-foreground">{log.location}</span>
                          </div>
                          {log.notes && (
                            <p className="text-sm text-muted-foreground">{log.notes}</p>
                          )}
                          <p className="text-xs text-muted-foreground mt-2">
                            {format(parseISO(log.date), "EEEE, MMMM d, yyyy")}
                          </p>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-muted-foreground hover:text-destructive"
                          onClick={() => handleDeleteLog(log.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-12">
                  <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                  <p className="text-muted-foreground mb-4">
                    {searchTerm || filterType !== "all"
                      ? "No logs match your filters"
                      : emptyMessage
                    }
                  </p>
                  {!searchTerm && filterType === "all" && (
                    <Button onClick={() => setShowAddLog(true)} variant="outline">
                      {isConsultant ? "Log Your First Activity" : "Add Your First Log"}
                    </Button>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Add Log Dialog */}
          <Dialog open={showAddLog} onOpenChange={setShowAddLog}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{dialogTitle}</DialogTitle>
                <DialogDescription>{dialogDesc}</DialogDescription>
              </DialogHeader>

              <div className="space-y-4 my-4">
                <div className="space-y-2">
                  <Label>{isConsultant ? "Activity Type *" : "Log Type *"}</Label>
                  <Select
                    value={newLog.type}
                    onValueChange={(v) => setNewLog(prev => ({ ...prev, type: v }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select type..." />
                    </SelectTrigger>
                    <SelectContent>
                      {activeLogTypes.map(type => (
                        <SelectItem key={type} value={type}>{type}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>{locationLabel}</Label>
                  <Input
                    placeholder={locationPlaceholder}
                    value={newLog.location}
                    onChange={(e) => setNewLog(prev => ({ ...prev, location: e.target.value }))}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Date *</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn(
                          "w-full justify-start text-left font-normal",
                          !newLog.date && "text-muted-foreground"
                        )}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {newLog.date ? format(newLog.date, "PPP") : "Select date"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={newLog.date}
                        onSelect={(date) => setNewLog(prev => ({ ...prev, date }))}
                        initialFocus
                        className={cn("p-3 pointer-events-auto")}
                      />
                    </PopoverContent>
                  </Popover>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label>Notes</Label>
                    {isConsultant ? (
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-xs gap-1 border-primary/30 text-primary hover:bg-primary/10"
                        onClick={() => {
                          window.dispatchEvent(new CustomEvent('open-flo-assistant', {
                            detail: { prompt: newLog.type
                              ? `Help me write detailed consulting notes for a "${newLog.type}" activity at "${newLog.location || 'a client site'}". Include findings, recommendations, and follow-up items.`
                              : 'Help me write detailed consulting activity notes with findings and recommendations.'
                            }
                          }));
                        }}
                      >
                        <Bot className="h-3 w-3" />
                        Ask FLO
                      </Button>
                    ) : null}
                  </div>
                  <Textarea
                    placeholder={isConsultant
                      ? "Engagement details, findings, recommendations..."
                      : "Optional details about this activity..."
                    }
                    value={newLog.notes}
                    onChange={(e) => setNewLog(prev => ({ ...prev, notes: e.target.value }))}
                    rows={3}
                  />
                  {isConsultant && (
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        "Draft site review findings",
                        "Write corrective action notes",
                        "Summarize client consultation",
                      ].map((prompt) => (
                        <button
                          key={prompt}
                          type="button"
                          className="text-xs px-2 py-1 rounded-full bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
                          onClick={() => {
                            window.dispatchEvent(new CustomEvent('open-flo-assistant', {
                              detail: { prompt }
                            }));
                          }}
                        >
                          {prompt}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => setShowAddLog(false)}>
                  Cancel
                </Button>
                <Button
                  onClick={handleAddLog}
                  disabled={!newLog.type || !newLog.location || !newLog.date}
                  className="bg-gold text-navy hover:bg-gold/90"
                >
                  {isConsultant ? "Log Activity" : "Add Log Entry"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </Layout>
  );
}