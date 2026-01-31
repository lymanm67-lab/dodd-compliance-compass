import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { 
  AlertTriangle, Clock, CheckCircle2, FileText, Phone, 
  AlertCircle, User, Calendar, MapPin, ClipboardList,
  ArrowRight, Download, Printer, Volume2, Save, Plus, X, Send
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { speakText, stopSpeaking } from "@/lib/speechUtils";

// MUI Categories per OAC 5123-17-02
const MUI_CATEGORIES = [
  { id: "abuse", label: "Abuse (Physical, Sexual, Verbal)", severity: "critical", reportTime: "Immediately" },
  { id: "neglect", label: "Neglect", severity: "critical", reportTime: "Immediately" },
  { id: "exploitation", label: "Exploitation (Financial, Other)", severity: "critical", reportTime: "Immediately" },
  { id: "misappropriation", label: "Misappropriation", severity: "high", reportTime: "Immediately" },
  { id: "death", label: "Death", severity: "critical", reportTime: "Immediately" },
  { id: "serious_injury", label: "Serious Injury", severity: "high", reportTime: "3 Calendar Days" },
  { id: "law_enforcement", label: "Law Enforcement Involvement", severity: "high", reportTime: "3 Calendar Days" },
  { id: "missing", label: "Missing Person", severity: "critical", reportTime: "Immediately" },
  { id: "rights_violation", label: "Rights Code Violation", severity: "medium", reportTime: "3 Calendar Days" },
  { id: "prohibited_measures", label: "Prohibited Measures", severity: "high", reportTime: "3 Calendar Days" },
  { id: "peer_to_peer", label: "Peer-to-Peer Act", severity: "medium", reportTime: "3 Calendar Days" },
  { id: "medication_error", label: "Significant Medication Error", severity: "medium", reportTime: "3 Calendar Days" },
  { id: "unapproved_behavior", label: "Unapproved Behavior Support", severity: "medium", reportTime: "3 Calendar Days" },
];

const getWorkflowSteps = (selectedMUI: typeof MUI_CATEGORIES[0] | null) => [
  { id: 1, title: "Ensure Safety", description: "Ensure immediate safety of the individual" },
  { id: 2, title: "Notify Authorities", description: "Call 911 if emergency, notify supervisor" },
  { id: 3, title: "Preserve Evidence", description: "Do not alter scene, document everything" },
  { id: 4, title: "Report to County Board", description: selectedMUI ? `File MUI report within ${selectedMUI.reportTime}` : "File MUI report within required timeframe" },
  { id: 5, title: "Internal Documentation", description: "Complete agency incident report" },
  { id: 6, title: "Follow-Up Actions", description: "Implement corrective measures" },
];

interface IncidentData {
  category: string;
  date: string;
  time: string;
  locations: string[];
  individuals: string[];
  description: string;
  witnesses: string;
  immediateActions: string;
  reportedTo: string;
  staffInvolved: string[];
}

export function IncidentReportingWorkflow() {
  const [activeStep, setActiveStep] = useState(1);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [showReportComplete, setShowReportComplete] = useState(false);
  const [incidentData, setIncidentData] = useState<IncidentData>({
    category: "",
    date: new Date().toISOString().split("T")[0],
    time: new Date().toTimeString().slice(0, 5),
    locations: [""],
    individuals: [""],
    description: "",
    witnesses: "",
    immediateActions: "",
    reportedTo: "",
    staffInvolved: [""],
  });

  const addLocation = () => {
    setIncidentData(prev => ({ ...prev, locations: [...prev.locations, ""] }));
  };

  const removeLocation = (index: number) => {
    setIncidentData(prev => ({
      ...prev,
      locations: prev.locations.filter((_, i) => i !== index)
    }));
  };

  const updateLocation = (index: number, value: string) => {
    setIncidentData(prev => ({
      ...prev,
      locations: prev.locations.map((loc, i) => i === index ? value : loc)
    }));
  };

  const addIndividual = () => {
    setIncidentData(prev => ({ ...prev, individuals: [...prev.individuals, ""] }));
  };

  const removeIndividual = (index: number) => {
    setIncidentData(prev => ({
      ...prev,
      individuals: prev.individuals.filter((_, i) => i !== index)
    }));
  };

  const updateIndividual = (index: number, value: string) => {
    setIncidentData(prev => ({
      ...prev,
      individuals: prev.individuals.map((ind, i) => i === index ? value : ind)
    }));
  };

  const addStaff = () => {
    setIncidentData(prev => ({ ...prev, staffInvolved: [...prev.staffInvolved, ""] }));
  };

  const removeStaff = (index: number) => {
    setIncidentData(prev => ({
      ...prev,
      staffInvolved: prev.staffInvolved.filter((_, i) => i !== index)
    }));
  };

  const updateStaff = (index: number, value: string) => {
    setIncidentData(prev => ({
      ...prev,
      staffInvolved: prev.staffInvolved.map((staff, i) => i === index ? value : staff)
    }));
  };

  const selectedMUI = MUI_CATEGORIES.find(c => c.id === selectedCategory);
  const workflowSteps = getWorkflowSteps(selectedMUI || null);
  const progress = (completedSteps.length / workflowSteps.length) * 100;

  const handleStepComplete = (stepId: number) => {
    if (!completedSteps.includes(stepId)) {
      setCompletedSteps([...completedSteps, stepId]);
      toast.success(`Step ${stepId} completed`);
      if (stepId < workflowSteps.length) {
        setActiveStep(stepId + 1);
      }
    }
  };

  const handleSpeakGuidance = () => {
    const step = workflowSteps.find(s => s.id === activeStep);
    if (step) {
      speakText(`Step ${step.id}: ${step.title}. ${step.description}`);
    }
  };

  const handlePrint = () => {
    window.print();
    toast.success("Print dialog opened");
  };

  const handleSave = () => {
    localStorage.setItem("incident_draft", JSON.stringify({ incidentData, completedSteps, selectedCategory }));
    toast.success("Draft saved locally");
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "critical": return "bg-red-500 text-white";
      case "high": return "bg-orange-500 text-white";
      case "medium": return "bg-yellow-500 text-black";
      default: return "bg-muted text-muted-foreground";
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-display font-bold text-foreground flex items-center gap-2">
            <AlertTriangle className="h-6 w-6 text-primary" />
            MUI Incident Reporting
          </h2>
          <p className="text-muted-foreground text-sm mt-1">
            Ohio Administrative Code 5123-17-02 Compliant Workflow
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleSpeakGuidance}>
            <Volume2 className="h-4 w-4 mr-1" />
            Audio Guide
          </Button>
          <Button variant="outline" size="sm" onClick={handleSave}>
            <Save className="h-4 w-4 mr-1" />
            Save Draft
          </Button>
          <Button variant="outline" size="sm" onClick={handlePrint}>
            <Printer className="h-4 w-4 mr-1" />
            Print
          </Button>
        </div>
      </div>

      {/* Progress Overview */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">Workflow Progress</span>
            <span className="text-sm text-muted-foreground">{completedSteps.length}/{workflowSteps.length} steps</span>
          </div>
          <Progress value={progress} className="h-2" />
          <div className="flex justify-between mt-4 overflow-x-auto pb-2">
            {workflowSteps.map((step) => (
              <div 
                key={step.id}
                className={`flex flex-col items-center min-w-[80px] cursor-pointer transition-all ${
                  activeStep === step.id ? "scale-110" : ""
                }`}
                onClick={() => setActiveStep(step.id)}
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                  completedSteps.includes(step.id) 
                    ? "bg-[hsl(var(--traffic-green))] text-white" 
                    : activeStep === step.id
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground"
                }`}>
                  {completedSteps.includes(step.id) ? <CheckCircle2 className="h-4 w-4" /> : step.id}
                </div>
                <span className="text-xs text-center mt-1 text-muted-foreground hidden sm:block">
                  {step.title}
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left: Category Selection */}
        <div className="lg:col-span-1 space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <ClipboardList className="h-4 w-4" />
                MUI Category
              </CardTitle>
              <CardDescription>Select the incident type</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2 max-h-[400px] overflow-y-auto">
              {MUI_CATEGORIES.map((category) => (
                <div
                  key={category.id}
                  className={`p-3 rounded-lg border cursor-pointer transition-all ${
                    selectedCategory === category.id
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-primary/50"
                  }`}
                  onClick={() => {
                    setSelectedCategory(category.id);
                    setIncidentData(prev => ({ ...prev, category: category.id }));
                  }}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-sm font-medium">{category.label}</span>
                    <Badge className={`text-xs ${getSeverityColor(category.severity)}`}>
                      {category.severity}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-1 mt-1">
                    <Clock className="h-3 w-3 text-muted-foreground" />
                    <span className="text-xs text-muted-foreground">Report: {category.reportTime}</span>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {selectedMUI && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Card className="border-primary">
                <CardContent className="pt-4">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium">Required Reporting</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        This incident must be reported to the County Board <strong>{selectedMUI.reportTime}</strong>.
                      </p>
                      {selectedMUI.severity === "critical" && (
                        <div className="mt-2 p-2 bg-red-500/10 rounded text-xs text-red-600 dark:text-red-400">
                          <Phone className="h-3 w-3 inline mr-1" />
                          Call 911 if there is immediate danger
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </div>

        {/* Right: Workflow Steps & Form */}
        <div className="lg:col-span-2">
          <Tabs value={`step-${activeStep}`} className="w-full">
            <TabsList className="w-full justify-start overflow-x-auto">
              {workflowSteps.map((step) => (
                <TabsTrigger 
                  key={step.id} 
                  value={`step-${step.id}`}
                  onClick={() => setActiveStep(step.id)}
                  className="flex items-center gap-1"
                >
                  {completedSteps.includes(step.id) && (
                    <CheckCircle2 className="h-3 w-3 text-[hsl(var(--traffic-green))]" />
                  )}
                  {step.id}. {step.title}
                </TabsTrigger>
              ))}
            </TabsList>

            {workflowSteps.map((step) => (
              <TabsContent key={step.id} value={`step-${step.id}`}>
                <AnimatePresence mode="wait">
                  <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                  >
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <span className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm">
                            {step.id}
                          </span>
                          {step.title}
                        </CardTitle>
                        <CardDescription>{step.description}</CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        {step.id === 1 && (
                          <div className="space-y-4">
                            <div className="p-4 bg-red-500/10 rounded-lg border border-red-500/20">
                              <h4 className="font-medium text-red-600 dark:text-red-400 mb-2">
                                Immediate Safety Checklist
                              </h4>
                              <div className="space-y-2">
                                {[
                                  "Individual is removed from immediate danger",
                                  "Medical attention provided if needed",
                                  "Other individuals in the area are safe",
                                  "Staff maintains supervision of individual"
                                ].map((item, idx) => (
                                  <div key={idx} className="flex items-center gap-2">
                                    <Checkbox id={`safety-${idx}`} />
                                    <Label htmlFor={`safety-${idx}`} className="text-sm">{item}</Label>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                        )}

                        {step.id === 2 && (
                          <div className="space-y-4">
                            <div className="grid sm:grid-cols-2 gap-4">
                              <div className="p-4 bg-muted rounded-lg text-center">
                                <Phone className="h-8 w-8 mx-auto mb-2 text-red-500" />
                                <p className="font-medium">Emergency</p>
                                <p className="text-2xl font-bold">911</p>
                              </div>
                              <div className="p-4 bg-muted rounded-lg text-center">
                                <Phone className="h-8 w-8 mx-auto mb-2 text-primary" />
                                <p className="font-medium">County Board</p>
                                <Input 
                                  placeholder="Enter phone number"
                                  value={incidentData.reportedTo}
                                  onChange={(e) => setIncidentData(prev => ({ ...prev, reportedTo: e.target.value }))}
                                  className="mt-2 text-center"
                                />
                              </div>
                            </div>
                            <div className="space-y-2">
                              {[
                                "Called 911 (if emergency)",
                                "Notified immediate supervisor",
                                "Contacted County Board MUI line",
                                "Documented time of all calls"
                              ].map((item, idx) => (
                                <div key={idx} className="flex items-center gap-2">
                                  <Checkbox id={`notify-${idx}`} />
                                  <Label htmlFor={`notify-${idx}`} className="text-sm">{item}</Label>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {step.id === 3 && (
                          <div className="space-y-4">
                            <div className="p-4 bg-yellow-500/10 rounded-lg border border-yellow-500/20">
                              <h4 className="font-medium text-yellow-600 dark:text-yellow-400 mb-2">
                                Evidence Preservation
                              </h4>
                              <ul className="text-sm space-y-1 text-muted-foreground">
                                <li>• Do NOT clean, move, or alter the scene</li>
                                <li>• Take photos if appropriate and allowed</li>
                                <li>• Secure any physical evidence</li>
                                <li>• Note exact positions of objects</li>
                              </ul>
                            </div>
                            <div className="space-y-2">
                              <Label>Witness Names & Contact Info</Label>
                              <Textarea 
                                placeholder="List all witnesses present..."
                                value={incidentData.witnesses}
                                onChange={(e) => setIncidentData(prev => ({ ...prev, witnesses: e.target.value }))}
                              />
                            </div>
                          </div>
                        )}

                        {step.id === 4 && (
                          <div className="space-y-4">
                            {/* Timeframe Alert */}
                            {selectedMUI && (
                              <div className={`p-4 rounded-lg border ${
                                selectedMUI.severity === "critical" 
                                  ? "bg-red-500/10 border-red-500/30" 
                                  : selectedMUI.severity === "high"
                                  ? "bg-orange-500/10 border-orange-500/30"
                                  : "bg-yellow-500/10 border-yellow-500/30"
                              }`}>
                                <div className="flex items-start gap-3">
                                  <Clock className={`h-5 w-5 mt-0.5 ${
                                    selectedMUI.severity === "critical" ? "text-red-500" : 
                                    selectedMUI.severity === "high" ? "text-orange-500" : "text-yellow-500"
                                  }`} />
                                  <div>
                                    <h4 className="font-semibold text-sm">Required Reporting Timeframe</h4>
                                    <p className="text-sm text-muted-foreground mt-1">
                                      <strong>{selectedMUI.label}</strong> must be reported to the County Board{" "}
                                      <Badge className={`${getSeverityColor(selectedMUI.severity)} ml-1`}>
                                        {selectedMUI.reportTime}
                                      </Badge>
                                    </p>
                                    <p className="text-xs text-muted-foreground mt-2">
                                      {selectedMUI.reportTime === "Immediately" 
                                        ? "Critical incidents require immediate verbal notification followed by written report within 24 hours."
                                        : "Standard incidents must be reported within 3 calendar days of discovery."
                                      }
                                    </p>
                                  </div>
                                </div>
                              </div>
                            )}

                            <div className="grid sm:grid-cols-2 gap-4">
                              <div>
                                <Label>Incident Date</Label>
                                <Input 
                                  type="date" 
                                  value={incidentData.date}
                                  onChange={(e) => setIncidentData(prev => ({ ...prev, date: e.target.value }))}
                                />
                              </div>
                              <div>
                                <Label>Incident Time</Label>
                                <Input 
                                  type="time" 
                                  value={incidentData.time}
                                  onChange={(e) => setIncidentData(prev => ({ ...prev, time: e.target.value }))}
                                />
                              </div>
                            </div>

                            {/* Multiple Locations */}
                            <div className="space-y-2">
                              <div className="flex items-center justify-between">
                                <Label className="flex items-center gap-2">
                                  <MapPin className="h-4 w-4 text-muted-foreground" />
                                  Location(s)
                                </Label>
                                <Button 
                                  type="button" 
                                  variant="ghost" 
                                  size="sm"
                                  onClick={addLocation}
                                  className="text-primary hover:text-primary/80"
                                >
                                  <Plus className="h-4 w-4 mr-1" />
                                  Add Location
                                </Button>
                              </div>
                              {incidentData.locations.map((loc, index) => (
                                <div key={index} className="flex gap-2">
                                  <Input 
                                    placeholder={`Location ${index + 1} - Where did the incident occur?`}
                                    value={loc}
                                    onChange={(e) => updateLocation(index, e.target.value)}
                                  />
                                  {incidentData.locations.length > 1 && (
                                    <Button 
                                      type="button"
                                      variant="ghost" 
                                      size="icon"
                                      onClick={() => removeLocation(index)}
                                      className="shrink-0 text-destructive hover:text-destructive/80"
                                    >
                                      <X className="h-4 w-4" />
                                    </Button>
                                  )}
                                </div>
                              ))}
                            </div>

                            {/* Multiple Individuals */}
                            <div className="space-y-2">
                              <div className="flex items-center justify-between">
                                <Label className="flex items-center gap-2">
                                  <User className="h-4 w-4 text-muted-foreground" />
                                  Individual(s) Involved
                                </Label>
                                <Button 
                                  type="button" 
                                  variant="ghost" 
                                  size="sm"
                                  onClick={addIndividual}
                                  className="text-primary hover:text-primary/80"
                                >
                                  <Plus className="h-4 w-4 mr-1" />
                                  Add Individual
                                </Button>
                              </div>
                              {incidentData.individuals.map((ind, index) => (
                                <div key={index} className="flex gap-2">
                                  <Input 
                                    placeholder={`Individual ${index + 1} - Name of person involved`}
                                    value={ind}
                                    onChange={(e) => updateIndividual(index, e.target.value)}
                                  />
                                  {incidentData.individuals.length > 1 && (
                                    <Button 
                                      type="button"
                                      variant="ghost" 
                                      size="icon"
                                      onClick={() => removeIndividual(index)}
                                      className="shrink-0 text-destructive hover:text-destructive/80"
                                    >
                                      <X className="h-4 w-4" />
                                    </Button>
                                  )}
                                </div>
                              ))}
                            </div>

                            <div>
                              <Label>Description of Incident</Label>
                              <Textarea 
                                placeholder="Provide a detailed, objective description..."
                                rows={4}
                                value={incidentData.description}
                                onChange={(e) => setIncidentData(prev => ({ ...prev, description: e.target.value }))}
                              />
                            </div>

                            {/* Report Complete Alert */}
                            {showReportComplete && (
                              <motion.div
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="p-4 rounded-lg bg-[hsl(var(--traffic-green))]/10 border border-[hsl(var(--traffic-green))]/30"
                              >
                                <div className="flex items-center gap-2 text-[hsl(var(--traffic-green))]">
                                  <CheckCircle2 className="h-5 w-5" />
                                  <span className="font-semibold">County Board Report Complete</span>
                                </div>
                                <p className="text-sm text-muted-foreground mt-1">
                                  Your report has been prepared. Use the buttons below to save or print your official report.
                                </p>
                              </motion.div>
                            )}

                            {/* Save, Print & Complete Actions */}
                            <div className="flex flex-wrap gap-2 pt-4 border-t border-dashed">
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={() => {
                                  localStorage.setItem("county_board_report_draft", JSON.stringify({
                                    ...incidentData,
                                    category: selectedCategory,
                                    categoryLabel: selectedMUI?.label,
                                    reportTime: selectedMUI?.reportTime,
                                    savedAt: new Date().toISOString()
                                  }));
                                  toast.success("County Board report saved locally");
                                }}
                              >
                                <Save className="h-4 w-4 mr-1" />
                                Save Report
                              </Button>
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={() => {
                                  const locationsHtml = incidentData.locations.filter(l => l).length > 0
                                    ? incidentData.locations.filter(l => l).map((loc, i) => `<li>${loc}</li>`).join('')
                                    : '<li>Not specified</li>';
                                  const individualsHtml = incidentData.individuals.filter(i => i).length > 0
                                    ? incidentData.individuals.filter(i => i).map((ind, i) => `<li>${ind}</li>`).join('')
                                    : '<li>Not specified</li>';
                                    
                                  const printContent = `
                                    <html>
                                    <head>
                                      <title>MUI Report to County Board</title>
                                      <style>
                                        body { font-family: Arial, sans-serif; padding: 40px; max-width: 800px; margin: 0 auto; }
                                        h1 { color: #1a1a1a; border-bottom: 2px solid #0066cc; padding-bottom: 10px; }
                                        .header-info { background: #f5f5f5; padding: 15px; border-radius: 8px; margin-bottom: 20px; }
                                        .field { margin-bottom: 15px; }
                                        .field label { font-weight: bold; display: block; margin-bottom: 5px; color: #333; }
                                        .field-value { padding: 10px; background: #fafafa; border: 1px solid #ddd; border-radius: 4px; min-height: 20px; }
                                        .field-value ul { margin: 0; padding-left: 20px; }
                                        .timeframe { background: #fff3cd; padding: 10px; border-radius: 4px; border-left: 4px solid #ffc107; margin-bottom: 20px; }
                                        .alert { background: #f8d7da; padding: 10px; border-radius: 4px; border-left: 4px solid #dc3545; margin-bottom: 20px; }
                                        .footer { margin-top: 40px; padding-top: 20px; border-top: 1px solid #ddd; font-size: 12px; color: #666; }
                                        @media print { body { padding: 20px; } }
                                      </style>
                                    </head>
                                    <body>
                                      <h1>MUI Incident Report to County Board</h1>
                                      <div class="header-info">
                                        <strong>OAC 5123-17-02 Compliant Report</strong><br/>
                                        Generated: ${new Date().toLocaleString()}
                                      </div>
                                      ${selectedMUI ? `
                                        <div class="${selectedMUI.severity === 'critical' ? 'alert' : 'timeframe'}">
                                          <strong>Category:</strong> ${selectedMUI.label}<br/>
                                          <strong>Required Reporting Timeframe:</strong> ${selectedMUI.reportTime}<br/>
                                          <small>${selectedMUI.reportTime === 'Immediately' 
                                            ? 'Critical incidents require immediate verbal notification followed by written report within 24 hours.'
                                            : 'Standard incidents must be reported within 3 calendar days of discovery.'}</small>
                                        </div>
                                      ` : ''}
                                      <div class="field">
                                        <label>Incident Date</label>
                                        <div class="field-value">${incidentData.date || 'Not specified'}</div>
                                      </div>
                                      <div class="field">
                                        <label>Incident Time</label>
                                        <div class="field-value">${incidentData.time || 'Not specified'}</div>
                                      </div>
                                      <div class="field">
                                        <label>Location(s)</label>
                                        <div class="field-value"><ul>${locationsHtml}</ul></div>
                                      </div>
                                      <div class="field">
                                        <label>Individual(s) Involved</label>
                                        <div class="field-value"><ul>${individualsHtml}</ul></div>
                                      </div>
                                      <div class="field">
                                        <label>Description of Incident</label>
                                        <div class="field-value">${incidentData.description || 'Not specified'}</div>
                                      </div>
                                      <div class="footer">
                                        <p>This report was generated using the Compliance Compass MUI Incident Reporting Workflow.</p>
                                        <p>Retain this document for your records and submit to the County Board as required.</p>
                                      </div>
                                    </body>
                                    </html>
                                  `;
                                  const printWindow = window.open('', '_blank');
                                  if (printWindow) {
                                    printWindow.document.write(printContent);
                                    printWindow.document.close();
                                    printWindow.print();
                                  }
                                  toast.success("Print dialog opened for County Board report");
                                }}
                              >
                                <Printer className="h-4 w-4 mr-1" />
                                Print Report
                              </Button>
                              <Button 
                                size="sm"
                                onClick={() => {
                                  setShowReportComplete(true);
                                  localStorage.setItem("county_board_report_completed", JSON.stringify({
                                    ...incidentData,
                                    category: selectedCategory,
                                    categoryLabel: selectedMUI?.label,
                                    reportTime: selectedMUI?.reportTime,
                                    completedAt: new Date().toISOString()
                                  }));
                                  toast.success("County Board report marked as complete!");
                                }}
                                className="bg-primary hover:bg-primary/90"
                              >
                                <Send className="h-4 w-4 mr-1" />
                                Complete Report
                              </Button>
                            </div>
                          </div>
                        )}

                        {step.id === 5 && (
                          <div className="space-y-4">
                            <div className="space-y-2">
                              <Label>Staff Involved</Label>
                              {incidentData.staffInvolved.map((staff, index) => (
                                <div key={index} className="flex gap-2">
                                  <Input 
                                    placeholder={`Staff member ${index + 1} name/role...`}
                                    value={staff}
                                    onChange={(e) => updateStaff(index, e.target.value)}
                                  />
                                  {incidentData.staffInvolved.length > 1 && (
                                    <Button 
                                      type="button" 
                                      variant="outline" 
                                      size="icon"
                                      onClick={() => removeStaff(index)}
                                    >
                                      <X className="h-4 w-4" />
                                    </Button>
                                  )}
                                </div>
                              ))}
                              <Button 
                                type="button" 
                                variant="outline" 
                                size="sm" 
                                onClick={addStaff}
                                className="mt-2"
                              >
                                <Plus className="h-4 w-4 mr-1" />
                                Add Staff Member
                              </Button>
                            </div>
                            <div>
                              <Label>Immediate Actions Taken</Label>
                              <Textarea 
                                placeholder="What immediate actions were taken?"
                                value={incidentData.immediateActions}
                                onChange={(e) => setIncidentData(prev => ({ ...prev, immediateActions: e.target.value }))}
                              />
                            </div>
                            <div className="space-y-2">
                              {[
                                "Completed agency incident report form",
                                "Attached any photos/evidence",
                                "Obtained supervisor signature",
                                "Copied to personnel file (if applicable)"
                              ].map((item, idx) => (
                                <div key={idx} className="flex items-center gap-2">
                                  <Checkbox id={`doc-${idx}`} />
                                  <Label htmlFor={`doc-${idx}`} className="text-sm">{item}</Label>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {step.id === 6 && (
                          <div className="space-y-4">
                            <div className="p-4 bg-[hsl(var(--traffic-green))]/10 rounded-lg border border-[hsl(var(--traffic-green))]/20">
                              <h4 className="font-medium text-[hsl(var(--traffic-green))] mb-2">
                                Follow-Up Actions
                              </h4>
                              <div className="space-y-2">
                                {[
                                  "Review and update individual's ISP if needed",
                                  "Implement additional safeguards",
                                  "Schedule staff training/retraining",
                                  "Document corrective actions taken",
                                  "Set reminder for investigation follow-up"
                                ].map((item, idx) => (
                                  <div key={idx} className="flex items-center gap-2">
                                    <Checkbox id={`followup-${idx}`} />
                                    <Label htmlFor={`followup-${idx}`} className="text-sm">{item}</Label>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                        )}

                        <div className="flex justify-between pt-4 border-t">
                          <Button 
                            variant="outline" 
                            onClick={() => setActiveStep(Math.max(1, activeStep - 1))}
                            disabled={activeStep === 1}
                          >
                            Previous
                          </Button>
                          <Button 
                            onClick={() => handleStepComplete(step.id)}
                            disabled={completedSteps.includes(step.id)}
                          >
                            {completedSteps.includes(step.id) ? (
                              <>
                                <CheckCircle2 className="h-4 w-4 mr-1" />
                                Completed
                              </>
                            ) : (
                              <>
                                Mark Complete
                                <ArrowRight className="h-4 w-4 ml-1" />
                              </>
                            )}
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                </AnimatePresence>
              </TabsContent>
            ))}
          </Tabs>
        </div>
      </div>

      {/* Completion Summary */}
      {completedSteps.length === workflowSteps.length && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <Card className="border-[hsl(var(--traffic-green))] bg-[hsl(var(--traffic-green))]/5">
            <CardContent className="pt-6 text-center">
              <CheckCircle2 className="h-12 w-12 text-[hsl(var(--traffic-green))] mx-auto mb-4" />
              <h3 className="text-xl font-bold text-foreground">Workflow Complete</h3>
              <p className="text-muted-foreground mt-2">
                All MUI reporting steps have been completed. Remember to follow up on any pending investigations.
              </p>
              <div className="flex justify-center gap-4 mt-4">
                <Button variant="outline" onClick={handlePrint}>
                  <Printer className="h-4 w-4 mr-1" />
                  Print Report
                </Button>
                <Button>
                  <Download className="h-4 w-4 mr-1" />
                  Export PDF
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </div>
  );
}
