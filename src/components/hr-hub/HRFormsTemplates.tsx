import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  Copy, 
  Download, 
  ChevronDown, 
  ChevronRight,
  UserPlus,
  TrendingUp,
  BookOpen,
  FileText,
  CheckCircle,
  Lightbulb,
  ClipboardList,
  ExternalLink,
  Shield
} from "lucide-react";
import { toast } from "sonner";
import { HR_FORM_TEMPLATES, type HRFormTemplate } from "@/data/hrHubData";

const RELATED_EXTERNAL_FORMS = [
  {
    id: "bci-fbi",
    title: "BCI/FBI Request Form",
    description: "Ohio Bureau of Criminal Investigation fingerprint and background check request",
    url: "https://www.ohioattorneygeneral.gov/Business/Services-for-Business/WebCheck/Webcheck-Community-Listing",
    icon: Shield
  },
  {
    id: "rapback",
    title: "Rapback Enrollment Form",
    description: "Continuous criminal record monitoring enrollment for care providers",
    url: "https://www.ohioattorneygeneral.gov/Business/Services-for-Business/RAPBACK",
    icon: Shield
  },
  {
    id: "arcs",
    title: "ARCS Registry Check",
    description: "Abuser Registry Check System for Ohio DD providers",
    url: "https://its.prodapps.dodd.ohio.gov/ARCS_Internet/",
    icon: Shield
  }
];

const CATEGORY_INFO = {
  hiring: {
    label: "Hiring & Onboarding",
    icon: UserPlus,
    color: "text-emerald-500",
    description: "Application, interview, reference check, and onboarding forms"
  },
  performance: {
    label: "Performance Management",
    icon: TrendingUp,
    color: "text-blue-500",
    description: "Reviews, PIPs, warnings, and coaching documentation"
  },
  policy: {
    label: "Policies & Procedures",
    icon: BookOpen,
    color: "text-purple-500",
    description: "Policy templates, acknowledgments, and review checklists"
  }
};

interface FormCardProps {
  form: HRFormTemplate;
}

function FormCard({ form }: FormCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [showInstructions, setShowInstructions] = useState(false);

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(form.formTemplate);
      toast.success("Form copied to clipboard");
    } catch (err) {
      toast.error("Failed to copy form");
    }
  };

  const downloadForm = () => {
    const blob = new Blob([form.formTemplate], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${form.id}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success("Form downloaded");
  };

  const categoryInfo = CATEGORY_INFO[form.category];

  return (
    <Card className="border-border/50 hover:border-border transition-colors">
      <Collapsible open={isExpanded} onOpenChange={setIsExpanded}>
        <CollapsibleTrigger asChild>
          <CardHeader className="cursor-pointer hover:bg-muted/30 transition-colors">
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <FileText className={`w-4 h-4 ${categoryInfo.color}`} />
                  <CardTitle className="text-base font-semibold">{form.title}</CardTitle>
                </div>
                <CardDescription className="text-sm">
                  {form.description}
                </CardDescription>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Badge variant="outline" className="text-xs">
                  {categoryInfo.label}
                </Badge>
                {isExpanded ? (
                  <ChevronDown className="w-5 h-5 text-muted-foreground" />
                ) : (
                  <ChevronRight className="w-5 h-5 text-muted-foreground" />
                )}
              </div>
            </div>
          </CardHeader>
        </CollapsibleTrigger>

        <CollapsibleContent>
          <CardContent className="pt-0 space-y-4">
            {/* Action Buttons */}
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={copyToClipboard} className="gap-2">
                <Copy className="w-4 h-4" />
                Copy to Clipboard
              </Button>
              <Button variant="outline" size="sm" onClick={downloadForm} className="gap-2">
                <Download className="w-4 h-4" />
                Download .txt
              </Button>
            </div>

            {/* Form Preview */}
            <div className="rounded-lg border bg-muted/20">
              <div className="p-3 border-b bg-muted/30">
                <span className="text-sm font-medium">Form Preview</span>
              </div>
              <ScrollArea className="h-[400px]">
                <pre className="p-4 text-xs font-mono whitespace-pre-wrap text-foreground/80">
                  {form.formTemplate}
                </pre>
              </ScrollArea>
            </div>

            {/* Instructions & Tips Toggle */}
            <Collapsible open={showInstructions} onOpenChange={setShowInstructions}>
              <CollapsibleTrigger asChild>
                <Button variant="ghost" size="sm" className="gap-2 w-full justify-start">
                  {showInstructions ? (
                    <ChevronDown className="w-4 h-4" />
                  ) : (
                    <ChevronRight className="w-4 h-4" />
                  )}
                  <ClipboardList className="w-4 h-4" />
                  View Instructions & Tips
                </Button>
              </CollapsibleTrigger>
              <CollapsibleContent className="mt-3 space-y-4">
                {/* Instructions */}
                <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/5 p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <CheckCircle className="w-4 h-4 text-emerald-500" />
                    <span className="font-medium text-emerald-700 dark:text-emerald-400">Instructions</span>
                  </div>
                  <ul className="space-y-2">
                    {form.instructions.map((instruction, index) => (
                      <li key={index} className="flex items-start gap-2 text-sm">
                        <span className="text-emerald-500 mt-1">•</span>
                        <span>{instruction}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Tips */}
                <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <Lightbulb className="w-4 h-4 text-amber-500" />
                    <span className="font-medium text-amber-700 dark:text-amber-400">Pro Tips</span>
                  </div>
                  <ul className="space-y-2">
                    {form.tips.map((tip, index) => (
                      <li key={index} className="flex items-start gap-2 text-sm">
                        <span className="text-amber-500 mt-1">•</span>
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </CollapsibleContent>
            </Collapsible>
          </CardContent>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  );
}

export function HRFormsTemplates() {
  const [activeCategory, setActiveCategory] = useState<"all" | "hiring" | "performance" | "policy">("all");

  const filteredForms = activeCategory === "all" 
    ? HR_FORM_TEMPLATES 
    : HR_FORM_TEMPLATES.filter(form => form.category === activeCategory);

  const categoryCounts = {
    all: HR_FORM_TEMPLATES.length,
    hiring: HR_FORM_TEMPLATES.filter(f => f.category === "hiring").length,
    performance: HR_FORM_TEMPLATES.filter(f => f.category === "performance").length,
    policy: HR_FORM_TEMPLATES.filter(f => f.category === "policy").length,
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-2">
        <h3 className="text-lg font-semibold">HR Forms & Templates</h3>
        <p className="text-sm text-muted-foreground">
          Ready-to-use forms for hiring, performance management, and policy documentation. 
          Copy or download templates and customize for your agency.
        </p>
      </div>

      {/* Related External Forms */}
      <Card className="border-l-4 border-blue-500 bg-blue-500/5">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-blue-400" />
            <CardTitle className="text-base">Related Forms & Templates</CardTitle>
          </div>
          <CardDescription>
            External Ohio background check and registry forms
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="grid sm:grid-cols-3 gap-3">
            {RELATED_EXTERNAL_FORMS.map((form) => (
              <a
                key={form.id}
                href={form.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-3 p-3 rounded-lg border border-border/50 hover:border-blue-500/50 hover:bg-blue-500/10 transition-all group"
              >
                <div className="w-8 h-8 rounded-lg bg-blue-500/20 flex items-center justify-center shrink-0">
                  <form.icon className="w-4 h-4 text-blue-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1">
                    <span className="font-medium text-sm group-hover:text-blue-300 transition-colors">
                      {form.title}
                    </span>
                    <ExternalLink className="w-3 h-3 text-muted-foreground group-hover:text-blue-400" />
                  </div>
                  <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5">
                    {form.description}
                  </p>
                </div>
              </a>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Category Tabs */}
      <Tabs value={activeCategory} onValueChange={(v) => setActiveCategory(v as typeof activeCategory)}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="all" className="gap-2">
            All
            <Badge variant="secondary" className="ml-1">{categoryCounts.all}</Badge>
          </TabsTrigger>
          <TabsTrigger value="hiring" className="gap-2">
            <UserPlus className="w-4 h-4" />
            <span className="hidden sm:inline">Hiring</span>
            <Badge variant="secondary" className="ml-1">{categoryCounts.hiring}</Badge>
          </TabsTrigger>
          <TabsTrigger value="performance" className="gap-2">
            <TrendingUp className="w-4 h-4" />
            <span className="hidden sm:inline">Performance</span>
            <Badge variant="secondary" className="ml-1">{categoryCounts.performance}</Badge>
          </TabsTrigger>
          <TabsTrigger value="policy" className="gap-2">
            <BookOpen className="w-4 h-4" />
            <span className="hidden sm:inline">Policy</span>
            <Badge variant="secondary" className="ml-1">{categoryCounts.policy}</Badge>
          </TabsTrigger>
        </TabsList>

        {/* Category Description */}
        {activeCategory !== "all" && (
          <div className="mt-4 p-3 rounded-lg bg-muted/30 border">
            <div className="flex items-center gap-2">
              {(() => {
                const Icon = CATEGORY_INFO[activeCategory].icon;
                return <Icon className={`w-5 h-5 ${CATEGORY_INFO[activeCategory].color}`} />;
              })()}
              <span className="font-medium">{CATEGORY_INFO[activeCategory].label}</span>
            </div>
            <p className="text-sm text-muted-foreground mt-1">
              {CATEGORY_INFO[activeCategory].description}
            </p>
          </div>
        )}

        {/* Forms Grid */}
        <TabsContent value={activeCategory} className="mt-4">
          <div className="grid gap-4">
            {filteredForms.map((form) => (
              <FormCard key={form.id} form={form} />
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {/* Usage Note */}
      <Card className="bg-muted/20 border-dashed">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <Lightbulb className="w-5 h-5 text-primary shrink-0 mt-0.5" />
            <div className="text-sm">
              <p className="font-medium mb-1">How to Use These Templates</p>
              <ul className="text-muted-foreground space-y-1">
                <li>• Click any form to expand and view the full template</li>
                <li>• Use "Copy to Clipboard" to paste into Word or Google Docs</li>
                <li>• Download as .txt file and import into your document software</li>
                <li>• Customize bracketed sections [like this] with your agency information</li>
                <li>• Review instructions and tips for best practices</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
