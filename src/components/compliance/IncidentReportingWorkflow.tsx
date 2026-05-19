import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { IncidentCategorySelector, MUI_CATEGORIES, MUICategory } from "@/components/incident/IncidentCategorySelector";
import { IncidentStepper } from "@/components/incident/IncidentStepper";
import { IncidentStepContent, IncidentData } from "@/components/incident/IncidentStepContent";
import { IncidentReportActions, IncidentCompletionCard } from "@/components/incident/IncidentReportActions";
import { useDemo } from "@/contexts/DemoContext";
import { DEMO_INCIDENTS } from "@/hooks/useIncidentDemoData";
import { openPrintableContent } from "@/lib/pdfExportUtils";
import { PDF_BRANDING, getPDFHeader, getPDFFooter, getPDFHeaderStyles } from "@/lib/pdfBranding";

const WORKFLOW_STEPS = [
  { id: 1, title: "Ensure Safety First", shortTitle: "Safety" },
  { id: 2, title: "Notify Authorities", shortTitle: "Notify" },
  { id: 3, title: "Preserve Evidence", shortTitle: "Evidence" },
  { id: 4, title: "Report to County Board", shortTitle: "Report" },
  { id: 5, title: "Internal Documentation", shortTitle: "Document" },
  { id: 6, title: "Follow-Up Actions", shortTitle: "Follow-Up" },
];

export function IncidentReportingWorkflow() {
  const [activeStep, setActiveStep] = useState(1);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const { isDemoMode } = useDemo();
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

  // Load saved draft on mount
  useEffect(() => {
    // Load demo data when demo mode is active
    if (isDemoMode) {
      const scenario = DEMO_INCIDENTS[0]; // Use first scenario by default
      if (scenario) {
        setIncidentData(scenario.data);
        setSelectedCategory(scenario.category);
        setCompletedSteps(scenario.completedSteps);
        const firstIncomplete = [1, 2, 3, 4, 5, 6].find(s => !scenario.completedSteps.includes(s));
        if (firstIncomplete) {
          setActiveStep(firstIncomplete);
        }
        return;
      }
    }
    
    const saved = localStorage.getItem("incident_draft");
    if (saved) {
      try {
        const data = JSON.parse(saved);
        if (data.incidentData) {
          setIncidentData(data.incidentData);
        }
        if (data.category) {
          setSelectedCategory(data.category);
        }
        if (data.completedSteps && Array.isArray(data.completedSteps)) {
          setCompletedSteps(data.completedSteps);
          // Set active step to first incomplete step
          const firstIncomplete = [1, 2, 3, 4, 5, 6].find(s => !data.completedSteps.includes(s));
          if (firstIncomplete) {
            setActiveStep(firstIncomplete);
          }
        }
      } catch (e) {
        console.error("Failed to load draft:", e);
      }
    }
  }, [isDemoMode]);

  const selectedMUI = MUI_CATEGORIES.find(c => c.id === selectedCategory) || null;
  const progress = (completedSteps.length / WORKFLOW_STEPS.length) * 100;
  const isWorkflowComplete = completedSteps.length === WORKFLOW_STEPS.length;

  const handleCategorySelect = (category: MUICategory) => {
    setSelectedCategory(category.id);
    setIncidentData(prev => ({ ...prev, category: category.id }));
  };

  const handleDataChange = (data: Partial<IncidentData>) => {
    setIncidentData(prev => ({ ...prev, ...data }));
  };

  const handleStepComplete = () => {
    if (!completedSteps.includes(activeStep)) {
      setCompletedSteps(prev => [...prev, activeStep]);
      toast.success(`Step ${activeStep} completed`);
      if (activeStep < WORKFLOW_STEPS.length) {
        setActiveStep(activeStep + 1);
      }
    }
  };

  const handlePrevious = () => {
    if (activeStep > 1) {
      setActiveStep(activeStep - 1);
    }
  };

  // Dynamic list handlers
  const addLocation = () => setIncidentData(prev => ({ ...prev, locations: [...prev.locations, ""] }));
  const removeLocation = (i: number) => setIncidentData(prev => ({ ...prev, locations: prev.locations.filter((_, idx) => idx !== i) }));
  const updateLocation = (i: number, v: string) => setIncidentData(prev => ({ ...prev, locations: prev.locations.map((loc, idx) => idx === i ? v : loc) }));

  const addIndividual = () => setIncidentData(prev => ({ ...prev, individuals: [...prev.individuals, ""] }));
  const removeIndividual = (i: number) => setIncidentData(prev => ({ ...prev, individuals: prev.individuals.filter((_, idx) => idx !== i) }));
  const updateIndividual = (i: number, v: string) => setIncidentData(prev => ({ ...prev, individuals: prev.individuals.map((ind, idx) => idx === i ? v : ind) }));

  const addStaff = () => setIncidentData(prev => ({ ...prev, staffInvolved: [...prev.staffInvolved, ""] }));
  const removeStaff = (i: number) => setIncidentData(prev => ({ ...prev, staffInvolved: prev.staffInvolved.filter((_, idx) => idx !== i) }));
  const updateStaff = (i: number, v: string) => setIncidentData(prev => ({ ...prev, staffInvolved: prev.staffInvolved.map((staff, idx) => idx === i ? v : staff) }));

  const handlePrint = () => {
    // Trigger print from actions component
  };

  const handleExport = () => {
    toast.info("PDF export coming soon");
  };

  const handleStartNew = () => {
    setActiveStep(1);
    setCompletedSteps([]);
    setSelectedCategory("");
    setIncidentData({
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
    localStorage.removeItem("incident_draft");
    toast.success("Started new report");
  };

  return (
    <div className="space-y-6">
      {/* Progress Bar */}
      <Card id="timeline-indicator" className="transition-all duration-300">
        <CardContent className="py-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">Progress</span>
            <span className="text-sm text-foreground">
              {completedSteps.length} of {WORKFLOW_STEPS.length} steps
            </span>
          </div>
          <Progress value={progress} className="h-2" />
        </CardContent>
      </Card>

      {/* Stepper */}
      <div id="workflow-stepper" className="transition-all duration-300">
        <IncidentStepper
          steps={WORKFLOW_STEPS}
          activeStep={activeStep}
          completedSteps={completedSteps}
          onStepClick={setActiveStep}
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left: Category Selector */}
        <div id="category-selector" className="lg:col-span-1 transition-all duration-300">
          <IncidentCategorySelector
            selectedCategory={selectedCategory}
            onSelect={handleCategorySelect}
          />
        </div>

        {/* Right: Workflow Content */}
        <div className="lg:col-span-2 space-y-4">
          {/* Actions Bar */}
          <div id="print-report" className="transition-all duration-300">
            <IncidentReportActions
              incidentData={incidentData}
              selectedMUI={selectedMUI}
              activeStep={activeStep}
              totalSteps={WORKFLOW_STEPS.length}
            />
          </div>

          {/* Step Content */}
          {!isWorkflowComplete ? (
            <AnimatePresence mode="wait">
              <div id="documentation-form" className="transition-all duration-300">
                <IncidentStepContent
                  key={activeStep}
                  step={activeStep}
                  selectedMUI={selectedMUI}
                  incidentData={incidentData}
                  onDataChange={handleDataChange}
                  onAddLocation={addLocation}
                  onRemoveLocation={removeLocation}
                  onUpdateLocation={updateLocation}
                  onAddIndividual={addIndividual}
                  onRemoveIndividual={removeIndividual}
                  onUpdateIndividual={updateIndividual}
                  onAddStaff={addStaff}
                  onRemoveStaff={removeStaff}
                  onUpdateStaff={updateStaff}
                  onComplete={handleStepComplete}
                  onPrevious={handlePrevious}
                  isCompleted={completedSteps.includes(activeStep)}
                  isFirstStep={activeStep === 1}
                />
              </div>
            </AnimatePresence>
          ) : (
            <IncidentCompletionCard
              onPrint={handlePrint}
              onExport={handleExport}
              onStartNew={handleStartNew}
            />
          )}
        </div>
      </div>
    </div>
  );
}
