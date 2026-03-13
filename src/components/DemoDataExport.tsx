import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  Download, 
  FileJson, 
  FileSpreadsheet, 
  FlaskConical,
  ClipboardCheck,
  CalendarDays,
  Target,
  GraduationCap,
  FolderOpen,
  FileText,
  Rocket,
  Users,
  ListChecks
} from "lucide-react";
import { toast } from "sonner";
import { useDemo } from "@/contexts/DemoContext";
import { 
  demoPOCTemplates,
  demoSitePrepProgress,
  demoSiteVisitDate,
  demoAgencyStartupProgress,
  demoCertificationTypes,
  demoStaffCertifications,
  demoSnapshotResults,
  demoDocuments,
  demoTrainingStatuses,
  demoStaffMembers,
} from "@/contexts/DemoContext";

interface ExportCategory {
  id: string;
  name: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  getData: () => object;
  recordCount: number;
}

const exportCategories: ExportCategory[] = [
  {
    id: "commitments",
    name: "I WILL™ Commitments",
    description: "Sample goal commitments with progress tracking",
    icon: Target,
    getData: () => ({
      _template: "I WILL™ Commitments",
      _description: "Track actionable goals with the I WILL™ framework",
      commitments: [
        {
          id: "example-1",
          intent: "Your goal statement here",
          why: "Reason for this commitment",
          implement: "Implementation steps",
          learn: "Learning resources and steps",
          launch: "Launch plan and timeline",
          progress: 0,
          status: "active",
          target_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
          created_at: new Date().toISOString(),
        },
      ],
    }),
    recordCount: 4,
  },
  {
    id: "events",
    name: "Calendar Events",
    description: "Compliance deadlines, certifications, and reviews",
    icon: CalendarDays,
    getData: () => ({
      _template: "Compliance Calendar Events",
      _description: "Track deadlines, reviews, and important dates",
      event_types: ["review", "certification", "deadline", "drill", "other"],
      events: [
        {
          id: "example-1",
          title: "Event title",
          description: "Event description",
          event_type: "deadline",
          event_date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
          status: "upcoming",
          reminder_days: 7,
        },
      ],
    }),
    recordCount: 12,
  },
  {
    id: "certifications",
    name: "Staff Certifications",
    description: "Staff training certifications and expiration tracking",
    icon: GraduationCap,
    getData: () => ({
      _template: "Staff Certifications",
      _description: "Track staff certifications and expiration dates",
      certification_types: demoCertificationTypes,
      staff_members: demoStaffMembers,
      certifications: demoStaffCertifications,
    }),
    recordCount: demoStaffCertifications.length,
  },
  {
    id: "documents",
    name: "Document Vault",
    description: "Compliance documents and file organization",
    icon: FolderOpen,
    getData: () => ({
      _template: "Document Vault",
      _description: "Organize compliance documents by category",
      categories: ["policy", "certificate", "monitoring", "poc", "contract", "degree", "transcript", "license", "proposal", "report", "other"],
      documents: demoDocuments,
    }),
    recordCount: demoDocuments.length,
  },
  {
    id: "poc",
    name: "Plans of Correction",
    description: "Citation response templates with action items",
    icon: FileText,
    getData: () => ({
      _template: "Plans of Correction",
      _description: "Structured templates for responding to citations",
      poc_templates: demoPOCTemplates,
    }),
    recordCount: demoPOCTemplates.length,
  },
  {
    id: "siteprep",
    name: "Site Prep Checklist",
    description: "Pre-survey preparation checklist with assignments",
    icon: ListChecks,
    getData: () => ({
      _template: "Site Prep Progress",
      _description: "Track site visit preparation tasks",
      site_visit_date: demoSiteVisitDate,
      progress_items: demoSitePrepProgress,
    }),
    recordCount: demoSitePrepProgress.length,
  },
  {
    id: "training",
    name: "Training Matrix",
    description: "Staff training status and completion tracking",
    icon: Users,
    getData: () => ({
      _template: "Training Matrix",
      _description: "Track staff training completion and expiration",
      staff_members: demoStaffMembers,
      training_statuses: demoTrainingStatuses,
    }),
    recordCount: demoTrainingStatuses.length,
  },
  {
    id: "startup",
    name: "Agency Startup",
    description: "New agency setup progress and milestones",
    icon: Rocket,
    getData: () => ({
      _template: "Agency Startup Progress",
      _description: "Track progress through agency startup modules",
      modules: ["foundation", "legal", "certification", "medicaid", "operations", "staffing"],
      progress: demoAgencyStartupProgress,
    }),
    recordCount: demoAgencyStartupProgress.length,
  },
  {
    id: "snapshot",
    name: "Compliance Snapshot",
    description: "Assessment results across 5 compliance domains",
    icon: ClipboardCheck,
    getData: () => ({
      _template: "Compliance Snapshot Results",
      _description: "5-domain compliance assessment results",
      domains: ["org-structure", "compliance-docs", "staff-accountability", "leadership-practices", "quality-excellence"],
      status_values: ["green", "yellow", "red"],
      results: demoSnapshotResults,
    }),
    recordCount: 5,
  },
];

export function DemoDataExport() {
  const { isDemoMode } = useDemo();
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [open, setOpen] = useState(false);

  const toggleCategory = (id: string) => {
    setSelectedCategories(prev =>
      prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]
    );
  };

  const selectAll = () => {
    setSelectedCategories(exportCategories.map(c => c.id));
  };

  const selectNone = () => {
    setSelectedCategories([]);
  };

  const handleExportJSON = () => {
    if (selectedCategories.length === 0) {
      toast.error("Please select at least one category to export");
      return;
    }

    const exportData: Record<string, object> = {
      _meta: {
        exported_at: new Date().toISOString(),
        app_name: "FDC Compliance Toolkit",
        description: "Demo data templates for reference and import",
        categories_included: selectedCategories,
      },
    };

    selectedCategories.forEach(catId => {
      const category = exportCategories.find(c => c.id === catId);
      if (category) {
        exportData[catId] = category.getData();
      }
    });

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `fdc-demo-data-${new Date().toISOString().split("T")[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);

    toast.success("Demo data exported!", {
      description: `Exported ${selectedCategories.length} categories`,
    });
    setOpen(false);
  };

  const handleExportCSV = () => {
    if (selectedCategories.length === 0) {
      toast.error("Please select at least one category to export");
      return;
    }

    // For CSV, we'll create a zip-like structure with multiple files
    // For simplicity, we'll export as a single CSV with the main data
    let csvContent = "Category,Record Count,Description\n";
    
    selectedCategories.forEach(catId => {
      const category = exportCategories.find(c => c.id === catId);
      if (category) {
        csvContent += `"${category.name}",${category.recordCount},"${category.description}"\n`;
      }
    });

    csvContent += "\n\n--- DETAILED DATA (JSON format in cells) ---\n\n";

    selectedCategories.forEach(catId => {
      const category = exportCategories.find(c => c.id === catId);
      if (category) {
        csvContent += `\n=== ${category.name} ===\n`;
        csvContent += JSON.stringify(category.getData(), null, 2) + "\n";
      }
    });

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `fdc-demo-data-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);

    toast.success("Demo data exported as CSV!", {
      description: `Exported ${selectedCategories.length} categories`,
    });
    setOpen(false);
  };

  const totalRecords = selectedCategories.reduce((sum, catId) => {
    const cat = exportCategories.find(c => c.id === catId);
    return sum + (cat?.recordCount || 0);
  }, 0);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          <Download className="h-4 w-4" />
          Export Demo Data
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FlaskConical className="h-5 w-5 text-amber-500" />
            Export Demo Data Templates
          </DialogTitle>
          <DialogDescription>
            Download sample data templates for reference or to import into your own systems
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Selection Controls */}
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">
              {selectedCategories.length} of {exportCategories.length} selected
              {selectedCategories.length > 0 && ` (${totalRecords} records)`}
            </span>
            <div className="flex gap-2">
              <Button variant="ghost" size="sm" onClick={selectAll}>
                Select All
              </Button>
              <Button variant="ghost" size="sm" onClick={selectNone}>
                Clear
              </Button>
            </div>
          </div>

          {/* Category List */}
          <ScrollArea className="h-[300px] pr-4">
            <div className="space-y-2">
              {exportCategories.map(category => {
                const Icon = category.icon;
                const isSelected = selectedCategories.includes(category.id);
                
                return (
                  <div
                    key={category.id}
                    className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                      isSelected ? "border-primary bg-primary/5" : "border-border hover:bg-muted/50"
                    }`}
                    onClick={() => toggleCategory(category.id)}
                  >
                    <Checkbox
                      checked={isSelected}
                      onCheckedChange={() => toggleCategory(category.id)}
                      className="mt-1"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <Icon className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium text-sm">{category.name}</span>
                        <Badge variant="secondary" className="text-xs">
                          {category.recordCount} records
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {category.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </ScrollArea>

          {/* Export Actions */}
          <div className="flex gap-2 pt-2">
            <Button
              onClick={handleExportJSON}
              disabled={selectedCategories.length === 0}
              className="flex-1 gap-2"
            >
              <FileJson className="h-4 w-4" />
              Export JSON
            </Button>
            <Button
              variant="outline"
              onClick={handleExportCSV}
              disabled={selectedCategories.length === 0}
              className="flex-1 gap-2"
            >
              <FileSpreadsheet className="h-4 w-4" />
              Export CSV
            </Button>
          </div>

          <p className="text-xs text-muted-foreground text-center">
            JSON format recommended for importing. CSV is for spreadsheet review.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
