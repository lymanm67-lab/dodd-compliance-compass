import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { 
  Phone, MapPin, User, Clock, Plus, X, 
  CheckCircle2, ArrowRight, ArrowLeft, Shield, Camera, FlaskConical
} from "lucide-react";
import { motion } from "framer-motion";
import { MUICategory } from "./IncidentCategorySelector";
import { IncidentStepTTSGuide } from "./IncidentStepTTSGuide";
import { useDemo } from "@/contexts/DemoContext";

export interface IncidentData {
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

interface IncidentStepContentProps {
  step: number;
  selectedMUI: MUICategory | null;
  incidentData: IncidentData;
  onDataChange: (data: Partial<IncidentData>) => void;
  onAddLocation: () => void;
  onRemoveLocation: (index: number) => void;
  onUpdateLocation: (index: number, value: string) => void;
  onAddIndividual: () => void;
  onRemoveIndividual: (index: number) => void;
  onUpdateIndividual: (index: number, value: string) => void;
  onAddStaff: () => void;
  onRemoveStaff: (index: number) => void;
  onUpdateStaff: (index: number, value: string) => void;
  onComplete: () => void;
  onPrevious: () => void;
  isCompleted: boolean;
  isFirstStep: boolean;
}

export function IncidentStepContent({
  step,
  selectedMUI,
  incidentData,
  onDataChange,
  onAddLocation,
  onRemoveLocation,
  onUpdateLocation,
  onAddIndividual,
  onRemoveIndividual,
  onUpdateIndividual,
  onAddStaff,
  onRemoveStaff,
  onUpdateStaff,
  onComplete,
  onPrevious,
  isCompleted,
  isFirstStep,
}: IncidentStepContentProps) {
  const stepConfigs = [
    { title: "Ensure Safety First", description: "Make sure everyone is safe before proceeding" },
    { title: "Notify Authorities", description: "Contact emergency services and supervisor" },
    { title: "Preserve Evidence", description: "Document the scene without altering anything" },
    { title: "Report to County Board", description: "Complete the official incident report" },
    { title: "Internal Documentation", description: "Complete agency records and documentation" },
    { title: "Follow-Up Actions", description: "Plan and document corrective measures" },
  ];

  const config = stepConfigs[step - 1];
  const { isDemoMode } = useDemo();

  const ChecklistItem = ({ id, label }: { id: string; label: string }) => (
    <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors">
      <Checkbox id={id} className="mt-0.5" />
      <Label htmlFor={id} className="text-sm cursor-pointer flex-1">{label}</Label>
    </div>
  );

  const DynamicListField = ({
    items,
    label,
    icon: Icon,
    placeholder,
    onAdd,
    onRemove,
    onUpdate,
  }: {
    items: string[];
    label: string;
    icon: React.ElementType;
    placeholder: string;
    onAdd: () => void;
    onRemove: (i: number) => void;
    onUpdate: (i: number, v: string) => void;
  }) => (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <Label className="flex items-center gap-2">
          <Icon className="h-4 w-4 text-muted-foreground" />
          {label}
        </Label>
        <Button type="button" variant="ghost" size="sm" onClick={onAdd} className="h-8 text-xs">
          <Plus className="h-3 w-3 mr-1" />
          Add
        </Button>
      </div>
      <div className="space-y-2">
        {items.map((item, index) => (
          <div key={index} className="flex gap-2">
            <Input
              placeholder={`${placeholder} ${index + 1}`}
              value={item}
              onChange={(e) => onUpdate(index, e.target.value)}
              className="flex-1"
            />
            {items.length > 1 && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => onRemove(index)}
                className="shrink-0 h-10 w-10 text-destructive hover:text-destructive hover:bg-destructive/10"
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <motion.div
      key={step}
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.2 }}
    >
      <Card>
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold flex-shrink-0">
              {step}
            </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <CardTitle className="text-base sm:text-lg">{config.title}</CardTitle>
                  {isDemoMode && (
                    <Badge variant="secondary" className="bg-emerald-500/20 text-emerald-700 text-xs gap-1 flex-shrink-0">
                      <FlaskConical className="h-3 w-3" />
                      <span className="hidden sm:inline">Demo</span>
                    </Badge>
                  )}
                </div>
              <CardDescription>{config.description}</CardDescription>
            </div>
          </div>
            <IncidentStepTTSGuide step={step} />
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Step 1: Safety */}
          {step === 1 && (
            <div className="space-y-3">
              <div className="p-4 rounded-lg bg-destructive/10 border border-destructive/20">
                <div className="flex items-center gap-2 text-destructive font-semibold mb-3">
                  <Shield className="h-5 w-5" />
                  Safety Checklist
                </div>
                <div className="space-y-2">
                  <ChecklistItem id="s1" label="Individual is removed from immediate danger" />
                  <ChecklistItem id="s2" label="Medical attention provided if needed" />
                  <ChecklistItem id="s3" label="Other individuals in area are safe" />
                  <ChecklistItem id="s4" label="Staff maintains supervision" />
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Notify */}
          {step === 2 && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="p-4 rounded-lg bg-destructive/10 border border-destructive/20 text-center">
                  <Phone className="h-8 w-8 mx-auto mb-2 text-destructive" />
                  <p className="text-sm font-medium text-destructive">Emergency</p>
                  <p className="text-2xl font-bold">911</p>
                </div>
                <div className="p-4 rounded-lg bg-primary/10 border border-primary/20 text-center">
                  <Phone className="h-8 w-8 mx-auto mb-2 text-primary" />
                  <p className="text-sm font-medium text-primary">County Board</p>
                  <Input
                    placeholder="Phone #"
                    value={incidentData.reportedTo}
                    onChange={(e) => onDataChange({ reportedTo: e.target.value })}
                    className="mt-2 text-center text-sm"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <ChecklistItem id="n1" label="Called 911 (if emergency)" />
                <ChecklistItem id="n2" label="Notified immediate supervisor" />
                <ChecklistItem id="n3" label="Contacted County Board MUI line" />
                <ChecklistItem id="n4" label="Documented time of all calls" />
              </div>
            </div>
          )}

          {/* Step 3: Preserve */}
          {step === 3 && (
            <div className="space-y-4">
              <div className="p-4 rounded-lg bg-amber-500/10 border border-amber-500/20">
                <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 font-semibold mb-2">
                  <Camera className="h-5 w-5" />
                  Evidence Guidelines
                </div>
                <ul className="text-sm space-y-1 text-muted-foreground">
                  <li>• Do NOT clean, move, or alter the scene</li>
                  <li>• Take photos if appropriate and allowed</li>
                  <li>• Secure any physical evidence</li>
                  <li>• Note exact positions of objects</li>
                </ul>
              </div>
              <div className="space-y-2">
                <Label>Witness Information</Label>
                <Textarea
                  placeholder="List all witnesses present with contact information..."
                  value={incidentData.witnesses}
                  onChange={(e) => onDataChange({ witnesses: e.target.value })}
                  rows={3}
                />
              </div>
            </div>
          )}

          {/* Step 4: Report */}
          {step === 4 && (
            <div className="space-y-4">
              {selectedMUI && (
                <div className={`p-3 rounded-lg border ${
                  selectedMUI.severity === "critical" 
                    ? "bg-destructive/10 border-destructive/30" 
                    : "bg-amber-500/10 border-amber-500/30"
                }`}>
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4" />
                    <span className="text-sm font-medium">
                      {selectedMUI.label} - Report{" "}
                      <Badge variant="secondary" className="ml-1">{selectedMUI.reportTime}</Badge>
                    </span>
                  </div>
                </div>
              )}
              
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs">Date</Label>
                  <Input
                    type="date"
                    value={incidentData.date}
                    onChange={(e) => onDataChange({ date: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Time</Label>
                  <Input
                    type="time"
                    value={incidentData.time}
                    onChange={(e) => onDataChange({ time: e.target.value })}
                  />
                </div>
              </div>

              <DynamicListField
                items={incidentData.locations}
                label="Location(s)"
                icon={MapPin}
                placeholder="Location"
                onAdd={onAddLocation}
                onRemove={onRemoveLocation}
                onUpdate={onUpdateLocation}
              />

              <DynamicListField
                items={incidentData.individuals}
                label="Individual(s) Involved"
                icon={User}
                placeholder="Individual name"
                onAdd={onAddIndividual}
                onRemove={onRemoveIndividual}
                onUpdate={onUpdateIndividual}
              />

              <div className="space-y-1.5">
                <Label className="text-xs">Description of Incident</Label>
                <Textarea
                  placeholder="Provide a detailed, objective description of what occurred..."
                  value={incidentData.description}
                  onChange={(e) => onDataChange({ description: e.target.value })}
                  rows={4}
                />
              </div>
            </div>
          )}

          {/* Step 5: Internal Docs */}
          {step === 5 && (
            <div className="space-y-4">
              <DynamicListField
                items={incidentData.staffInvolved}
                label="Staff Involved"
                icon={User}
                placeholder="Staff member"
                onAdd={onAddStaff}
                onRemove={onRemoveStaff}
                onUpdate={onUpdateStaff}
              />

              <div className="space-y-1.5">
                <Label className="text-xs">Immediate Actions Taken</Label>
                <Textarea
                  placeholder="What immediate actions were taken to address the situation?"
                  value={incidentData.immediateActions}
                  onChange={(e) => onDataChange({ immediateActions: e.target.value })}
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <ChecklistItem id="d1" label="Completed agency incident report form" />
                <ChecklistItem id="d2" label="Attached any photos/evidence" />
                <ChecklistItem id="d3" label="Obtained supervisor signature" />
                <ChecklistItem id="d4" label="Copied to personnel file (if applicable)" />
              </div>
            </div>
          )}

          {/* Step 6: Follow-up */}
          {step === 6 && (
            <div className="space-y-4">
              <div className="p-4 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-semibold mb-3">
                  <CheckCircle2 className="h-5 w-5" />
                  Follow-Up Actions
                </div>
                <div className="space-y-2">
                  <ChecklistItem id="f1" label="Review and update individual's ISP if needed" />
                  <ChecklistItem id="f2" label="Implement additional safeguards" />
                  <ChecklistItem id="f3" label="Schedule staff training/retraining" />
                  <ChecklistItem id="f4" label="Document corrective actions taken" />
                  <ChecklistItem id="f5" label="Set reminder for investigation follow-up" />
                </div>
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="flex items-center justify-between pt-4 border-t">
            <Button
              variant="outline"
              onClick={onPrevious}
              disabled={isFirstStep}
              className="gap-1"
            >
              <ArrowLeft className="h-4 w-4" />
              <span className="hidden sm:inline">Previous</span>
            </Button>
            <Button
              onClick={onComplete}
              disabled={isCompleted}
              className={isCompleted ? "bg-emerald-500 hover:bg-emerald-500" : ""}
            >
              {isCompleted ? (
                <>
                  <CheckCircle2 className="h-4 w-4 mr-1" />
                  Completed
                </>
              ) : (
                <>
                  Complete Step
                  <ArrowRight className="h-4 w-4 ml-1" />
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
