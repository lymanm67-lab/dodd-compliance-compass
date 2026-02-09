import { useState, useEffect } from "react";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { PositionTemplate } from "@/data/positionTemplateData";
import { PAY_GRADE_LABELS, CATEGORY_LABELS } from "@/data/positionTemplateData";

interface PositionFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (template: PositionTemplate) => void;
  editingTemplate?: PositionTemplate | null;
}

export function PositionFormDialog({ open, onOpenChange, onSave, editingTemplate }: PositionFormDialogProps) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<string>("direct-care");
  const [payGrade, setPayGrade] = useState<string>("entry");
  const [hourlyLow, setHourlyLow] = useState("");
  const [hourlyHigh, setHourlyHigh] = useState("");
  const [description, setDescription] = useState("");
  const [responsibilities, setResponsibilities] = useState("");
  const [requirements, setRequirements] = useState("");
  const [certifications, setCertifications] = useState("");
  const [skills, setSkills] = useState("");
  const [supervisedBy, setSupervisedBy] = useState("");
  const [ftePct, setFtePct] = useState("100");

  useEffect(() => {
    if (editingTemplate) {
      setTitle(editingTemplate.title);
      setCategory(editingTemplate.category);
      setPayGrade(editingTemplate.payGrade);
      setHourlyLow(editingTemplate.hourlyRange.low.toString());
      setHourlyHigh(editingTemplate.hourlyRange.high.toString());
      setDescription(editingTemplate.description);
      setResponsibilities(editingTemplate.responsibilities.join("\n"));
      setRequirements(editingTemplate.requirements.join("\n"));
      setCertifications(editingTemplate.certifications.join(", "));
      setSkills(editingTemplate.skills.join(", "));
      setSupervisedBy(editingTemplate.supervisedBy || "");
      setFtePct(editingTemplate.ftePct.toString());
    } else {
      setTitle(""); setCategory("direct-care"); setPayGrade("entry");
      setHourlyLow(""); setHourlyHigh(""); setDescription("");
      setResponsibilities(""); setRequirements(""); setCertifications("");
      setSkills(""); setSupervisedBy(""); setFtePct("100");
    }
  }, [editingTemplate, open]);

  const handleSave = () => {
    if (!title.trim() || !hourlyLow || !hourlyHigh) return;
    const template: PositionTemplate = {
      id: editingTemplate?.id || `custom-${Date.now()}`,
      title: title.trim(),
      category: category as PositionTemplate["category"],
      payGrade: payGrade as PositionTemplate["payGrade"],
      hourlyRange: { low: parseFloat(hourlyLow), high: parseFloat(hourlyHigh) },
      description: description.trim(),
      responsibilities: responsibilities.split("\n").filter(r => r.trim()),
      requirements: requirements.split("\n").filter(r => r.trim()),
      certifications: certifications.split(",").map(c => c.trim()).filter(Boolean),
      skills: skills.split(",").map(s => s.trim()).filter(Boolean),
      supervisedBy: supervisedBy.trim() || undefined,
      supervises: editingTemplate?.supervises || [],
      ftePct: parseInt(ftePct) || 100,
    };
    onSave(template);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{editingTemplate ? "Edit Position" : "Add Custom Position"}</DialogTitle>
          <DialogDescription>
            {editingTemplate ? "Update the position details below." : "Create a new position template for your agency."}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          <div>
            <Label className="text-xs">Position Title *</Label>
            <Input value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g., Senior DSP" className="mt-1" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs">Category</Label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.entries(CATEGORY_LABELS).map(([key, val]) => (
                    <SelectItem key={key} value={key}>{val.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs">Level</Label>
              <Select value={payGrade} onValueChange={setPayGrade}>
                <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.entries(PAY_GRADE_LABELS).map(([key, val]) => (
                    <SelectItem key={key} value={key}>{val.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs">Hourly Low ($) *</Label>
              <Input type="number" step="0.50" min="0" value={hourlyLow} onChange={e => setHourlyLow(e.target.value)} placeholder="14.00" className="mt-1" />
            </div>
            <div>
              <Label className="text-xs">Hourly High ($) *</Label>
              <Input type="number" step="0.50" min="0" value={hourlyHigh} onChange={e => setHourlyHigh(e.target.value)} placeholder="22.00" className="mt-1" />
            </div>
          </div>

          <div>
            <Label className="text-xs">Description</Label>
            <Textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Brief role description..." className="mt-1 min-h-[60px]" />
          </div>

          <div>
            <Label className="text-xs">Responsibilities (one per line)</Label>
            <Textarea value={responsibilities} onChange={e => setResponsibilities(e.target.value)} placeholder="Assist with ADLs&#10;Complete documentation&#10;..." className="mt-1 min-h-[60px]" />
          </div>

          <div>
            <Label className="text-xs">Requirements (one per line)</Label>
            <Textarea value={requirements} onChange={e => setRequirements(e.target.value)} placeholder="High school diploma&#10;Valid driver's license&#10;..." className="mt-1 min-h-[60px]" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs">Certifications (comma-separated)</Label>
              <Input value={certifications} onChange={e => setCertifications(e.target.value)} placeholder="CPR, DODD DSP" className="mt-1" />
            </div>
            <div>
              <Label className="text-xs">Skills (comma-separated)</Label>
              <Input value={skills} onChange={e => setSkills(e.target.value)} placeholder="Personal care, Documentation" className="mt-1" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs">Reports To</Label>
              <Input value={supervisedBy} onChange={e => setSupervisedBy(e.target.value)} placeholder="e.g., House Manager" className="mt-1" />
            </div>
            <div>
              <Label className="text-xs">FTE %</Label>
              <Input type="number" min="1" max="100" value={ftePct} onChange={e => setFtePct(e.target.value)} className="mt-1" />
            </div>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={handleSave} disabled={!title.trim() || !hourlyLow || !hourlyHigh}>
            {editingTemplate ? "Save Changes" : "Add Position"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
