import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useDemo } from "@/contexts/DemoContext";
import { DemoModeActivationTip } from "@/components/DemoModeActivationTip";
import { toast } from "sonner";
import { Link, useNavigate } from "react-router-dom";
import { PageTourHeader } from "@/components/PageTourHeader";
import { PageSEOConfig } from "@/components/seo/PageSEO";
import { ProductSchema } from "@/components/seo/StructuredData";
import { 
  Lightbulb,
  ArrowRight,
  ArrowLeft,
  Loader2,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  TrendingUp,
  FileText,
  DollarSign,
  Users,
  Clock,
  Phone,
  Download,
  GraduationCap,
  Shield,
  FlaskConical,
  Zap,
  Heart,
  Target,
  Brain,
  Save,
  FolderOpen,
  Sparkles,
  Home,
  ChevronRight,
  Pencil,
  FileDown,
  Copy,
  ChevronDown,
  ChevronUp
} from "lucide-react";
import { PDF_BRANDING } from "@/lib/pdfBranding";
import fdcLogo from "@/assets/fdc-logo.png";
import { Bot, RotateCcw } from "lucide-react";
import { TextToSpeech } from "@/components/TextToSpeech";
import { DemoDataBadge } from "@/components/DemoDataBadge";
import { demoIdeaEvaluatorData, demoIdeaFormData, DemoIdeaEvaluation } from "@/lib/demoDataSeeder";
import { IdeaDescriptionAssistant } from "@/components/IdeaDescriptionAssistant";

interface EvaluationResult {
  overallStatus: "green" | "yellow" | "red";
  overallScore: number;
  summary: string;
  dimensions: {
    complianceRisk: { score: number; label: string; explanation: string };
    operationalCapacity: { score: number; label: string; explanation: string };
    financialReality: { score: number; label: string; explanation: string };
    documentationLoad: { score: number; label: string; explanation: string };
    leadershipImpact: { score: number; label: string; explanation: string };
  };
  actionItems: {
    fixFirst: { title: string; description: string };
    monitoringStep: { title: string; description: string };
    trainingGap: { title: string; description: string };
  };
  recommendedCTA: "strategy_call" | "checklist" | "course";
}

// Screen 1: What are you thinking about?
const IDEA_CATEGORIES = [
  { value: "new_service", label: "Add a new service", description: "Launch a new service line like Adult Day, Remote Support, etc." },
  { value: "expand_county", label: "Expand to a new county", description: "Grow your geographic coverage area" },
  { value: "staffing_change", label: "Change staffing model or schedules", description: "Restructure how you staff services" },
  { value: "new_program_location", label: "Launch a new program or location", description: "Open a new facility or start a new program" },
  { value: "citation_response", label: "Respond to a citation or corrective action", description: "Address compliance issues proactively" },
];

const INDIVIDUALS_AFFECTED = [
  { value: "1-5", label: "1-5 individuals" },
  { value: "6-15", label: "6-15 individuals" },
  { value: "16-30", label: "16-30 individuals" },
  { value: "31-50", label: "31-50 individuals" },
  { value: "50+", label: "50+ individuals" },
];

const STAFF_COUNT = [
  { value: "1-3", label: "1-3 staff" },
  { value: "4-10", label: "4-10 staff" },
  { value: "11-20", label: "11-20 staff" },
  { value: "21-40", label: "21-40 staff" },
  { value: "40+", label: "40+ staff" },
];

const CITATION_HISTORY = [
  { value: "none", label: "No citations in this area" },
  { value: "past_resolved", label: "Past citations, all resolved" },
  { value: "recurring", label: "Recurring issues in this area" },
  { value: "current", label: "Currently addressing citations" },
];

const POLICY_STATUS = [
  { value: "complete", label: "Yes, policies and training are current" },
  { value: "partial", label: "Partially - some gaps exist" },
  { value: "minimal", label: "Minimal - significant work needed" },
  { value: "none", label: "No - would need to create from scratch" },
];

const TIMELINE = [
  { value: "30_days", label: "Within 30 days" },
  { value: "60_days", label: "Within 60 days" },
  { value: "90_days", label: "Within 90 days" },
  { value: "6_months", label: "Within 6 months" },
  { value: "1_year", label: "Within a year" },
];

export default function IdeaEvaluatorPage() {
  const { user } = useAuth();
  const { isDemoMode } = useDemo();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState<EvaluationResult | null>(null);
  const [ideaName, setIdeaName] = useState("");
  const [savedIdeas, setSavedIdeas] = useState<Array<{
    id: string;
    name: string;
    category: string;
    result: EvaluationResult | null;
    date: string;
  }>>([]);
  const [showSavedIdeas, setShowSavedIdeas] = useState(false);
  const [showInstructions, setShowInstructions] = useState(true);
  const [isSaved, setIsSaved] = useState(false);
  const [demoSavedIdeas, setDemoSavedIdeas] = useState<DemoIdeaEvaluation[]>([]);
  const [selectedDemoIdea, setSelectedDemoIdea] = useState<DemoIdeaEvaluation | null>(null);
  const [showAIAssistant, setShowAIAssistant] = useState(false);
  
  const [formData, setFormData] = useState(() => {
    // Load draft from localStorage
    const draft = localStorage.getItem("ideaEvaluatorDraft");
    if (draft) {
      try {
        return JSON.parse(draft);
      } catch (e) {
        console.error("Error loading draft:", e);
      }
    }
    return {
      ideaCategory: "",
      description: "",
      individualsAffected: "",
      staffCount: "",
      citationHistory: "",
      policyStatus: "",
      timeline: "",
      biggestFear: "",
    };
  });

  // Auto-save draft to localStorage
  useEffect(() => {
    if (formData.ideaCategory || formData.description) {
      localStorage.setItem("ideaEvaluatorDraft", JSON.stringify(formData));
    }
  }, [formData]);

  // Clear draft when evaluation is complete
  const clearDraft = () => {
    localStorage.removeItem("ideaEvaluatorDraft");
  };

  // Load saved ideas from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("evaluatedIdeas");
    if (saved) {
      try {
        setSavedIdeas(JSON.parse(saved));
      } catch (e) {
        console.error("Error loading saved ideas:", e);
      }
    }
  }, []);

  // Load demo data when demo mode is enabled
  useEffect(() => {
    if (isDemoMode) {
      setDemoSavedIdeas(demoIdeaEvaluatorData);
    } else {
      setDemoSavedIdeas([]);
      setSelectedDemoIdea(null);
    }
  }, [isDemoMode]);

  // Check for prefilled data from Billable Services page
  useEffect(() => {
    const prefillData = sessionStorage.getItem("idea-evaluator-prefill");
    if (prefillData) {
      try {
        const { ideaCategory, description } = JSON.parse(prefillData);
        setFormData(prev => ({
          ...prev,
          ideaCategory: ideaCategory || prev.ideaCategory,
          description: description || prev.description,
        }));
        sessionStorage.removeItem("idea-evaluator-prefill");
        toast.info("Service data loaded. Complete the form to evaluate.");
      } catch (e) {
        console.error("Error loading prefill data:", e);
      }
    }
  }, []);

  // Function to load a demo evaluation
  const loadDemoEvaluation = (demoIdea: DemoIdeaEvaluation) => {
    setSelectedDemoIdea(demoIdea);
    setFormData(demoIdea.formData);
    setResult(demoIdea.result);
    setIdeaName(demoIdea.name);
    setStep(3);
    toast.success(`Loaded demo evaluation: ${demoIdea.name}`);
  };

  // Function to pre-fill with demo form data
  const prefillDemoForm = () => {
    setFormData(demoIdeaFormData);
    toast.success("Form pre-filled with demo data");
  };

  const totalSteps = 2;
  const progressPercent = step === 1 ? 50 : 100;

  const canProceed = () => {
    if (step === 1) {
      return formData.ideaCategory && formData.description.trim().length >= 10;
    }
    if (step === 2) {
      return formData.individualsAffected && formData.staffCount && 
             formData.citationHistory && formData.policyStatus && 
             formData.timeline;
    }
    return false;
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("evaluate-idea", {
        body: formData,
      });

      if (error) throw error;

      if (data.error) {
        toast.error(data.error);
        return;
      }

      setResult(data);
      setStep(3);
    } catch (err: unknown) {
      console.error("Evaluation error:", err);
      toast.error("Failed to evaluate your idea. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setStep(1);
    setResult(null);
    setIdeaName("");
    setIsSaved(false);
    setSelectedDemoIdea(null);
    setFormData({
      ideaCategory: "",
      description: "",
      individualsAffected: "",
      staffCount: "",
      citationHistory: "",
      policyStatus: "",
      timeline: "",
      biggestFear: "",
    });
    clearDraft();
  };

  // Example descriptions based on category
  const EXAMPLE_DESCRIPTIONS: Record<string, string> = {
    new_service: "We want to start offering Adult Day Services in Franklin County. We've had requests from 3 families and think there's demand. We have 2 staff members with relevant experience but no current Adult Day license.",
    expand_county: "We currently serve individuals in Franklin County and want to expand into Delaware County. We've had 5 referrals from that area in the past 3 months. We'd need to hire 2 new DSPs to cover the area.",
    staffing_change: "We're considering switching from 12-hour shifts to 8-hour shifts for our residential staff. This would require hiring additional staff but might reduce turnover and overtime costs.",
    new_program_location: "We want to open a second group home in our current county. We've identified a property and have a waiting list of 4 individuals who need placement.",
    citation_response: "We received a citation for documentation issues in our medication administration records. We want to implement a new electronic medication tracking system to prevent future issues.",
  };

  const insertExample = () => {
    const example = EXAMPLE_DESCRIPTIONS[formData.ideaCategory] || EXAMPLE_DESCRIPTIONS.new_service;
    setFormData(prev => ({ ...prev, description: example }));
    toast.success("Example description inserted");
  };

  const handleSaveIdea = async () => {
    if (!user) {
      toast.error("Please sign in to save your idea");
      return;
    }
    
    if (!ideaName.trim()) {
      toast.error("Please enter a name for your idea");
      return;
    }
    
    setSaving(true);
    try {
      const { error } = await supabase
        .from("evaluated_ideas")
        .insert([{
          user_id: user.id,
          idea_name: ideaName.trim(),
          idea_category: formData.ideaCategory,
          description: formData.description,
          form_data: JSON.parse(JSON.stringify(formData)),
          result: result ? JSON.parse(JSON.stringify(result)) : null,
          status: "evaluated"
        }]);

      if (error) throw error;
      
      setIsSaved(true);
      toast.success("Idea saved to your dashboard!");
    } catch (err) {
      console.error("Error saving idea:", err);
      toast.error("Failed to save idea");
    } finally {
      setSaving(false);
    }
  };

  const getStatusConfig = (status: string) => {
    switch (status) {
      case "green":
        return {
          icon: CheckCircle2,
          color: "text-[hsl(var(--traffic-green))]",
          bg: "bg-[hsl(var(--traffic-green))]/10",
          border: "border-[hsl(var(--traffic-green))]/30",
          label: "Looking Good!",
          message: "This idea has strong potential with manageable risk.",
        };
      case "yellow":
        return {
          icon: AlertTriangle,
          color: "text-[hsl(var(--traffic-yellow))]",
          bg: "bg-[hsl(var(--traffic-yellow))]/10",
          border: "border-[hsl(var(--traffic-yellow))]/30",
          label: "Proceed With Caution",
          message: "High potential, but your compliance and capacity scores need attention.",
        };
      case "red":
        return {
          icon: XCircle,
          color: "text-[hsl(var(--traffic-red))]",
          bg: "bg-[hsl(var(--traffic-red))]/10",
          border: "border-[hsl(var(--traffic-red))]/30",
          label: "Citation Risk High",
          message: "If you launch in the next 60 days, your risk of citations and burnout is high.",
        };
      default:
        return {
          icon: AlertTriangle,
          color: "text-muted-foreground",
          bg: "bg-muted",
          border: "border-border",
          label: "Unknown",
          message: "",
        };
    }
  };

  const getDimensionIcon = (dimension: string) => {
    switch (dimension) {
      case "complianceRisk": return Shield;
      case "operationalCapacity": return Users;
      case "financialReality": return DollarSign;
      case "documentationLoad": return FileText;
      case "leadershipImpact": return Brain;
      default: return Target;
    }
  };

  const getDimensionLabel = (dimension: string) => {
    switch (dimension) {
      case "complianceRisk": return "Compliance Risk Score";
      case "operationalCapacity": return "Operational Capacity Score";
      case "financialReality": return "Financial Reality Score";
      case "documentationLoad": return "Documentation & Training Load";
      case "leadershipImpact": return "Leadership & Stress Impact";
      default: return dimension;
    }
  };

  // Edit mode handler - keeps form data but returns to step 1
  const handleEditEvaluation = () => {
    setStep(1);
    setResult(null);
    setIsSaved(false);
    toast.info("Edit your answers and re-evaluate");
  };

  // Copy results handler
  const handleCopyResults = async () => {
    if (!result) return;
    
    const getStatusLabel = (status: string) => {
      switch (status) {
        case "green": return "✅ Looking Good";
        case "yellow": return "⚠️ Proceed With Caution";
        case "red": return "🔴 High Risk";
        default: return "Not Evaluated";
      }
    };
    
    const categoryLabel = IDEA_CATEGORIES.find(c => c.value === formData.ideaCategory)?.label || formData.ideaCategory;
    
    const dimensionLines = Object.entries(result.dimensions).map(([key, dim]) => {
      return `  • ${getDimensionLabel(key)}: ${dim.score}/10 - ${dim.explanation}`;
    }).join('\n');
    
    const textContent = `
📊 IDEA EVALUATION RESULTS
========================
${ideaName ? `Idea: ${ideaName}\n` : ''}Category: ${categoryLabel}
Status: ${getStatusLabel(result.overallStatus)} (Score: ${result.overallScore}/10)

📝 SUMMARY
${result.summary}

📈 DIMENSION SCORES
${dimensionLines}

🎯 ACTION ITEMS
• Fix First: ${result.actionItems.fixFirst.title} - ${result.actionItems.fixFirst.description}
• Monitoring: ${result.actionItems.monitoringStep.title} - ${result.actionItems.monitoringStep.description}
• Training Gap: ${result.actionItems.trainingGap.title} - ${result.actionItems.trainingGap.description}

Generated by FocusOS Idea Checker
    `.trim();
    
    try {
      await navigator.clipboard.writeText(textContent);
      toast.success("📋 Results copied to clipboard!", {
        description: "You can now paste this summary anywhere.",
      });
    } catch (err) {
      console.error("Failed to copy:", err);
      toast.error("Failed to copy results");
    }
  };

  // PDF Export handler
  const [generatingPDF, setGeneratingPDF] = useState(false);
  const handleExportPDF = async () => {
    if (!result) return;
    setGeneratingPDF(true);
    
    try {
      const getStatusLabel = (status: string) => {
        switch (status) {
          case "green": return "Looking Good";
          case "yellow": return "Proceed With Caution";
          case "red": return "High Risk";
          default: return "Not Evaluated";
        }
      };
      
      const getStatusColor = (status: string) => {
        switch (status) {
          case "green": return "#22c55e";
          case "yellow": return "#eab308";
          case "red": return "#ef4444";
          default: return "#6b7280";
        }
      };

      const statusColor = getStatusColor(result.overallStatus);
      const statusLabel = getStatusLabel(result.overallStatus);
      const categoryLabel = IDEA_CATEGORIES.find(c => c.value === formData.ideaCategory)?.label || formData.ideaCategory;
      const date = new Date().toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });

      const htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <title>${ideaName || "Idea Evaluation"} - Evaluation Report</title>
          <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body { 
              font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
              line-height: 1.6; 
              color: #1f2937; 
              padding: 40px;
              max-width: 800px;
              margin: 0 auto;
            }
            .pdf-header {
              display: flex;
              justify-content: space-between;
              align-items: center;
              padding-bottom: 15px;
              border-bottom: 3px solid ${PDF_BRANDING.primaryColor};
              margin-bottom: 25px;
            }
            .header-left {
              display: flex;
              align-items: center;
              gap: 12px;
            }
            .logo { width: 45px; height: auto; }
            .company-info h1 { font-size: 12pt; color: ${PDF_BRANDING.primaryColor}; font-weight: 700; margin: 0; }
            .company-info p { font-size: 9pt; color: ${PDF_BRANDING.accentColor}; font-weight: 600; margin: 0; }
            .idea-header { 
              background: linear-gradient(135deg, ${PDF_BRANDING.primaryColor}, #3b82f6); 
              color: white; 
              padding: 30px; 
              border-radius: 12px;
              margin-bottom: 30px;
            }
            .idea-header h2 { font-size: 28px; margin-bottom: 8px; }
            .idea-header .meta { opacity: 0.9; font-size: 14px; }
            .status-badge {
              display: inline-block;
              background: ${statusColor};
              color: white;
              padding: 8px 20px;
              border-radius: 20px;
              font-weight: 600;
              margin-top: 15px;
            }
            .section { 
              background: #f8fafc; 
              border: 1px solid #e2e8f0;
              border-radius: 8px; 
              padding: 24px; 
              margin-bottom: 20px;
            }
            .section h3 { 
              color: ${PDF_BRANDING.primaryColor}; 
              font-size: 18px; 
              margin-bottom: 16px;
              padding-bottom: 8px;
              border-bottom: 2px solid #e2e8f0;
            }
            .summary { font-size: 16px; line-height: 1.8; }
            .dimensions { display: grid; gap: 16px; }
            .dimension {
              background: white;
              border: 1px solid #e2e8f0;
              border-radius: 8px;
              padding: 16px;
            }
            .dimension-header {
              display: flex;
              justify-content: space-between;
              align-items: center;
              margin-bottom: 8px;
            }
            .dimension-name { font-weight: 600; color: ${PDF_BRANDING.primaryColor}; }
            .dimension-score { font-weight: 700; font-size: 18px; }
            .score-green { color: #22c55e; }
            .score-yellow { color: #eab308; }
            .score-red { color: #ef4444; }
            .dimension-explanation { font-size: 14px; color: #4b5563; }
            .action-items { display: grid; gap: 12px; }
            .action-item {
              background: white;
              border-left: 4px solid ${PDF_BRANDING.accentColor};
              padding: 16px;
            }
            .action-item h4 { color: ${PDF_BRANDING.primaryColor}; font-size: 14px; margin-bottom: 4px; }
            .action-item p { font-size: 14px; color: #4b5563; }
            .pdf-footer {
              margin-top: 30px;
              padding-top: 15px;
              border-top: 2px solid ${PDF_BRANDING.primaryColor};
              display: flex;
              justify-content: space-between;
              font-size: 9pt;
              color: #666;
            }
            .footer-brand { color: ${PDF_BRANDING.primaryColor}; font-weight: 600; }
            @media print {
              body { padding: 20px; }
              .section { break-inside: avoid; }
            }
          </style>
        </head>
        <body>
          <div class="pdf-header">
            <div class="header-left">
              <img src="${fdcLogo}" class="logo" alt="FDC Logo" />
              <div class="company-info">
                <h1>${PDF_BRANDING.companyName}</h1>
                <p>${PDF_BRANDING.appName}</p>
              </div>
            </div>
          </div>

          <div class="idea-header">
            <h2>${ideaName || "Idea Evaluation"}</h2>
            <div class="meta">${categoryLabel} • ${date}</div>
            <div class="status-badge">${statusLabel} (${result.overallScore}/10)</div>
          </div>

          <div class="section">
            <h3>Description</h3>
            <p class="summary">${formData.description}</p>
          </div>

          <div class="section">
            <h3>AI Evaluation Summary</h3>
            <p class="summary">${result.summary}</p>
          </div>

          <div class="section">
            <h3>Dimension Scores</h3>
            <div class="dimensions">
              ${Object.entries(result.dimensions).map(([key, dim]) => `
                <div class="dimension">
                  <div class="dimension-header">
                    <span class="dimension-name">${getDimensionLabel(key)}</span>
                    <span class="dimension-score ${dim.score >= 7 ? 'score-green' : dim.score >= 4 ? 'score-yellow' : 'score-red'}">${dim.score}/10</span>
                  </div>
                  <div class="dimension-explanation">${dim.explanation}</div>
                </div>
              `).join('')}
            </div>
          </div>

          <div class="section">
            <h3>Recommended Action Items</h3>
            <div class="action-items">
              <div class="action-item">
                <h4>🔧 Fix First</h4>
                <p><strong>${result.actionItems.fixFirst.title}</strong><br>${result.actionItems.fixFirst.description}</p>
              </div>
              <div class="action-item">
                <h4>📊 Monitoring Step</h4>
                <p><strong>${result.actionItems.monitoringStep.title}</strong><br>${result.actionItems.monitoringStep.description}</p>
              </div>
              <div class="action-item">
                <h4>📚 Training Gap</h4>
                <p><strong>${result.actionItems.trainingGap.title}</strong><br>${result.actionItems.trainingGap.description}</p>
              </div>
            </div>
          </div>

          <div class="pdf-footer">
            <span class="footer-brand">${PDF_BRANDING.companyName} | ${PDF_BRANDING.appName}</span>
            <span>Generated: ${date}</span>
          </div>
        </body>
        </html>
      `;

      const blob = new Blob([htmlContent], { type: "text/html" });
      const url = URL.createObjectURL(blob);
      
      const printWindow = window.open(url, "_blank");
      if (printWindow) {
        printWindow.onload = () => {
          printWindow.print();
        };
      }
      
      toast.success("📥 PDF ready for download!", {
        description: "Use your browser's print dialog to save as PDF or print directly.",
        duration: 5000,
      });
    } catch (error) {
      console.error("Error generating PDF:", error);
      toast.error("Failed to generate PDF", {
        description: "Please try again or contact support if the issue persists.",
      });
    } finally {
      setGeneratingPDF(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <PageSEOConfig page="evaluate" />
      <ProductSchema 
        name="AI-Powered Idea Evaluator" 
        description="Evaluate new agency initiatives for compliance risk, financial impact, and operational complexity using AI."
      />
      
      {/* Navigation with Back Button and Show Me How */}
      <div className="bg-muted/30 border-b border-border">
        <div className="container px-4 py-2">
          <PageTourHeader routePath="/evaluate" />
          
          {/* Breadcrumb Navigation */}
          <nav aria-label="Breadcrumb">
            <ol className="flex items-center flex-wrap gap-1 text-sm">
              <li className="flex items-center">
                <Link
                  to="/"
                  className="flex items-center gap-1.5 text-muted-foreground hover:text-foreground transition-colors px-2 py-1 rounded-md hover:bg-muted"
                >
                  <Home className="h-3.5 w-3.5" />
                  <span>Home</span>
                </Link>
              </li>
              <ChevronRight className="h-4 w-4 text-muted-foreground mx-1 flex-shrink-0" />
              <li className="flex items-center">
                <span className="flex items-center gap-1.5 text-muted-foreground px-2 py-1">
                  <Target className="h-3.5 w-3.5" />
                  <span>Prepare</span>
                </span>
              </li>
              <ChevronRight className="h-4 w-4 text-muted-foreground mx-1 flex-shrink-0" />
              <li className="flex items-center">
                <span className="flex items-center gap-1.5 font-medium text-foreground px-2 py-1 rounded-md bg-primary/10">
                  <Lightbulb className="h-3.5 w-3.5 text-primary" />
                  <span>Idea Evaluator</span>
                </span>
              </li>
            </ol>
          </nav>
        </div>
      </div>
      
      <main className="flex-grow py-8 px-4">
        <div className="container mx-auto max-w-3xl">
          
          {step < 3 && (
            <>
              {/* Hero Section */}
              <div className="text-center mb-8 sm:mb-10">
                <div className="inline-flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-br from-accent to-accent/60 mb-4 sm:mb-6 shadow-gold">
                  <Lightbulb className="h-8 w-8 sm:h-10 sm:w-10 text-accent-foreground" />
                </div>
                <h1 className="font-display text-xl sm:text-2xl md:text-3xl font-bold text-foreground mb-2 sm:mb-3">
                  Idea Checker
                </h1>
                <p className="text-xs sm:text-sm md:text-base text-muted-foreground max-w-xl mx-auto">
                  Find out if your idea is compliant and sustainable
                </p>
                <p className="text-xs text-muted-foreground mt-2 hidden sm:block">
                  For DODD agency owners, DOOs, HR leads, and QIDPs
                </p>
              </div>

              {/* TTS Instructions Card */}
              <Card className="mb-8 border-primary/20 bg-gradient-to-br from-primary/5 to-accent/5">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="p-2 rounded-full bg-primary/10">
                        <Brain className="h-5 w-5 text-primary" />
                      </div>
                      <CardTitle className="text-lg">How It Works</CardTitle>
                    </div>
                    <div className="flex items-center gap-2">
                      <TextToSpeech 
                        text="Welcome to the FocusOS Idea Checker. This tool helps you evaluate new agency initiatives before you commit resources. Here's how it works: Step 1, select what type of change you're considering, whether it's a new service, expanding to a new county, changing your staffing model, or responding to a citation. Step 2, answer guided questions about your situation including staff count, individuals affected, citation history, and policy readiness. Step 3, receive your AI-powered evaluation with scores across five dimensions: Compliance Risk, Operational Capacity, Financial Reality, Documentation Load, and Leadership Impact. You'll get a traffic light rating of green, yellow, or red, plus specific action items. For example, if you're thinking about adding Adult Day Services, you might describe it like this: We want to start offering Adult Day Services in Franklin County. We've had requests from 3 families and think there's demand. We have 2 staff members with relevant experience but no current Adult Day license. This gives our AI the context needed to provide accurate guidance."
                        variant="button"
                        label="Listen"
                      />
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setShowInstructions(!showInstructions)}
                        className="gap-1"
                      >
                        {showInstructions ? (
                          <>
                            Hide
                            <ChevronUp className="h-4 w-4" />
                          </>
                        ) : (
                          <>
                            Show
                            <ChevronDown className="h-4 w-4" />
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                {showInstructions && (
                  <CardContent className="space-y-4 pt-0">
                    <div className="grid gap-3 sm:grid-cols-3">
                      <div className="flex items-start gap-3 p-3 rounded-lg bg-background/50 border border-border/50">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary font-bold text-sm">1</div>
                        <div>
                          <p className="font-medium text-sm">Select Your Change</p>
                          <p className="text-xs text-muted-foreground">New service, expansion, staffing, or citation response</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3 p-3 rounded-lg bg-background/50 border border-border/50">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary font-bold text-sm">2</div>
                        <div>
                          <p className="font-medium text-sm">Answer Questions</p>
                          <p className="text-xs text-muted-foreground">Staff, individuals, citations, policies, timeline</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3 p-3 rounded-lg bg-background/50 border border-border/50">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary font-bold text-sm">3</div>
                        <div>
                          <p className="font-medium text-sm">Get AI Evaluation</p>
                          <p className="text-xs text-muted-foreground">5 dimension scores + action items</p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="p-4 rounded-lg bg-muted/50 border border-border/50">
                      <p className="text-sm font-medium text-foreground mb-2">💡 Example Description:</p>
                      <p className="text-sm text-muted-foreground italic">
                        "We want to start offering Adult Day Services in Franklin County. We've had requests from 3 families and think there's demand. We have 2 staff members with relevant experience but no current Adult Day license."
                      </p>
                    </div>
                  </CardContent>
                )}
              </Card>

              {/* Progress */}
              <div className="mb-8">
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-muted-foreground">Step {step} of {totalSteps}</span>
                  <span className="text-muted-foreground">{progressPercent}% complete</span>
                </div>
                <Progress value={progressPercent} className="h-2" />
              </div>

              {/* Demo Mode Panel */}
              <DemoModeActivationTip
                description="sample idea evaluations and feasibility scores"
                className="mb-6"
              />
              {isDemoMode && (
                <Card className="mb-6 border-accent/50 bg-accent/5">
                  <CardHeader className="pb-3">
                    <div className="flex items-center gap-2">
                      <Sparkles className="h-5 w-5 text-accent" />
                      <CardTitle className="text-lg">Demo Mode Active</CardTitle>
                      <DemoDataBadge />
                    </div>
                    <CardDescription>
                      Explore pre-evaluated ideas or pre-fill the form with sample data
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Demo control buttons */}
                    <div className="flex flex-wrap gap-2">
                      <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={prefillDemoForm}
                        className="gap-2"
                      >
                        <FlaskConical className="h-4 w-4" />
                        Load Demo Data
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleReset}
                        className="gap-2"
                      >
                        <RotateCcw className="h-4 w-4" />
                        Reset Form
                      </Button>
                    </div>
                    
                    {/* Demo saved evaluations */}
                    {demoSavedIdeas.length > 0 && (
                      <div className="space-y-2">
                        <Label className="text-sm font-medium">View Demo Evaluations:</Label>
                        <div className="grid gap-2">
                          {demoSavedIdeas.map((idea) => {
                            const statusColors = {
                              green: "border-l-[hsl(var(--traffic-green))] bg-[hsl(var(--traffic-green))]/5",
                              yellow: "border-l-[hsl(var(--traffic-yellow))] bg-[hsl(var(--traffic-yellow))]/5",
                              red: "border-l-[hsl(var(--traffic-red))] bg-[hsl(var(--traffic-red))]/5",
                            };
                            const statusIcons = {
                              green: <CheckCircle2 className="h-4 w-4 text-[hsl(var(--traffic-green))]" />,
                              yellow: <AlertTriangle className="h-4 w-4 text-[hsl(var(--traffic-yellow))]" />,
                              red: <XCircle className="h-4 w-4 text-[hsl(var(--traffic-red))]" />,
                            };
                            return (
                              <button
                                key={idea.id}
                                onClick={() => loadDemoEvaluation(idea)}
                                className={`p-3 rounded-lg border-l-4 text-left transition-all hover:opacity-80 ${statusColors[idea.result.overallStatus]}`}
                              >
                                <div className="flex items-center justify-between">
                                  <span className="font-medium text-sm">{idea.name}</span>
                                  {statusIcons[idea.result.overallStatus]}
                                </div>
                                <div className="text-xs text-muted-foreground mt-1">
                                  Score: {idea.result.overallScore}/100
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}
            </>
          )}

          {/* Step 1: Choose what you are thinking about */}
          {step === 1 && (
            <Card className="border-t-4 border-t-accent animate-fade-up">
              <CardHeader>
                <CardTitle className="text-xl">What are you thinking about?</CardTitle>
                <CardDescription>Select the type of change you&apos;re considering</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div data-tour="idea-category" className="grid gap-3">
                  {IDEA_CATEGORIES.map((category) => (
                    <button
                      key={category.value}
                      onClick={() => setFormData(prev => ({ ...prev, ideaCategory: category.value }))}
                      className={`p-4 rounded-lg border-2 text-left transition-all ${
                        formData.ideaCategory === category.value
                          ? "border-accent bg-accent/10"
                          : "border-border hover:border-accent/50 hover:bg-muted/50"
                      }`}
                    >
                      <div className="font-semibold text-foreground">{category.label}</div>
                      <div className="text-sm text-muted-foreground">{category.description}</div>
                    </button>
                  ))}
                </div>

                <div className="space-y-2 pt-4">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <Label className="text-base font-semibold">What exactly do you want to launch or change?</Label>
                    <div className="flex items-center gap-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={insertExample}
                        className="gap-1 text-xs text-muted-foreground hover:text-foreground"
                      >
                        <Sparkles className="h-3 w-3" />
                        Insert Example
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setShowAIAssistant(true)}
                        disabled={!formData.ideaCategory}
                        className="gap-2"
                      >
                        <Bot className="h-4 w-4" />
                        AI Helper
                      </Button>
                      {formData.description && (
                        <TextToSpeech text={formData.description} />
                      )}
                    </div>
                  </div>
                  
                  {/* AI Assistant Panel */}
                  {showAIAssistant && formData.ideaCategory && (
                    <IdeaDescriptionAssistant
                      category={formData.ideaCategory}
                      onDescriptionGenerated={(desc) => {
                        setFormData(prev => ({ ...prev, description: desc }));
                        setShowAIAssistant(false);
                      }}
                      onClose={() => setShowAIAssistant(false)}
                    />
                  )}
                  <Textarea
                    data-tour="idea-description"
                    placeholder="Be specific—the more detail you give, the better our analysis. Example: We want to start offering Adult Day Services in Franklin County. We've had requests from 3 families and think there's demand..."
                    value={formData.description}
                    onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                    rows={4}
                  />
                  <p className="text-xs text-muted-foreground">
                    {formData.description.length < 10 
                      ? `Enter at least ${10 - formData.description.length} more characters`
                      : "✓ Description ready"}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2 gap-4">
                  {(formData.ideaCategory || formData.description) && (
                    <p className="text-xs text-muted-foreground">
                      <Save className="inline h-3 w-3 mr-1" />
                      Draft auto-saved
                    </p>
                  )}
                  <div className="flex items-center gap-2 ml-auto">
                    {!canProceed() && (
                      <p className="text-xs text-muted-foreground">
                        {!formData.ideaCategory && "Select a category"}
                        {formData.ideaCategory && formData.description.length < 10 && "Add more details"}
                      </p>
                    )}
                    <Button
                      onClick={() => setStep(2)}
                      disabled={!canProceed()}
                      className="bg-accent text-accent-foreground hover:bg-accent/90"
                    >
                      Continue
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Step 2: Guided Questions */}
          {step === 2 && (
            <Card className="border-t-4 border-t-primary animate-fade-up">
              <CardHeader>
                <CardTitle className="text-xl">Tell us more about your situation</CardTitle>
                <CardDescription>These questions help us give you accurate, personalized guidance</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label>How many individuals would this affect in year one?</Label>
                  <Select
                    value={formData.individualsAffected}
                    onValueChange={(v) => setFormData(prev => ({ ...prev, individualsAffected: v }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select number of individuals..." />
                    </SelectTrigger>
                    <SelectContent>
                      {INDIVIDUALS_AFFECTED.map(opt => (
                        <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>How many staff do you currently have for this service?</Label>
                  <Select
                    value={formData.staffCount}
                    onValueChange={(v) => setFormData(prev => ({ ...prev, staffCount: v }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select staff count..." />
                    </SelectTrigger>
                    <SelectContent>
                      {STAFF_COUNT.map(opt => (
                        <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>What is your history with citations in this area?</Label>
                  <Select
                    value={formData.citationHistory}
                    onValueChange={(v) => setFormData(prev => ({ ...prev, citationHistory: v }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select citation history..." />
                    </SelectTrigger>
                    <SelectContent>
                      {CITATION_HISTORY.map(opt => (
                        <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Do you already have policies and training that cover this type of service?</Label>
                  <Select
                    value={formData.policyStatus}
                    onValueChange={(v) => setFormData(prev => ({ ...prev, policyStatus: v }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select policy status..." />
                    </SelectTrigger>
                    <SelectContent>
                      {POLICY_STATUS.map(opt => (
                        <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>What is your target timeframe to launch?</Label>
                  <Select
                    value={formData.timeline}
                    onValueChange={(v) => setFormData(prev => ({ ...prev, timeline: v }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select timeline..." />
                    </SelectTrigger>
                    <SelectContent>
                      {TIMELINE.map(opt => (
                        <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label>What is your biggest fear about this idea? (Optional)</Label>
                    <div className="flex items-center gap-1">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => window.dispatchEvent(new CustomEvent('open-ai-assistant'))}
                        className="gap-2"
                      >
                        <Bot className="h-4 w-4" />
                        Ask AI
                      </Button>
                      {formData.biggestFear && (
                        <TextToSpeech text={formData.biggestFear} />
                      )}
                    </div>
                  </div>
                  <Textarea
                    placeholder="What keeps you up at night about this change? What could go wrong?"
                    value={formData.biggestFear}
                    onChange={(e) => setFormData(prev => ({ ...prev, biggestFear: e.target.value }))}
                    rows={2}
                  />
                </div>

                <div className="flex justify-between pt-2">
                  <Button variant="outline" onClick={() => setStep(1)}>
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back
                  </Button>
                  <Button
                    data-tour="idea-submit"
                    onClick={handleSubmit}
                    disabled={!canProceed() || loading}
                    className="bg-accent text-accent-foreground hover:bg-accent/90"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Analyzing...
                      </>
                    ) : (
                      <>
                        <Zap className="mr-2 h-4 w-4" />
                        Check My Idea
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Step 3: Results */}
          {step === 3 && result && (
            <div className="space-y-8 animate-fade-up">
              {/* Navigation - Start New Evaluation */}
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  {/* Back button - returns to form when viewing demo results */}
                  {isDemoMode && selectedDemoIdea ? (
                    <Button 
                      variant="outline" 
                      onClick={() => {
                        setStep(1);
                        setResult(null);
                        setSelectedDemoIdea(null);
                        setIdeaName("");
                        setFormData({
                          ideaCategory: "",
                          description: "",
                          individualsAffected: "",
                          staffCount: "",
                          citationHistory: "",
                          policyStatus: "",
                          timeline: "",
                          biggestFear: "",
                        });
                      }}
                      className="gap-2"
                    >
                      <ArrowLeft className="h-4 w-4" />
                      Back
                    </Button>
                  ) : (
                    <>
                      <Button 
                        variant="outline" 
                        onClick={handleReset}
                        className="gap-2"
                      >
                        <ArrowLeft className="h-4 w-4" />
                        Start New Evaluation
                      </Button>
                      <Button 
                        variant="secondary" 
                        onClick={handleEditEvaluation}
                        className="gap-2"
                      >
                        <Pencil className="h-4 w-4" />
                        Edit & Re-evaluate
                      </Button>
                    </>
                  )}
                </div>
                {user && (
                  <Button variant="ghost" size="sm" asChild>
                    <Link to="/saved-ideas" className="gap-2">
                      <FolderOpen className="h-4 w-4" />
                      View Saved Ideas
                    </Link>
                  </Button>
                )}
              </div>

              {/* Demo indicator */}
              {isDemoMode && selectedDemoIdea && (
                <div className="flex items-center justify-center gap-2 p-3 bg-accent/10 rounded-lg border border-accent/30">
                  <Sparkles className="h-4 w-4 text-accent" />
                  <span className="text-sm font-medium text-accent">
                    Viewing demo evaluation: {selectedDemoIdea.name}
                  </span>
                  <DemoDataBadge />
                </div>
              )}
              
              {/* Overall Score Card */}
              {(() => {
                const statusConfig = getStatusConfig(result.overallStatus);
                const StatusIcon = statusConfig.icon;
                return (
                  <Card className={`${statusConfig.bg} border-2 ${statusConfig.border}`}>
                    <CardContent className="pt-8 pb-8">
                      <div className="text-center">
                        <div className={`inline-flex items-center justify-center w-24 h-24 rounded-full ${statusConfig.bg} border-4 ${statusConfig.border} mb-4`}>
                          <StatusIcon className={`h-12 w-12 ${statusConfig.color}`} />
                        </div>
                        <h2 className={`font-display text-3xl font-bold ${statusConfig.color} mb-2`}>
                          {statusConfig.label}
                        </h2>
                        <p className="text-muted-foreground mb-4">{statusConfig.message}</p>
                      </div>
                      <p className="text-center text-foreground mt-6 max-w-lg mx-auto text-lg">
                        {result.summary}
                      </p>
                    </CardContent>
                  </Card>
                );
              })()}

              {/* Dimension Scores - SCALE & 5S Framework */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-accent" />
                    Your Scores
                  </CardTitle>
                  <CardDescription>Based on SCALE & 5S frameworks: Structure, Compliance, Accountability, Leadership, Excellence</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4">
                    {Object.entries(result.dimensions).map(([key, dim]) => {
                      const Icon = getDimensionIcon(key);
                      const scoreColor = dim.score >= 7 ? "text-[hsl(var(--traffic-green))]" : 
                                        dim.score >= 4 ? "text-[hsl(var(--traffic-yellow))]" : 
                                        "text-[hsl(var(--traffic-red))]";
                      const scoreBg = dim.score >= 7 ? "bg-[hsl(var(--traffic-green))]/10" : 
                                     dim.score >= 4 ? "bg-[hsl(var(--traffic-yellow))]/10" : 
                                     "bg-[hsl(var(--traffic-red))]/10";
                      return (
                        <div key={key} className={`p-4 rounded-lg ${scoreBg} border border-border`}>
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex items-start gap-3">
                              <div className="w-10 h-10 rounded-lg bg-card flex items-center justify-center flex-shrink-0">
                                <Icon className="h-5 w-5 text-primary" />
                              </div>
                              <div>
                                <h4 className="font-semibold text-foreground">
                                  {getDimensionLabel(key)}
                                </h4>
                                <p className="text-sm text-muted-foreground mt-1">
                                  {dim.explanation}
                                </p>
                              </div>
                            </div>
                            <div className="text-right flex-shrink-0">
                              <span className={`text-2xl font-bold ${scoreColor}`}>
                                {dim.score}/10
                              </span>
                              <p className={`text-xs font-medium ${scoreColor}`}>{dim.label}</p>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>

              {/* Action Items - 3 Bullets */}
              <Card className="border-accent/30">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Target className="h-5 w-5 text-accent" />
                    Before You Move Forward
                  </CardTitle>
                  <CardDescription>
                    Three things to address based on your situation
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {/* Fix First */}
                    <div className="flex gap-3 p-4 rounded-lg bg-[hsl(var(--traffic-red))]/5 border border-[hsl(var(--traffic-red))]/20">
                      <div className="w-8 h-8 rounded-full bg-[hsl(var(--traffic-red))]/20 flex items-center justify-center flex-shrink-0">
                        <AlertTriangle className="h-4 w-4 text-[hsl(var(--traffic-red))]" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-foreground">Fix First: {result.actionItems.fixFirst.title}</h4>
                        <p className="text-sm text-muted-foreground">{result.actionItems.fixFirst.description}</p>
                      </div>
                    </div>

                    {/* Monitoring Step */}
                    <div className="flex gap-3 p-4 rounded-lg bg-[hsl(var(--traffic-yellow))]/5 border border-[hsl(var(--traffic-yellow))]/20">
                      <div className="w-8 h-8 rounded-full bg-[hsl(var(--traffic-yellow))]/20 flex items-center justify-center flex-shrink-0">
                        <Clock className="h-4 w-4 text-[hsl(var(--traffic-yellow))]" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-foreground">Add Monitoring: {result.actionItems.monitoringStep.title}</h4>
                        <p className="text-sm text-muted-foreground">{result.actionItems.monitoringStep.description}</p>
                      </div>
                    </div>

                    {/* Training Gap */}
                    <div className="flex gap-3 p-4 rounded-lg bg-primary/5 border border-primary/20">
                      <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                        <GraduationCap className="h-4 w-4 text-primary" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-foreground">Close Gap: {result.actionItems.trainingGap.title}</h4>
                        <p className="text-sm text-muted-foreground">{result.actionItems.trainingGap.description}</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Save & Export Card */}
              <Card className="border-accent/30">
                <CardContent className="py-6">
                  <div className="flex flex-col gap-4">
                    {/* Save Section */}
                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                      <div className="flex-1">
                        <h4 className="font-semibold text-foreground flex items-center gap-2">
                          <Save className="h-5 w-5 text-accent" />
                          Save This Evaluation
                        </h4>
                        <p className="text-sm text-muted-foreground mt-1">
                          {user ? "Save to your dashboard to track and compare later" : "Sign in to save your evaluations"}
                        </p>
                      </div>
                      {user ? (
                        <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
                          {!isSaved ? (
                            <>
                              <Input
                                placeholder="Name this idea..."
                                value={ideaName}
                                onChange={(e) => setIdeaName(e.target.value)}
                                className="sm:w-48"
                              />
                              <Button 
                                onClick={handleSaveIdea}
                                disabled={saving || !ideaName.trim()}
                                className="bg-accent text-accent-foreground hover:bg-accent/90"
                              >
                                {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
                                Save
                              </Button>
                            </>
                          ) : (
                            <div className="flex items-center gap-2">
                              <CheckCircle2 className="h-5 w-5 text-[hsl(var(--traffic-green))]" />
                              <span className="text-sm text-[hsl(var(--traffic-green))] font-medium">Saved!</span>
                              <Button variant="outline" size="sm" asChild>
                                <Link to="/saved-ideas">
                                  <FolderOpen className="h-4 w-4 mr-2" />
                                  View All Ideas
                                </Link>
                              </Button>
                            </div>
                          )}
                        </div>
                      ) : (
                        <Button variant="outline" asChild>
                          <Link to="/auth">Sign In to Save</Link>
                        </Button>
                      )}
                    </div>
                    
                    {/* Export & Copy Section */}
                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 pt-4 border-t border-border">
                      <div className="flex-1">
                        <h4 className="font-semibold text-foreground flex items-center gap-2">
                          <FileDown className="h-5 w-5 text-primary" />
                          Export & Share
                        </h4>
                        <p className="text-sm text-muted-foreground mt-1">
                          Download PDF or copy results to clipboard
                        </p>
                      </div>
                      <div className="flex gap-2 flex-wrap">
                        <Button 
                          variant="outline" 
                          onClick={handleCopyResults}
                        >
                          <Copy className="h-4 w-4 mr-2" />
                          Copy Results
                        </Button>
                        <Button 
                          variant="outline" 
                          onClick={handleExportPDF}
                          disabled={generatingPDF}
                        >
                          {generatingPDF ? (
                            <Loader2 className="h-4 w-4 animate-spin mr-2" />
                          ) : (
                            <FileDown className="h-4 w-4 mr-2" />
                          )}
                          Export PDF
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* CTA Section */}
              <Card className="bg-gradient-hero text-primary-foreground">
                <CardContent className="py-8">
                  <div className="text-center">
                    <Heart className="h-12 w-12 mx-auto mb-4 text-accent" />
                    <h3 className="font-display text-2xl font-bold mb-2">
                      Ready to Make This Idea Work?
                    </h3>
                    <p className="text-primary-foreground/80 mb-6 max-w-md mx-auto">
                      Get expert guidance tailored to your agency&apos;s specific situation.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-3 justify-center">
                      <Button 
                        asChild 
                        className="bg-accent text-accent-foreground hover:bg-accent/90"
                      >
                        <a href="https://focuseddrivencompliance.com" target="_blank" rel="noopener noreferrer">
                          <Phone className="mr-2 h-4 w-4" />
                          Book a Compliance Strategy Session
                        </a>
                      </Button>
                      <Button 
                        asChild
                        variant="outline"
                        className="border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10"
                      >
                        <a href="/resources">
                          <Download className="mr-2 h-4 w-4" />
                          Download Monitoring Checklist
                        </a>
                      </Button>
                    </div>
                    <div className="mt-4">
                      <Button 
                        asChild
                        variant="link"
                        className="text-primary-foreground/70 hover:text-primary-foreground"
                      >
                        <a href="https://focuseddrivencompliance.com" target="_blank" rel="noopener noreferrer">
                          <GraduationCap className="mr-2 h-4 w-4" />
                          View courses that address this gap
                        </a>
                      </Button>
                    </div>
                    <div className="mt-6 pt-6 border-t border-primary-foreground/20">
                      <Button 
                        variant="ghost" 
                        onClick={handleReset}
                        className="text-primary-foreground/70 hover:text-primary-foreground hover:bg-primary-foreground/10"
                      >
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Evaluate Another Idea
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
