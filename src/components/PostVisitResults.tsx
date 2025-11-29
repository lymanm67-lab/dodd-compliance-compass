import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  CheckCircle2,
  AlertTriangle,
  XCircle,
  ClipboardList,
  History,
  Plus,
  ChevronRight,
  Calendar,
  FileWarning,
  CalendarPlus,
  Pencil,
  Trash2,
  CheckCheck,
} from "lucide-react";
import { Link } from "react-router-dom";
import { format, parseISO, addDays } from "date-fns";
import { cn } from "@/lib/utils";
import { useSiteVisitResults, VisitOutcome, SiteVisitResult } from "@/hooks/useSiteVisitResults";
import { useComplianceEvents } from "@/hooks/useComplianceEvents";
import { SuccessCertificate } from "@/components/SuccessCertificate";
import confetti from "canvas-confetti";

const outcomeConfig: Record<VisitOutcome, { label: string; icon: React.ElementType; color: string; bgColor: string }> = {
  passed: { label: "Passed - No Citations", icon: CheckCircle2, color: "text-traffic-green", bgColor: "bg-traffic-green/10" },
  minor_citations: { label: "Minor Citations", icon: AlertTriangle, color: "text-traffic-yellow", bgColor: "bg-traffic-yellow/10" },
  major_citations: { label: "Major Citations", icon: XCircle, color: "text-traffic-red", bgColor: "bg-traffic-red/10" },
};

interface PostVisitResultsProps {
  visitDate?: Date;
  onResultSaved?: () => void;
}

export function PostVisitResults({ visitDate, onResultSaved }: PostVisitResultsProps) {
  const { results, loading, saving, saveResult, updateResult, deleteResult, isLoggedIn } = useSiteVisitResults();
  const { createEvent } = useComplianceEvents();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [editingResult, setEditingResult] = useState<SiteVisitResult | null>(null);
  const [formData, setFormData] = useState({
    outcome: "" as VisitOutcome | "",
    citations_count: 0,
    surveyor_notes: "",
    internal_notes: "",
    follow_up_required: false,
  });

  const resetForm = () => {
    setFormData({
      outcome: "",
      citations_count: 0,
      surveyor_notes: "",
      internal_notes: "",
      follow_up_required: false,
    });
    setEditingResult(null);
  };

  const openEditDialog = (result: SiteVisitResult) => {
    setEditingResult(result);
    setFormData({
      outcome: result.outcome,
      citations_count: result.citations_count || 0,
      surveyor_notes: result.surveyor_notes || "",
      internal_notes: result.internal_notes || "",
      follow_up_required: result.follow_up_required || false,
    });
    setDialogOpen(true);
  };

  const handleSubmit = async () => {
    if (!formData.outcome) return;

    if (editingResult) {
      // Update existing result
      await updateResult(editingResult.id, {
        outcome: formData.outcome,
        citations_count: formData.citations_count,
        surveyor_notes: formData.surveyor_notes,
        internal_notes: formData.internal_notes,
        follow_up_required: formData.follow_up_required,
      });
      setDialogOpen(false);
      resetForm();
      onResultSaved?.();
      return;
    }

    if (!visitDate) return;

    const result = await saveResult({
      visit_date: visitDate.toISOString().split("T")[0],
      outcome: formData.outcome,
      citations_count: formData.citations_count,
      surveyor_notes: formData.surveyor_notes,
      internal_notes: formData.internal_notes,
      follow_up_required: formData.follow_up_required,
    });

    if (result) {
      // Trigger confetti for passed visits
      if (formData.outcome === "passed") {
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
          colors: ["#22c55e", "#eab308", "#3b82f6"],
        });
      }

      // Create calendar events for citations if follow-up is required
      if (formData.outcome !== "passed" && formData.follow_up_required && formData.citations_count > 0) {
        const pocDeadline = addDays(visitDate, 10);
        await createEvent({
          title: `POC Due: ${formData.citations_count} Citation${formData.citations_count !== 1 ? "s" : ""} from Site Visit`,
          description: `Plan of Correction deadline for citations received during ${format(visitDate, "MMM d, yyyy")} site visit.\n\nSurveyor Notes: ${formData.surveyor_notes || "None provided"}`,
          event_type: "deadline",
          event_date: pocDeadline.toISOString().split("T")[0],
          reminder_days: 3,
          related_entity_type: "site_visit_result",
          related_entity_id: result.id,
        });
      }

      setDialogOpen(false);
      resetForm();
      onResultSaved?.();
    }
  };

  const handleMarkRemediated = async (result: SiteVisitResult) => {
    await updateResult(result.id, { follow_up_completed: true });
    confetti({
      particleCount: 50,
      spread: 60,
      origin: { y: 0.7 },
      colors: ["#22c55e", "#10b981"],
    });
  };

  const handleDelete = async (id: string) => {
    await deleteResult(id);
  };

  // Check if we already have a result for this visit date
  const existingResult = visitDate
    ? results.find(r => r.visit_date === visitDate.toISOString().split("T")[0])
    : null;

  if (!isLoggedIn) {
    return (
      <Card className="border-dashed border-muted-foreground/30">
        <CardContent className="py-6 text-center">
          <ClipboardList className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
          <p className="text-sm text-muted-foreground">
            <Link to="/auth" className="text-primary hover:underline">Sign in</Link> to log your visit results
          </p>
        </CardContent>
      </Card>
    );
  }

  // Form dialog content (shared for create/edit)
  const formContent = (
    <div className="space-y-4 py-4">
      <div className="space-y-2">
        <Label>Visit Outcome</Label>
        <Select
          value={formData.outcome}
          onValueChange={(v) => setFormData(prev => ({ ...prev, outcome: v as VisitOutcome }))}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select outcome..." />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(outcomeConfig).map(([key, config]) => (
              <SelectItem key={key} value={key}>
                <span className="flex items-center gap-2">
                  <config.icon className={cn("h-4 w-4", config.color)} />
                  {config.label}
                </span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {formData.outcome && formData.outcome !== "passed" && (
        <div className="space-y-2">
          <Label>Number of Citations</Label>
          <Input
            type="number"
            min={0}
            value={formData.citations_count}
            onChange={(e) => setFormData(prev => ({ ...prev, citations_count: parseInt(e.target.value) || 0 }))}
          />
        </div>
      )}

      <div className="space-y-2">
        <Label>Surveyor Notes/Feedback</Label>
        <Textarea
          placeholder="Key feedback from the surveyor..."
          value={formData.surveyor_notes}
          onChange={(e) => setFormData(prev => ({ ...prev, surveyor_notes: e.target.value }))}
          rows={3}
        />
      </div>

      <div className="space-y-2">
        <Label>Internal Notes</Label>
        <Textarea
          placeholder="Your own notes about the visit..."
          value={formData.internal_notes}
          onChange={(e) => setFormData(prev => ({ ...prev, internal_notes: e.target.value }))}
          rows={2}
        />
      </div>

      {formData.outcome && formData.outcome !== "passed" && (
        <div className="flex items-center justify-between">
          <Label htmlFor="follow-up">Follow-up Required</Label>
          <Switch
            id="follow-up"
            checked={formData.follow_up_required}
            onCheckedChange={(checked) => setFormData(prev => ({ ...prev, follow_up_required: checked }))}
          />
        </div>
      )}

      <Button
        className="w-full"
        onClick={handleSubmit}
        disabled={!formData.outcome || saving}
      >
        {saving ? "Saving..." : editingResult ? "Update Results" : "Save Results"}
      </Button>
    </div>
  );

  return (
    <div className="space-y-4">
      {/* Existing Result Display */}
      {existingResult ? (
        <Card className={cn("border-2", outcomeConfig[existingResult.outcome].bgColor)}>
          <CardContent className="py-6">
            <div className="flex items-center gap-4">
              <div className={cn("p-3 rounded-full", outcomeConfig[existingResult.outcome].bgColor)}>
                {(() => {
                  const Icon = outcomeConfig[existingResult.outcome].icon;
                  return <Icon className={cn("h-8 w-8", outcomeConfig[existingResult.outcome].color)} />;
                })()}
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-foreground">
                  {existingResult.outcome === "passed" ? "Congratulations!" : "Visit Completed"}
                </h3>
                <p className={cn("font-medium", outcomeConfig[existingResult.outcome].color)}>
                  {outcomeConfig[existingResult.outcome].label}
                </p>
                {existingResult.citations_count > 0 && (
                  <p className="text-sm text-muted-foreground mt-1">
                    {existingResult.citations_count} citation{existingResult.citations_count !== 1 ? "s" : ""} received
                  </p>
                )}
                {/* Remediation Status */}
                {existingResult.follow_up_required && (
                  <div className="mt-2">
                    {existingResult.follow_up_completed ? (
                      <Badge className="bg-traffic-green/20 text-traffic-green border-traffic-green/30">
                        <CheckCheck className="h-3 w-3 mr-1" />
                        Remediation Complete
                      </Badge>
                    ) : (
                      <Badge variant="destructive" className="text-xs">
                        <FileWarning className="h-3 w-3 mr-1" />
                        Remediation Pending
                      </Badge>
                    )}
                  </div>
                )}
              </div>
              <div className="flex gap-2 flex-col sm:flex-row">
                {existingResult.outcome === "passed" ? (
                  <SuccessCertificate visitDate={existingResult.visit_date} />
                ) : (
                  <>
                    {existingResult.follow_up_required && !existingResult.follow_up_completed && (
                      <Button 
                        variant="default" 
                        className="bg-traffic-green hover:bg-traffic-green/90"
                        onClick={() => handleMarkRemediated(existingResult)}
                      >
                        <CheckCheck className="h-4 w-4 mr-2" />
                        Mark Remediated
                      </Button>
                    )}
                    <Button asChild variant={existingResult.follow_up_completed ? "default" : "outline"}>
                      <Link to="/poc-helper">
                        Create POC
                        <ChevronRight className="h-4 w-4 ml-1" />
                      </Link>
                    </Button>
                    <Button variant="outline" asChild>
                      <Link to="/calendar">
                        <CalendarPlus className="h-4 w-4 mr-2" />
                        Calendar
                      </Link>
                    </Button>
                  </>
                )}
                <Button variant="ghost" size="icon" onClick={() => openEditDialog(existingResult)}>
                  <Pencil className="h-4 w-4" />
                </Button>
              </div>
            </div>
            {existingResult.surveyor_notes && (
              <div className="mt-4 p-3 bg-background/50 rounded-lg">
                <p className="text-xs font-medium text-muted-foreground mb-1">Surveyor Notes</p>
                <p className="text-sm">{existingResult.surveyor_notes}</p>
              </div>
            )}
          </CardContent>
        </Card>
      ) : (
        /* Log Results CTA */
        <Card className="border-2 border-primary/50 bg-primary/5">
          <CardContent className="py-6">
            <div className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
              <div className="p-3 rounded-full bg-primary/20">
                <ClipboardList className="h-8 w-8 text-primary" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-foreground">How did your visit go?</h3>
                <p className="text-sm text-muted-foreground">
                  Log your site visit results to track your compliance history
                </p>
              </div>
              <Button onClick={() => { resetForm(); setDialogOpen(true); }}>
                <Plus className="h-4 w-4 mr-2" />
                Log Results
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={(open) => { setDialogOpen(open); if (!open) resetForm(); }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editingResult ? "Edit Visit Results" : "Log Site Visit Results"}</DialogTitle>
          </DialogHeader>
          {formContent}
        </DialogContent>
      </Dialog>

      {/* Visit History */}
      {results.length > 0 && (
        <Dialog open={historyOpen} onOpenChange={setHistoryOpen}>
          <DialogTrigger asChild>
            <Button variant="outline" className="w-full">
              <History className="h-4 w-4 mr-2" />
              View Visit History ({results.length})
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>Site Visit History</DialogTitle>
            </DialogHeader>
            <div className="space-y-3 max-h-96 overflow-y-auto py-4">
              {results.map((result) => {
                const config = outcomeConfig[result.outcome];
                const Icon = config.icon;
                return (
                  <div
                    key={result.id}
                    className={cn("p-4 rounded-lg border", config.bgColor)}
                  >
                    <div className="flex items-start gap-3">
                      <Icon className={cn("h-5 w-5 mt-0.5", config.color)} />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <p className="font-medium">{config.label}</p>
                          <Badge variant="outline" className="text-xs">
                            <Calendar className="h-3 w-3 mr-1" />
                            {format(parseISO(result.visit_date), "MMM d, yyyy")}
                          </Badge>
                        </div>
                        {result.citations_count > 0 && (
                          <p className="text-sm text-muted-foreground">
                            {result.citations_count} citation{result.citations_count !== 1 ? "s" : ""}
                          </p>
                        )}
                        {result.surveyor_notes && (
                          <p className="text-sm mt-2 text-muted-foreground line-clamp-2">
                            {result.surveyor_notes}
                          </p>
                        )}
                        {result.follow_up_required && (
                          <div className="mt-2 flex items-center gap-2">
                            {result.follow_up_completed ? (
                              <Badge className="bg-traffic-green/20 text-traffic-green border-traffic-green/30 text-xs">
                                <CheckCheck className="h-3 w-3 mr-1" />
                                Remediated
                              </Badge>
                            ) : (
                              <>
                                <Badge variant="destructive" className="text-xs">
                                  <FileWarning className="h-3 w-3 mr-1" />
                                  Pending
                                </Badge>
                                <Button 
                                  size="sm" 
                                  variant="outline" 
                                  className="h-6 text-xs"
                                  onClick={() => handleMarkRemediated(result)}
                                >
                                  Mark Done
                                </Button>
                              </>
                            )}
                          </div>
                        )}
                      </div>
                      <div className="flex gap-1">
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => { setHistoryOpen(false); openEditDialog(result); }}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Delete Visit Result?</AlertDialogTitle>
                              <AlertDialogDescription>
                                This will permanently delete the visit result from {format(parseISO(result.visit_date), "MMM d, yyyy")}. This action cannot be undone.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleDelete(result.id)} className="bg-destructive hover:bg-destructive/90">
                                Delete
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
