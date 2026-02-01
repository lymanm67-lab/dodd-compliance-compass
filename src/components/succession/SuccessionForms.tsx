import { useState } from "react";
import { motion } from "framer-motion";
import {
  FileText,
  ClipboardList,
  FileCheck,
  Download,
  Search,
  ChevronRight,
  Eye,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { SUCCESSION_FORMS, type SuccessionForm } from "@/data/successionData";
import { openPrintableContent } from "@/lib/pdfExportUtils";

const CATEGORY_CONFIG: Record<string, { icon: React.ReactNode; label: string; className: string }> = {
  assessment: { icon: <ClipboardList className="w-4 h-4" />, label: "Assessment", className: "bg-blue-500/10 text-blue-600 border-blue-500/30" },
  checklist: { icon: <FileCheck className="w-4 h-4" />, label: "Checklist", className: "bg-emerald-500/10 text-emerald-600 border-emerald-500/30" },
  template: { icon: <FileText className="w-4 h-4" />, label: "Template", className: "bg-purple-500/10 text-purple-600 border-purple-500/30" },
  form: { icon: <FileText className="w-4 h-4" />, label: "Form", className: "bg-amber-500/10 text-amber-600 border-amber-500/30" },
};

// Demo data for form population
const DEMO_FORM_DATA: Record<string, Record<string, string>> = {
  "form-succession-readiness": {
    "[AGENCY NAME]": "Sunrise Care Services LLC",
    "[DATE]": new Date().toLocaleDateString(),
    "[YOUR NAME]": "Maria Santos, Executive Director",
    "[Describe current state]": "Partially documented - core processes have guides but some areas need updates",
    "[X] years": "4.2 years",
    "[X]%": "18%",
  },
  "form-transition-checklist": {
    "[AGENCY NAME]": "Sunrise Care Services LLC",
    "[NAME]": "Maria Santos",
    "[START DATE]": "January 2026",
    "[END DATE]": "December 2027",
  },
  "form-selling-preparation": {
    "[AGENCY NAME]": "Sunrise Care Services LLC",
    "[NAME(S)]": "Maria Santos & James Santos",
    "[DATE RANGE]": "Q4 2026 - Q2 2027",
  },
  "form-closure-notification": {
    "[AGENCY LETTERHEAD]": "SUNRISE CARE SERVICES LLC\n123 Main Street, Columbus, OH 43215\nPhone: (614) 555-0123",
    "[DATE]": new Date().toLocaleDateString(),
    "[AGENCY NAME]": "Sunrise Care Services LLC",
    "[CLOSURE DATE]": "December 31, 2026",
    "[X]": "90",
  },
  "form-knowledge-transfer": {
    "[AGENCY NAME]": "Sunrise Care Services LLC",
    "[NAME]": "Maria Santos",
    "[POSITION]": "Executive Director",
    "[DATE]": new Date().toLocaleDateString(),
  },
  "form-valuation-prep": {
    "[AGENCY NAME]": "Sunrise Care Services LLC",
    "[NAME]": "Maria Santos",
    "[DATE]": new Date().toLocaleDateString(),
  },
};

export function SuccessionForms() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const [selectedForm, setSelectedForm] = useState<SuccessionForm | null>(null);
  const [isDemoMode, setIsDemoMode] = useState(false);

  const filteredForms = SUCCESSION_FORMS.filter((form) => {
    const matchesSearch = form.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      form.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = activeTab === "all" || form.category === activeTab;
    return matchesSearch && matchesCategory;
  });

  const populateFormWithDemoData = (content: string, formId: string): string => {
    const demoData = DEMO_FORM_DATA[formId];
    if (!demoData || !isDemoMode) return content;

    let populatedContent = content;
    Object.entries(demoData).forEach(([placeholder, value]) => {
      populatedContent = populatedContent.replace(new RegExp(placeholder.replace(/[[\]]/g, '\\$&'), 'g'), value);
    });
    return populatedContent;
  };

  const generatePdfHtml = (content: string, title: string) => {
    return `
      <!DOCTYPE html>
      <html>
        <head>
          <title>${title}</title>
          <style>
            body {
              font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
              max-width: 8.5in;
              margin: 0 auto;
              padding: 0.5in;
              line-height: 1.6;
              font-size: 11pt;
            }
            h1, h2, h3 {
              color: #1a1a1a;
              margin-top: 1.5em;
            }
            h1 { font-size: 18pt; border-bottom: 2px solid #333; padding-bottom: 0.3em; }
            h2 { font-size: 14pt; border-bottom: 1px solid #666; padding-bottom: 0.2em; }
            h3 { font-size: 12pt; }
            pre {
              white-space: pre-wrap;
              word-wrap: break-word;
              font-family: inherit;
            }
            .checkbox { margin-right: 0.5em; }
            @media print {
              body { padding: 0; }
            }
          </style>
        </head>
        <body>
          <pre>${content}</pre>
        </body>
      </html>
    `;
  };

  const handleDownloadPdf = (form: SuccessionForm) => {
    const displayContent = populateFormWithDemoData(form.content, form.id);
    const htmlContent = generatePdfHtml(displayContent, form.title);
    
    openPrintableContent(htmlContent, {
      title: form.title,
      onError: (error) => toast.error(error),
    });
    
    toast.success("Opening PDF for download - use Print > Save as PDF");
  };

  const displayContent = selectedForm 
    ? populateFormWithDemoData(selectedForm.content, selectedForm.id)
    : "";

  return (
    <div className="space-y-6">
      {/* Header with Search and Demo Toggle */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search forms and templates..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        
        <div className="flex items-center gap-2 p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/30">
          <Switch
            id="demo-mode"
            checked={isDemoMode}
            onCheckedChange={setIsDemoMode}
          />
          <Label htmlFor="demo-mode" className="text-sm font-medium text-emerald-700 cursor-pointer">
            Demo Mode
          </Label>
        </div>
      </div>

      {/* Category Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="assessment" className="gap-1">
            <ClipboardList className="w-3.5 h-3.5" />
            Assessments
          </TabsTrigger>
          <TabsTrigger value="checklist" className="gap-1">
            <FileCheck className="w-3.5 h-3.5" />
            Checklists
          </TabsTrigger>
          <TabsTrigger value="template" className="gap-1">
            <FileText className="w-3.5 h-3.5" />
            Templates
          </TabsTrigger>
          <TabsTrigger value="form" className="gap-1">
            <FileText className="w-3.5 h-3.5" />
            Forms
          </TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="mt-4">
          <div className="grid gap-4 md:grid-cols-2">
            {filteredForms.map((form) => {
              const config = CATEGORY_CONFIG[form.category];
              
              return (
                <motion.div
                  key={form.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <Card className="h-full hover:ring-2 hover:ring-primary/30 transition-all">
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <Badge
                          variant="secondary"
                          className={cn("gap-1", config.className)}
                        >
                          {config.icon}
                          {config.label}
                        </Badge>
                        {isDemoMode && DEMO_FORM_DATA[form.id] && (
                          <Badge variant="outline" className="bg-emerald-500/10 text-emerald-600 border-emerald-500/30 text-xs">
                            Demo Data
                          </Badge>
                        )}
                      </div>
                      <CardTitle className="text-base mt-2">{form.title}</CardTitle>
                      <CardDescription>{form.description}</CardDescription>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          className="flex-1 gap-2"
                          onClick={() => setSelectedForm(form)}
                        >
                          <Eye className="w-4 h-4" />
                          Preview
                        </Button>
                        <Button
                          size="sm"
                          className="flex-1 gap-2"
                          onClick={() => handleDownloadPdf(form)}
                        >
                          <Download className="w-4 h-4" />
                          Download PDF
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>

          {filteredForms.length === 0 && (
            <Card>
              <CardContent className="p-8 text-center">
                <FileText className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">No forms found matching your search.</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>

      {/* Preview Dialog */}
      <Dialog open={!!selectedForm} onOpenChange={() => setSelectedForm(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {selectedForm && CATEGORY_CONFIG[selectedForm.category].icon}
              {selectedForm?.title}
            </DialogTitle>
            <DialogDescription>
              {selectedForm?.description}
              {isDemoMode && DEMO_FORM_DATA[selectedForm?.id || ""] && (
                <Badge className="ml-2 bg-emerald-500/10 text-emerald-600 border-emerald-500/30">
                  Demo Data Applied
                </Badge>
              )}
            </DialogDescription>
          </DialogHeader>
          
          <ScrollArea className="h-[60vh] mt-4">
            <pre className="text-sm whitespace-pre-wrap font-mono bg-muted/30 p-4 rounded-lg">
              {displayContent}
            </pre>
          </ScrollArea>

          <div className="flex justify-end gap-2 mt-4">
            <Button variant="outline" onClick={() => setSelectedForm(null)}>
              Close
            </Button>
            <Button
              onClick={() => selectedForm && handleDownloadPdf(selectedForm)}
              className="gap-2"
            >
              <Download className="w-4 h-4" />
              Download Editable PDF
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
