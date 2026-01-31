import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  ClipboardCheck, AlertTriangle, CheckCircle2, XCircle, 
  FileText, Users, Shield, Heart, Loader2, Download, RotateCcw
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { motion } from "framer-motion";

interface AuditSection {
  id: string;
  title: string;
  icon: React.ElementType;
  items: AuditItem[];
}

interface AuditItem {
  id: string;
  question: string;
  oacRef?: string;
  riskLevel: "high" | "medium" | "low";
}

const AUDIT_SECTIONS: AuditSection[] = [
  {
    id: "documentation",
    title: "Documentation & Records",
    icon: FileText,
    items: [
      { id: "doc1", question: "Are all ISPs current and signed within the last 365 days?", oacRef: "5123:2-2-02", riskLevel: "high" },
      { id: "doc2", question: "Do you have incident reports filed within 24 hours of discovery?", oacRef: "5123:2-17-02", riskLevel: "high" },
      { id: "doc3", question: "Are progress notes documented for each service delivered?", oacRef: "5123:2-9-11", riskLevel: "medium" },
      { id: "doc4", question: "Is there evidence of quarterly ISP reviews?", oacRef: "5123:2-2-02", riskLevel: "medium" },
      { id: "doc5", question: "Are medication administration records complete and accurate?", oacRef: "5123:2-6-04", riskLevel: "high" },
    ],
  },
  {
    id: "staffing",
    title: "Staff Training & Credentials",
    icon: Users,
    items: [
      { id: "staff1", question: "Do all DSPs have current CPR/First Aid certification?", oacRef: "5123:2-2-01", riskLevel: "high" },
      { id: "staff2", question: "Have all staff completed Rights training within the last year?", oacRef: "5123:2-2-01", riskLevel: "high" },
      { id: "staff3", question: "Are background checks current for all employees?", oacRef: "5123:2-2-02", riskLevel: "high" },
      { id: "staff4", question: "Is there documented supervision of new DSPs?", oacRef: "5123:2-9-01", riskLevel: "medium" },
      { id: "staff5", question: "Are medication administration certifications current?", oacRef: "5123:2-6-02", riskLevel: "high" },
    ],
  },
  {
    id: "health_safety",
    title: "Health & Safety",
    icon: Shield,
    items: [
      { id: "hs1", question: "Are fire drills documented monthly?", oacRef: "5123:2-3-13", riskLevel: "medium" },
      { id: "hs2", question: "Is emergency contact information readily accessible?", oacRef: "5123:2-3-02", riskLevel: "medium" },
      { id: "hs3", question: "Are medications stored securely and properly?", oacRef: "5123:2-6-04", riskLevel: "high" },
      { id: "hs4", question: "Is the physical environment free of hazards?", oacRef: "5123:2-3-13", riskLevel: "medium" },
      { id: "hs5", question: "Are emergency evacuation plans posted and current?", oacRef: "5123:2-3-13", riskLevel: "medium" },
    ],
  },
  {
    id: "rights",
    title: "Individual Rights",
    icon: Heart,
    items: [
      { id: "rights1", question: "Is there evidence of person-centered planning?", oacRef: "5123:2-2-02", riskLevel: "high" },
      { id: "rights2", question: "Are individuals informed of their rights annually?", oacRef: "5123:2-1-02", riskLevel: "medium" },
      { id: "rights3", question: "Is there a process for individuals to file grievances?", oacRef: "5123:2-1-02", riskLevel: "medium" },
      { id: "rights4", question: "Are restrictive measures properly documented and approved?", oacRef: "5123:2-3-03", riskLevel: "high" },
      { id: "rights5", question: "Do individuals have access to their personal records?", oacRef: "5123:2-1-02", riskLevel: "low" },
    ],
  },
];

export function SelfServiceMockAudit() {
  const [responses, setResponses] = useState<Record<string, boolean | null>>({});
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("documentation");

  const handleResponse = (itemId: string, value: boolean) => {
    setResponses(prev => ({ ...prev, [itemId]: value }));
    setAiAnalysis(null); // Clear previous analysis when answers change
  };

  const getTotalItems = () => AUDIT_SECTIONS.flatMap(s => s.items).length;
  const getAnsweredCount = () => Object.values(responses).filter(v => v !== null && v !== undefined).length;
  const getPassingCount = () => Object.values(responses).filter(v => v === true).length;
  const getFailingCount = () => Object.values(responses).filter(v => v === false).length;

  const getScore = () => {
    const answered = getAnsweredCount();
    if (answered === 0) return 0;
    return Math.round((getPassingCount() / answered) * 100);
  };

  const getRiskItems = () => {
    return AUDIT_SECTIONS.flatMap(s => s.items)
      .filter(item => responses[item.id] === false && item.riskLevel === "high");
  };

  const generateAIAnalysis = async () => {
    setIsGenerating(true);
    try {
      const failedItems = AUDIT_SECTIONS.flatMap(s => 
        s.items.filter(item => responses[item.id] === false)
          .map(item => `- ${item.question} (${item.oacRef || "General requirement"})`)
      );

      const passedItems = AUDIT_SECTIONS.flatMap(s =>
        s.items.filter(item => responses[item.id] === true)
          .map(item => `- ${item.question}`)
      );

      const { data, error } = await supabase.functions.invoke("compliance-ai", {
        body: {
          type: "chat",
          messages: [{
            role: "user",
            content: `Analyze this mock audit result for an Ohio DODD provider:

SCORE: ${getScore()}%
PASSED (${passedItems.length}):
${passedItems.join("\n")}

FAILED/NEEDS ATTENTION (${failedItems.length}):
${failedItems.join("\n")}

Provide:
1. Overall assessment (2-3 sentences)
2. Top 3 priority action items with specific steps
3. Estimated timeline to address high-risk items
4. What surveyors typically focus on first

Keep the response practical and actionable for a small agency.`,
          }],
        },
      });

      if (error) throw error;
      setAiAnalysis(data.content);
      toast.success("Analysis complete!");
    } catch (err) {
      console.error("AI analysis error:", err);
      toast.error("Could not generate analysis. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const resetAudit = () => {
    setResponses({});
    setAiAnalysis(null);
    setActiveTab("documentation");
    toast.success("Audit reset");
  };

  const progress = (getAnsweredCount() / getTotalItems()) * 100;

  return (
    <div className="space-y-6">
      {/* Header Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-4">
            <div className="text-2xl font-bold text-primary">{getScore()}%</div>
            <p className="text-xs text-muted-foreground">Current Score</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="text-2xl font-bold text-accent">{getAnsweredCount()}/{getTotalItems()}</div>
            <p className="text-xs text-muted-foreground">Answered</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-green-500" />
              <span className="text-2xl font-bold">{getPassingCount()}</span>
            </div>
            <p className="text-xs text-muted-foreground">Passing</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2">
              <XCircle className="h-5 w-5 text-destructive" />
              <span className="text-2xl font-bold">{getFailingCount()}</span>
            </div>
            <p className="text-xs text-muted-foreground">Needs Work</p>
          </CardContent>
        </Card>
      </div>

      {/* Progress Bar */}
      <Card>
        <CardContent className="pt-4">
          <div className="flex justify-between text-sm mb-2">
            <span>Audit Progress</span>
            <span>{Math.round(progress)}% Complete</span>
          </div>
          <Progress value={progress} className="h-2" />
        </CardContent>
      </Card>

      {/* Audit Sections */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid grid-cols-4 w-full">
          {AUDIT_SECTIONS.map(section => (
            <TabsTrigger key={section.id} value={section.id} className="text-xs">
              <section.icon className="h-4 w-4 mr-1 hidden sm:inline" />
              <span className="truncate">{section.title.split(" ")[0]}</span>
            </TabsTrigger>
          ))}
        </TabsList>

        {AUDIT_SECTIONS.map(section => (
          <TabsContent key={section.id} value={section.id}>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <section.icon className="h-5 w-5 text-primary" />
                  {section.title}
                </CardTitle>
                <CardDescription>
                  Answer each question honestly for an accurate audit simulation
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {section.items.map((item, index) => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className={`p-4 rounded-lg border ${
                      responses[item.id] === true 
                        ? "border-green-500/30 bg-green-500/5" 
                        : responses[item.id] === false
                        ? "border-destructive/30 bg-destructive/5"
                        : "border-border"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <Badge 
                            variant="outline" 
                            className={`text-xs ${
                              item.riskLevel === "high" 
                                ? "border-destructive/50 text-destructive" 
                                : item.riskLevel === "medium"
                                ? "border-amber-500/50 text-amber-600"
                                : "border-muted-foreground/50"
                            }`}
                          >
                            {item.riskLevel} risk
                          </Badge>
                          {item.oacRef && (
                            <Badge variant="secondary" className="text-xs">
                              OAC {item.oacRef}
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm">{item.question}</p>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant={responses[item.id] === true ? "default" : "outline"}
                          onClick={() => handleResponse(item.id, true)}
                          className="w-16"
                        >
                          Yes
                        </Button>
                        <Button
                          size="sm"
                          variant={responses[item.id] === false ? "destructive" : "outline"}
                          onClick={() => handleResponse(item.id, false)}
                          className="w-16"
                        >
                          No
                        </Button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>
        ))}
      </Tabs>

      {/* High Risk Alerts */}
      {getRiskItems().length > 0 && (
        <Card className="border-destructive/50 bg-destructive/5">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2 text-destructive">
              <AlertTriangle className="h-5 w-5" />
              High-Risk Items Requiring Immediate Attention
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {getRiskItems().map(item => (
                <li key={item.id} className="text-sm flex items-start gap-2">
                  <XCircle className="h-4 w-4 text-destructive mt-0.5 shrink-0" />
                  <span>{item.question}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* AI Analysis Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ClipboardCheck className="h-5 w-5 text-primary" />
            AI-Powered Audit Analysis
          </CardTitle>
          <CardDescription>
            Get personalized recommendations based on your responses
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {aiAnalysis ? (
            <div className="prose prose-sm max-w-none">
              <div className="whitespace-pre-wrap text-sm bg-muted/50 p-4 rounded-lg">
                {aiAnalysis}
              </div>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              Complete the audit questions above, then click "Generate Analysis" for AI-powered insights and action items.
            </p>
          )}
          <div className="flex gap-2">
            <Button
              onClick={generateAIAnalysis}
              disabled={getAnsweredCount() < 5 || isGenerating}
              className="gap-2"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <ClipboardCheck className="h-4 w-4" />
                  Generate Analysis
                </>
              )}
            </Button>
            <Button variant="outline" onClick={resetAudit} className="gap-2">
              <RotateCcw className="h-4 w-4" />
              Reset Audit
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
