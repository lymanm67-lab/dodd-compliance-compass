import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ClipboardCheck, Download, Users, AlertTriangle, CheckCircle2, XCircle, FileText, Printer, Share2, Mail, Copy, FlaskConical } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { useDemo } from "@/contexts/DemoContext";
import { useDemoSettings } from "@/components/DemoSettingsPanel";

interface ScoringCategory {
  id: string;
  name: string;
  items: {
    id: string;
    description: string;
    critical?: boolean;
  }[];
}

const scoringCategories: ScoringCategory[] = [
  {
    id: "documentation",
    name: "Documentation & Records",
    items: [
      { id: "doc-1", description: "Individual Service Plans (ISPs) are current and signed", critical: true },
      { id: "doc-2", description: "MARs are complete with no blanks or errors", critical: true },
      { id: "doc-3", description: "Incident reports are complete and timely", critical: true },
      { id: "doc-4", description: "Staff training records are up to date" },
      { id: "doc-5", description: "Fire drill documentation is complete" },
      { id: "doc-6", description: "Individual rights documentation is signed and accessible" },
    ],
  },
  {
    id: "environment",
    name: "Physical Environment & Safety",
    items: [
      { id: "env-1", description: "Fire extinguishers are inspected and accessible", critical: true },
      { id: "env-2", description: "Exit signs are illuminated and visible" },
      { id: "env-3", description: "Smoke detectors are functional" },
      { id: "env-4", description: "Medications are stored securely", critical: true },
      { id: "env-5", description: "Cleaning supplies are locked/inaccessible" },
      { id: "env-6", description: "Temperature logs are current (food, medications)" },
      { id: "env-7", description: "Emergency contact information is posted" },
    ],
  },
  {
    id: "staff",
    name: "Staff Readiness",
    items: [
      { id: "staff-1", description: "Staff can articulate individual goals and preferences" },
      { id: "staff-2", description: "Staff know emergency procedures" },
      { id: "staff-3", description: "Staff understand rights restrictions (if applicable)", critical: true },
      { id: "staff-4", description: "Staff can locate key documents quickly" },
      { id: "staff-5", description: "Staff demonstrate respectful interactions" },
    ],
  },
  {
    id: "individual",
    name: "Individual Preparedness",
    items: [
      { id: "ind-1", description: "Individuals know their rights" },
      { id: "ind-2", description: "Individuals can identify staff who help them" },
      { id: "ind-3", description: "Individuals appear comfortable and engaged" },
      { id: "ind-4", description: "Individuals know how to report concerns" },
      { id: "ind-5", description: "Personal belongings are respected and organized" },
    ],
  },
  {
    id: "operations",
    name: "Operations & Compliance",
    items: [
      { id: "ops-1", description: "Provider certification is current and posted" },
      { id: "ops-2", description: "Staff-to-individual ratios are maintained", critical: true },
      { id: "ops-3", description: "Vehicle inspections are documented (if applicable)" },
      { id: "ops-4", description: "Background checks are current for all staff" },
      { id: "ops-5", description: "Incident reporting procedures are followed", critical: true },
    ],
  },
];

interface ScoreItem {
  itemId: string;
  status: "pass" | "fail" | "na";
  notes: string;
}

// Demo data for peer review scoring
const demoPeerReviewData = {
  reviewerName: "Sarah Johnson",
  reviewDate: new Date().toISOString().split("T")[0],
  locationName: "Residential Site A",
  generalNotes: "Overall, the site is well-maintained. Key areas for improvement include documentation timeliness and staff training record updates. Fire safety equipment is in excellent condition. Staff demonstrated good knowledge of individual needs and emergency procedures.",
  scores: {
    "doc-1": { itemId: "doc-1", status: "pass" as const, notes: "All ISPs reviewed and current within 30 days" },
    "doc-2": { itemId: "doc-2", status: "fail" as const, notes: "Missing signatures on 3 MARs from last week - need immediate correction" },
    "doc-3": { itemId: "doc-3", status: "pass" as const, notes: "All incidents reported within 24-hour requirement" },
    "doc-4": { itemId: "doc-4", status: "fail" as const, notes: "2 staff members overdue for annual training review" },
    "doc-5": { itemId: "doc-5", status: "pass" as const, notes: "Monthly drills documented with evacuation times" },
    "doc-6": { itemId: "doc-6", status: "pass" as const, notes: "Rights documentation signed and accessible" },
    "env-1": { itemId: "env-1", status: "pass" as const, notes: "All extinguishers inspected 10/15/2024" },
    "env-2": { itemId: "env-2", status: "pass" as const, notes: "" },
    "env-3": { itemId: "env-3", status: "pass" as const, notes: "Tested and functional" },
    "env-4": { itemId: "env-4", status: "pass" as const, notes: "Double-locked medication storage verified" },
    "env-5": { itemId: "env-5", status: "pass" as const, notes: "" },
    "env-6": { itemId: "env-6", status: "pass" as const, notes: "Refrigerator logs current" },
    "env-7": { itemId: "env-7", status: "pass" as const, notes: "Posted in kitchen and office areas" },
    "staff-1": { itemId: "staff-1", status: "pass" as const, notes: "Staff demonstrated excellent knowledge" },
    "staff-2": { itemId: "staff-2", status: "pass" as const, notes: "All staff could describe evacuation routes" },
    "staff-3": { itemId: "staff-3", status: "na" as const, notes: "No current restrictions in place" },
    "staff-4": { itemId: "staff-4", status: "pass" as const, notes: "" },
    "staff-5": { itemId: "staff-5", status: "pass" as const, notes: "Observed positive, person-centered interactions" },
    "ind-1": { itemId: "ind-1", status: "pass" as const, notes: "Individuals could identify rights and who to contact" },
    "ind-2": { itemId: "ind-2", status: "pass" as const, notes: "" },
    "ind-3": { itemId: "ind-3", status: "pass" as const, notes: "Individuals appeared happy and engaged in activities" },
    "ind-4": { itemId: "ind-4", status: "pass" as const, notes: "" },
    "ind-5": { itemId: "ind-5", status: "pass" as const, notes: "" },
    "ops-1": { itemId: "ops-1", status: "pass" as const, notes: "Certification displayed in office" },
    "ops-2": { itemId: "ops-2", status: "pass" as const, notes: "Ratios maintained during visit" },
    "ops-3": { itemId: "ops-3", status: "pass" as const, notes: "Vehicle inspection current through 12/2024" },
    "ops-4": { itemId: "ops-4", status: "pass" as const, notes: "All background checks verified in files" },
    "ops-5": { itemId: "ops-5", status: "pass" as const, notes: "" },
  },
};

export default function PeerReviewScoringSheet() {
  const { isDemoMode } = useDemo();
  const { settings } = useDemoSettings();
  const [reviewerName, setReviewerName] = useState("");
  const [reviewDate, setReviewDate] = useState(new Date().toISOString().split("T")[0]);
  const [locationName, setLocationName] = useState("");
  const [scores, setScores] = useState<Record<string, ScoreItem>>({});
  const [generalNotes, setGeneralNotes] = useState("");
  const [demoDataLoaded, setDemoDataLoaded] = useState(false);

  const loadDemoData = () => {
    setReviewerName(demoPeerReviewData.reviewerName);
    setReviewDate(demoPeerReviewData.reviewDate);
    setLocationName(demoPeerReviewData.locationName);
    setScores(demoPeerReviewData.scores);
    setGeneralNotes(demoPeerReviewData.generalNotes);
    setDemoDataLoaded(true);
    toast({ title: "Demo data loaded", description: "Sample peer review scores have been loaded" });
  };

  const clearDemoData = () => {
    setReviewerName("");
    setReviewDate(new Date().toISOString().split("T")[0]);
    setLocationName("");
    setScores({});
    setGeneralNotes("");
    setDemoDataLoaded(false);
    toast({ title: "Form cleared", description: "Ready for new peer review" });
  };

  const updateScore = (itemId: string, status: "pass" | "fail" | "na") => {
    setScores((prev) => ({
      ...prev,
      [itemId]: { ...prev[itemId], itemId, status, notes: prev[itemId]?.notes || "" },
    }));
  };

  const updateNotes = (itemId: string, notes: string) => {
    setScores((prev) => ({
      ...prev,
      [itemId]: { ...prev[itemId], itemId, status: prev[itemId]?.status || "na", notes },
    }));
  };

  const getStats = () => {
    const allItems = scoringCategories.flatMap((cat) => cat.items);
    const passed = Object.values(scores).filter((s) => s.status === "pass").length;
    const failed = Object.values(scores).filter((s) => s.status === "fail").length;
    const criticalFailed = scoringCategories
      .flatMap((cat) => cat.items)
      .filter((item) => item.critical && scores[item.id]?.status === "fail").length;
    const total = allItems.length;
    const reviewed = passed + failed;
    const percentage = reviewed > 0 ? Math.round((passed / reviewed) * 100) : 0;

    return { passed, failed, criticalFailed, total, reviewed, percentage };
  };

  const stats = getStats();

  const handlePrint = () => {
    window.print();
    toast({ title: "Printing...", description: "Scoring sheet sent to printer" });
  };

  const handleExport = () => {
    const report = {
      reviewer: reviewerName,
      date: reviewDate,
      location: locationName,
      scores,
      generalNotes,
      stats,
      timestamp: new Date().toISOString(),
    };
    
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `peer-review-${reviewDate}.json`;
    a.click();
    URL.revokeObjectURL(url);
    
    toast({ title: "Exported!", description: "Scoring sheet saved as JSON file" });
  };

  const handleSaveToLocal = () => {
    const report = {
      reviewer: reviewerName,
      date: reviewDate,
      location: locationName,
      scores,
      generalNotes,
      stats,
      timestamp: new Date().toISOString(),
    };
    
    const savedReviews = JSON.parse(localStorage.getItem("peerReviews") || "[]");
    savedReviews.push(report);
    localStorage.setItem("peerReviews", JSON.stringify(savedReviews));
    
    toast({ title: "Saved!", description: "Peer review saved to your device" });
  };

  const generateShareText = () => {
    const failedItems = scoringCategories
      .flatMap(cat => cat.items)
      .filter(item => scores[item.id]?.status === "fail")
      .map(item => `- ${item.description}${item.critical ? " (CRITICAL)" : ""}${scores[item.id]?.notes ? `: ${scores[item.id].notes}` : ""}`);

    return `PEER REVIEW RESULTS
Date: ${reviewDate}
Location: ${locationName}
Reviewer: ${reviewerName}

SUMMARY:
✓ Passed: ${stats.passed}
✗ Failed: ${stats.failed}
⚠ Critical Issues: ${stats.criticalFailed}
Pass Rate: ${stats.percentage}%

${failedItems.length > 0 ? `ITEMS NEEDING ATTENTION:\n${failedItems.join("\n")}` : "All items passed!"}

${generalNotes ? `NOTES:\n${generalNotes}` : ""}`;
  };

  const handleCopyToClipboard = () => {
    navigator.clipboard.writeText(generateShareText());
    toast({ title: "Copied!", description: "Review results copied to clipboard" });
  };

  const handleEmailShare = () => {
    const subject = encodeURIComponent(`Peer Review Results - ${locationName} - ${reviewDate}`);
    const body = encodeURIComponent(generateShareText());
    window.open(`mailto:?subject=${subject}&body=${body}`);
    toast({ title: "Email opened", description: "Share the review via email" });
  };

  const [showShareOptions, setShowShareOptions] = useState(false);

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" className="gap-2">
          <ClipboardCheck className="h-4 w-4" />
          Open Scoring Sheet
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Users className="h-5 w-5 text-primary" />
            Peer Review Scoring Sheet
          </DialogTitle>
          <DialogDescription>
            Use this checklist during a mock survey to document findings
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="h-[70vh] pr-4">
          <div className="space-y-6">
            {/* Demo Mode Banner */}
            {isDemoMode && (
              <Card className="border-amber-500/50 bg-amber-500/5">
                <CardContent className="py-4">
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <FlaskConical className="h-4 w-4 text-amber-500" />
                      <span className="text-sm font-medium">Demo Mode Active</span>
                      {demoDataLoaded && (
                        <Badge variant="outline" className="text-amber-600 border-amber-500/30 text-xs">
                          Sample Data Loaded
                        </Badge>
                      )}
                    </div>
                    <div className="flex gap-2">
                      {!demoDataLoaded ? (
                        <Button onClick={loadDemoData} size="sm" variant="outline" className="gap-1">
                          <FlaskConical className="h-3 w-3" />
                          Load Demo Scores
                        </Button>
                      ) : (
                        <Button onClick={clearDemoData} size="sm" variant="ghost" className="gap-1">
                          Clear Demo Data
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Review Info */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Review Information</CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="reviewer">Reviewer Name</Label>
                  <Input
                    id="reviewer"
                    value={reviewerName}
                    onChange={(e) => setReviewerName(e.target.value)}
                    placeholder="Enter reviewer name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="date">Review Date</Label>
                  <Input
                    id="date"
                    type="date"
                    value={reviewDate}
                    onChange={(e) => setReviewDate(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="location">Location/Site</Label>
                  <Input
                    id="location"
                    value={locationName}
                    onChange={(e) => setLocationName(e.target.value)}
                    placeholder="Enter location name"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Stats Summary */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <Card className="p-3 text-center">
                <div className="text-2xl font-bold text-green-600">{stats.passed}</div>
                <div className="text-xs text-muted-foreground">Passed</div>
              </Card>
              <Card className="p-3 text-center">
                <div className="text-2xl font-bold text-red-600">{stats.failed}</div>
                <div className="text-xs text-muted-foreground">Failed</div>
              </Card>
              <Card className="p-3 text-center">
                <div className="text-2xl font-bold text-amber-600">{stats.criticalFailed}</div>
                <div className="text-xs text-muted-foreground">Critical Issues</div>
              </Card>
              <Card className="p-3 text-center">
                <div className="text-2xl font-bold text-primary">{stats.percentage}%</div>
                <div className="text-xs text-muted-foreground">Pass Rate</div>
              </Card>
            </div>

            {/* Scoring Categories */}
            <Accordion type="multiple" defaultValue={scoringCategories.map((c) => c.id)} className="space-y-2">
              {scoringCategories.map((category) => (
                <AccordionItem key={category.id} value={category.id} className="border rounded-lg px-4">
                  <AccordionTrigger className="hover:no-underline">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{category.name}</span>
                      <Badge variant="outline" className="text-xs">
                        {category.items.filter((i) => scores[i.id]?.status === "pass").length}/
                        {category.items.length}
                      </Badge>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="space-y-3 pt-2">
                      {category.items.map((item) => (
                        <div
                          key={item.id}
                          className={`p-3 rounded-lg border ${
                            scores[item.id]?.status === "fail"
                              ? "border-red-300 bg-red-50 dark:bg-red-950/20"
                              : scores[item.id]?.status === "pass"
                              ? "border-green-300 bg-green-50 dark:bg-green-950/20"
                              : "border-border"
                          }`}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex-1">
                              <div className="flex items-center gap-2">
                                <span className="text-sm">{item.description}</span>
                                {item.critical && (
                                  <Badge variant="destructive" className="text-[10px] px-1.5 py-0">
                                    Critical
                                  </Badge>
                                )}
                              </div>
                            </div>
                            <div className="flex items-center gap-1">
                              <Button
                                size="sm"
                                variant={scores[item.id]?.status === "pass" ? "default" : "outline"}
                                className={`h-8 w-8 p-0 ${
                                  scores[item.id]?.status === "pass" ? "bg-green-600 hover:bg-green-700" : ""
                                }`}
                                onClick={() => updateScore(item.id, "pass")}
                              >
                                <CheckCircle2 className="h-4 w-4" />
                              </Button>
                              <Button
                                size="sm"
                                variant={scores[item.id]?.status === "fail" ? "default" : "outline"}
                                className={`h-8 w-8 p-0 ${
                                  scores[item.id]?.status === "fail" ? "bg-red-600 hover:bg-red-700" : ""
                                }`}
                                onClick={() => updateScore(item.id, "fail")}
                              >
                                <XCircle className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                          {scores[item.id]?.status === "fail" && (
                            <div className="mt-2">
                              <Textarea
                                placeholder="Add notes about this finding..."
                                value={scores[item.id]?.notes || ""}
                                onChange={(e) => updateNotes(item.id, e.target.value)}
                                className="text-sm h-16"
                              />
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>

            {/* General Notes */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">General Notes & Observations</CardTitle>
              </CardHeader>
              <CardContent>
                <Textarea
                  value={generalNotes}
                  onChange={(e) => setGeneralNotes(e.target.value)}
                  placeholder="Document any additional observations, recommendations, or action items..."
                  className="h-32"
                />
              </CardContent>
            </Card>

            {/* Actions */}
            <div className="flex flex-wrap gap-2 justify-end pb-4">
              <Button variant="outline" onClick={handlePrint} className="gap-2">
                <Printer className="h-4 w-4" />
                Print
              </Button>
              <Button variant="outline" onClick={handleExport} className="gap-2">
                <Download className="h-4 w-4" />
                Export JSON
              </Button>
              <div className="relative">
                <Button 
                  variant="outline" 
                  onClick={() => setShowShareOptions(!showShareOptions)} 
                  className="gap-2"
                >
                  <Share2 className="h-4 w-4" />
                  Share
                </Button>
                {showShareOptions && (
                  <div className="absolute bottom-full right-0 mb-2 bg-popover border rounded-lg shadow-lg p-2 min-w-[160px] z-50">
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={handleEmailShare}
                      className="w-full justify-start gap-2"
                    >
                      <Mail className="h-4 w-4" />
                      Email Results
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={handleCopyToClipboard}
                      className="w-full justify-start gap-2"
                    >
                      <Copy className="h-4 w-4" />
                      Copy to Clipboard
                    </Button>
                  </div>
                )}
              </div>
              <Button onClick={handleSaveToLocal} className="gap-2">
                <FileText className="h-4 w-4" />
                Save Review
              </Button>
            </div>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
