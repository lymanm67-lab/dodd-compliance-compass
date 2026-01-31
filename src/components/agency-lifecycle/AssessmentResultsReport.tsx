import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import confetti from "canvas-confetti";
import { 
  Download, 
  Printer, 
  CheckCircle2, 
  AlertTriangle, 
  XCircle,
  TrendingUp,
  Target,
  Lightbulb,
  ArrowRight,
  Shield,
  FileText,
  Users,
  Clock,
  Calendar,
  Save
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "sonner";
import { openPrintableContent } from "@/lib/pdfExportUtils";
import { PDF_BRANDING, getPDFHeader, getPDFFooter, getPDFHeaderStyles, getBase64Logo } from "@/lib/pdfBranding";

interface AssessmentQuestion {
  id: string;
  question: string;
  options: { label: string; score: number }[];
}

interface AssessmentResultsReportProps {
  questions: AssessmentQuestion[];
  answers: Record<string, number>;
  score: number;
  grade: { grade: string; label: string; color: string };
  onSave?: () => Promise<boolean>;
  isSaving?: boolean;
  showSaveButton?: boolean;
}

interface Recommendation {
  area: string;
  icon: React.ReactNode;
  priority: "high" | "medium" | "low";
  issue: string;
  action: string;
  timeline: string;
}

const getRecommendations = (
  questions: AssessmentQuestion[],
  answers: Record<string, number>
): Recommendation[] => {
  const recommendations: Recommendation[] = [];

  // Q1: Documentation review frequency
  if (answers.q1 !== undefined && answers.q1 < 2) {
    recommendations.push({
      area: "Documentation",
      icon: <FileText className="w-5 h-5" />,
      priority: answers.q1 === 0 ? "high" : "medium",
      issue: "Documentation reviews are not frequent enough to catch issues early",
      action: "Implement daily or weekly documentation spot-checks using a rotating audit schedule",
      timeline: "Start within 1 week"
    });
  }

  // Q2: Training tracking
  if (answers.q2 !== undefined && answers.q2 < 2) {
    recommendations.push({
      area: "Training Management",
      icon: <Users className="w-5 h-5" />,
      priority: answers.q2 === 0 ? "high" : "medium",
      issue: "Training expiration tracking lacks systematic approach",
      action: "Set up a training tracker with automated 60-day, 30-day, and 14-day alerts",
      timeline: "Implement within 2 weeks"
    });
  }

  // Q3: Site visit readiness
  if (answers.q3 !== undefined && answers.q3 < 2) {
    recommendations.push({
      area: "Audit Readiness",
      icon: <Shield className="w-5 h-5" />,
      priority: answers.q3 === 0 ? "high" : "medium",
      issue: "Agency is not prepared for unannounced site visits",
      action: "Create a 'Survey Ready' binder and conduct monthly mock audits",
      timeline: "Complete within 30 days"
    });
  }

  // Q4: MUI reporting
  if (answers.q4 !== undefined && answers.q4 < 2) {
    recommendations.push({
      area: "MUI Reporting",
      icon: <AlertTriangle className="w-5 h-5" />,
      priority: "high",
      issue: "MUI reporting processes need strengthening to meet DODD requirements",
      action: "Train all staff on immediate reporting protocols and document a clear escalation chain",
      timeline: "Complete training within 1 week"
    });
  }

  // Q5: ISP currency
  if (answers.q5 !== undefined && answers.q5 < 2) {
    recommendations.push({
      area: "ISP Management",
      icon: <Target className="w-5 h-5" />,
      priority: answers.q5 === 0 ? "high" : "medium",
      issue: "ISP documents are not consistently current",
      action: "Establish a quarterly ISP review calendar and assign accountability for each individual",
      timeline: "Schedule reviews within 2 weeks"
    });
  }

  // Q6: Staff ratios
  if (answers.q6 !== undefined && answers.q6 < 2) {
    recommendations.push({
      area: "Staffing Compliance",
      icon: <Users className="w-5 h-5" />,
      priority: answers.q6 === 0 ? "high" : "medium",
      issue: "Staff-to-individual ratio verification is inconsistent",
      action: "Implement daily shift verification sign-offs and real-time tracking",
      timeline: "Start within 1 week"
    });
  }

  // Q7: MAR handling
  if (answers.q7 !== undefined && answers.q7 < 2) {
    recommendations.push({
      area: "Medication Administration",
      icon: <Clock className="w-5 h-5" />,
      priority: "high",
      issue: "Medication administration records are not completed timely",
      action: "Require same-day MAR completion and implement supervisor review checkpoints",
      timeline: "Implement immediately"
    });
  }

  // Q8: Rights restrictions
  if (answers.q8 !== undefined && answers.q8 < 2) {
    recommendations.push({
      area: "Rights & Dignity",
      icon: <Shield className="w-5 h-5" />,
      priority: answers.q8 === 0 ? "high" : "medium",
      issue: "Rights restriction tracking lacks formal oversight",
      action: "Establish a Human Rights Committee and document all restrictions with justification",
      timeline: "Form committee within 30 days"
    });
  }

  // Q9: Billing reconciliation
  if (answers.q9 !== undefined && answers.q9 < 2) {
    recommendations.push({
      area: "Billing Compliance",
      icon: <FileText className="w-5 h-5" />,
      priority: answers.q9 === 0 ? "high" : "medium",
      issue: "Billing documentation is not regularly verified against services",
      action: "Implement weekly billing-to-service reconciliation audits",
      timeline: "Start next billing cycle"
    });
  }

  // Q10: QA reviews
  if (answers.q10 !== undefined && answers.q10 < 2) {
    recommendations.push({
      area: "Quality Assurance",
      icon: <TrendingUp className="w-5 h-5" />,
      priority: answers.q10 === 0 ? "high" : "medium",
      issue: "Internal quality assurance is not systematically conducted",
      action: "Create a QI Plan with scheduled monthly audits and documented findings",
      timeline: "Develop plan within 2 weeks"
    });
  }

  // Sort by priority
  const priorityOrder = { high: 0, medium: 1, low: 2 };
  return recommendations.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);
};

const getNextSteps = (score: number): string[] => {
  if (score >= 90) {
    return [
      "Continue maintaining your excellent compliance standards",
      "Consider mentoring other agencies in your best practices",
      "Document your processes for succession planning",
      "Schedule annual policy review to stay current with DODD changes"
    ];
  } else if (score >= 75) {
    return [
      "Address the 1-2 areas identified for improvement within 30 days",
      "Implement automated tracking for any manual processes",
      "Schedule quarterly self-audits to maintain momentum",
      "Consider staff training refreshers in weaker areas"
    ];
  } else if (score >= 60) {
    return [
      "Prioritize high-priority recommendations immediately",
      "Create a 90-day improvement action plan",
      "Assign accountability partners for each improvement area",
      "Consider consulting support for systematic improvements",
      "Schedule monthly progress reviews"
    ];
  } else {
    return [
      "Immediate action required on all high-priority areas",
      "Consider engaging a compliance consultant for support",
      "Conduct emergency staff training on core compliance areas",
      "Implement daily management oversight until stabilized",
      "Create weekly progress checkpoints with leadership",
      "Review DODD certification requirements to ensure continued operation"
    ];
  }
};

const getPriorityColor = (priority: "high" | "medium" | "low") => {
  switch (priority) {
    case "high": return { bg: "bg-red-500/10", border: "border-red-500/30", text: "text-red-600", badge: "bg-red-500" };
    case "medium": return { bg: "bg-yellow-500/10", border: "border-yellow-500/30", text: "text-yellow-600", badge: "bg-yellow-500" };
    case "low": return { bg: "bg-blue-500/10", border: "border-blue-500/30", text: "text-blue-600", badge: "bg-blue-500" };
  }
};

const getScoreGradient = (score: number) => {
  if (score >= 90) return "from-emerald-500 to-green-400";
  if (score >= 75) return "from-green-500 to-lime-400";
  if (score >= 60) return "from-yellow-500 to-amber-400";
  return "from-red-500 to-orange-400";
};

export function AssessmentResultsReport({ 
  questions, 
  answers, 
  score, 
  grade,
  onSave,
  isSaving = false,
  showSaveButton = false
}: AssessmentResultsReportProps) {
  const recommendations = getRecommendations(questions, answers);
  const nextSteps = getNextSteps(score);
  
  const highPriority = recommendations.filter(r => r.priority === "high").length;
  const mediumPriority = recommendations.filter(r => r.priority === "medium").length;

  const ASSESSMENT_POINTS = 250;

  const triggerCelebration = () => {
    // Fire confetti from multiple angles
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
      colors: ["#22C55E", "#F59E0B", "#3B82F6", "#8B5CF6"],
    });
    setTimeout(() => {
      confetti({
        particleCount: 50,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: ["#22C55E", "#F59E0B"],
      });
      confetti({
        particleCount: 50,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: ["#3B82F6", "#8B5CF6"],
      });
    }, 250);

    // Mark assessment as complete in localStorage
    localStorage.setItem("operationsAssessmentComplete", "true");
    localStorage.setItem("operationsAssessmentPoints", String(ASSESSMENT_POINTS));
    
    // Dispatch event for any listeners
    window.dispatchEvent(new CustomEvent("assessmentCompleted"));
  };

  const handleSaveAndExport = async () => {
    try {
      // First save to database if save function provided
      if (onSave) {
        const success = await onSave();
        if (!success) return; // Don't proceed to PDF if save failed
        
        // Trigger celebration after successful save
        triggerCelebration();
        
        // Show success toast with points
        toast.success("🎉 Assessment Complete!", {
          description: `+${ASSESSMENT_POINTS} points earned! Your results have been saved.`,
          duration: 5000,
        });
      }
      
      // Then generate and open PDF
      const html = await generatePrintableHTML();
      openPrintableContent(html, {
        title: "Operations Readiness Assessment Report",
        onError: (error) => {
          toast.error("PDF export failed", { description: error });
        }
      });
    } catch (error) {
      toast.error("Failed to save and export");
    }
  };

  const generatePrintableHTML = async () => {
    const base64Logo = await getBase64Logo();
    const date = new Date().toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });

    const recommendationRows = recommendations.map(rec => {
      const priorityColor = rec.priority === "high" ? "#ef4444" : rec.priority === "medium" ? "#eab308" : "#3b82f6";
      return `
        <tr>
          <td style="padding: 12px; border-bottom: 1px solid #e5e7eb;">
            <strong>${rec.area}</strong>
          </td>
          <td style="padding: 12px; border-bottom: 1px solid #e5e7eb;">
            <span style="background: ${priorityColor}20; color: ${priorityColor}; padding: 2px 8px; border-radius: 4px; font-size: 11px; font-weight: 600; text-transform: uppercase;">
              ${rec.priority}
            </span>
          </td>
          <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; font-size: 13px;">
            ${rec.issue}
          </td>
          <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; font-size: 13px;">
            ${rec.action}
          </td>
          <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; font-size: 12px; color: #666;">
            ${rec.timeline}
          </td>
        </tr>
      `;
    }).join('');

    const nextStepsList = nextSteps.map((step, i) => `
      <li style="margin: 8px 0; display: flex; align-items: flex-start; gap: 8px;">
        <span style="background: ${PDF_BRANDING.primaryColor}; color: white; width: 20px; height: 20px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 600; flex-shrink: 0;">${i + 1}</span>
        <span>${step}</span>
      </li>
    `).join('');

    const scoreColor = score >= 90 ? "#22c55e" : score >= 75 ? "#84cc16" : score >= 60 ? "#eab308" : "#ef4444";

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Operations Readiness Assessment Report</title>
        <style>
          * { box-sizing: border-box; margin: 0; padding: 0; }
          body { 
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
            max-width: 900px; 
            margin: 0 auto; 
            padding: 40px;
            color: #333;
            line-height: 1.6;
          }
          ${getPDFHeaderStyles()}
          .logo { width: 50px; height: auto; }
          .score-section {
            text-align: center;
            padding: 30px;
            background: linear-gradient(135deg, ${scoreColor}15, ${scoreColor}05);
            border-radius: 12px;
            margin: 25px 0;
            border: 2px solid ${scoreColor}30;
          }
          .score-circle {
            width: 120px;
            height: 120px;
            border-radius: 50%;
            background: linear-gradient(135deg, ${scoreColor}, ${scoreColor}cc);
            color: white;
            display: inline-flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            font-size: 36px;
            font-weight: bold;
            margin-bottom: 15px;
            box-shadow: 0 10px 30px ${scoreColor}40;
          }
          .score-label { font-size: 12px; font-weight: normal; }
          .grade-badge {
            display: inline-block;
            background: ${scoreColor};
            color: white;
            padding: 8px 24px;
            border-radius: 20px;
            font-size: 16px;
            font-weight: 600;
          }
          .summary-cards {
            display: flex;
            gap: 15px;
            margin: 25px 0;
          }
          .summary-card {
            flex: 1;
            padding: 20px;
            border-radius: 10px;
            text-align: center;
          }
          .summary-card.high { background: #fef2f2; border: 1px solid #fecaca; }
          .summary-card.medium { background: #fefce8; border: 1px solid #fef08a; }
          .summary-card.good { background: #f0fdf4; border: 1px solid #bbf7d0; }
          .summary-card .count { font-size: 28px; font-weight: bold; }
          .summary-card .label { font-size: 12px; color: #666; text-transform: uppercase; }
          .section-title {
            color: ${PDF_BRANDING.primaryColor};
            font-size: 18px;
            font-weight: 700;
            margin: 30px 0 15px;
            padding-bottom: 8px;
            border-bottom: 2px solid ${PDF_BRANDING.primaryColor}30;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            margin: 15px 0;
            font-size: 13px;
          }
          th {
            background: ${PDF_BRANDING.primaryColor};
            color: white;
            padding: 12px;
            text-align: left;
            font-weight: 600;
          }
          .next-steps {
            background: linear-gradient(135deg, ${PDF_BRANDING.primaryColor}08, ${PDF_BRANDING.accentColor}05);
            border-radius: 10px;
            padding: 20px;
            border-left: 4px solid ${PDF_BRANDING.accentColor};
          }
          .next-steps ul { list-style: none; padding: 0; }
          .cta {
            background: ${PDF_BRANDING.primaryColor};
            color: white;
            padding: 25px;
            border-radius: 10px;
            text-align: center;
            margin-top: 30px;
          }
          @media print {
            body { padding: 20px; }
            .score-section, table, .next-steps { break-inside: avoid; }
          }
        </style>
      </head>
      <body>
        <div class="pdf-header">
          <div class="header-left">
            ${base64Logo ? `<img src="${base64Logo}" class="logo" alt="FDC Logo" />` : ''}
            <div class="company-info">
              <h1>${PDF_BRANDING.companyName}</h1>
              <p class="app-name">${PDF_BRANDING.appName}</p>
            </div>
          </div>
          <div class="header-right">
            <h2>Operations Readiness Assessment</h2>
            <p>Generated: ${date}</p>
          </div>
        </div>

        <div class="score-section">
          <div class="score-circle">
            ${score}%
            <span class="score-label">Score</span>
          </div>
          <div style="margin-top: 10px;">
            <span class="grade-badge">${grade.grade} - ${grade.label}</span>
          </div>
        </div>

        <div class="summary-cards">
          <div class="summary-card high">
            <div class="count" style="color: #ef4444;">${highPriority}</div>
            <div class="label">High Priority</div>
          </div>
          <div class="summary-card medium">
            <div class="count" style="color: #eab308;">${mediumPriority}</div>
            <div class="label">Medium Priority</div>
          </div>
          <div class="summary-card good">
            <div class="count" style="color: #22c55e;">${10 - recommendations.length}</div>
            <div class="label">Areas Strong</div>
          </div>
        </div>

        ${recommendations.length > 0 ? `
          <h3 class="section-title">📋 Improvement Recommendations</h3>
          <table>
            <thead>
              <tr>
                <th>Area</th>
                <th>Priority</th>
                <th>Issue</th>
                <th>Recommended Action</th>
                <th>Timeline</th>
              </tr>
            </thead>
            <tbody>
              ${recommendationRows}
            </tbody>
          </table>
        ` : `
          <div style="background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 10px; padding: 20px; text-align: center; margin: 20px 0;">
            <span style="font-size: 24px;">🎉</span>
            <h3 style="color: #22c55e; margin: 10px 0;">Excellent Performance!</h3>
            <p>All assessment areas meet or exceed standards. Continue your outstanding work!</p>
          </div>
        `}

        <h3 class="section-title">🎯 Next Steps</h3>
        <div class="next-steps">
          <ul>
            ${nextStepsList}
          </ul>
        </div>

        <div class="cta">
          <h3 style="margin: 0 0 8px 0;">Need Help Improving Your Score?</h3>
          <p style="margin: 0; opacity: 0.9;">Get personalized compliance support with a 1-on-1 consultation. Our advisors help agencies achieve certification faster.</p>
          <p style="margin-top: 15px;"><a href="${PDF_BRANDING.website}/consultation-intake" style="background: white; color: ${PDF_BRANDING.primaryColor}; padding: 10px 20px; border-radius: 6px; text-decoration: none; font-weight: 600;">Schedule Free Consultation</a></p>
        </div>

        ${getPDFFooter()}
        <p style="text-align: center; color: #999; font-size: 9px; margin-top: 10px;">${PDF_BRANDING.trademarkNotice}</p>
      </body>
      </html>
    `;
  };

  const handlePrint = async () => {
    try {
      const html = await generatePrintableHTML();
      openPrintableContent(html, {
        title: "Operations Readiness Assessment Report",
        onError: (error) => {
          toast.error("Print failed", { description: error });
        }
      });
    } catch (error) {
      toast.error("Failed to generate report");
    }
  };

  const handleSavePDF = async () => {
    try {
      const html = await generatePrintableHTML();
      openPrintableContent(html, {
        title: "Operations Readiness Assessment Report",
        onError: (error) => {
          toast.error("Save failed", { description: error });
        }
      });
      toast.success("Use your browser's Print dialog to save as PDF");
    } catch (error) {
      toast.error("Failed to generate PDF");
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6 mt-6"
    >
      {/* Score Display with Actions */}
      <div className={`relative overflow-hidden rounded-xl bg-gradient-to-br ${getScoreGradient(score)} p-6 text-white`}>
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/10 rounded-full translate-y-1/2 -translate-x-1/2" />
        
        <div className="relative flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <div className="text-center">
              <div className="text-5xl font-bold">{score}%</div>
              <div className="text-sm opacity-80">Overall Score</div>
            </div>
            <div className="hidden md:block w-px h-16 bg-white/30" />
            <div>
              <Badge className="bg-white/20 hover:bg-white/30 text-white text-lg px-4 py-1">
                {grade.grade} - {grade.label}
              </Badge>
              <p className="text-sm opacity-80 mt-2">
                {recommendations.length === 0 
                  ? "All areas meet standards!" 
                  : `${recommendations.length} areas need attention`}
              </p>
            </div>
          </div>
          
          <div className="flex gap-2">
            <Button 
              variant="secondary" 
              size="sm" 
              onClick={handlePrint}
              className="bg-white/20 hover:bg-white/30 text-white border-white/30"
            >
              <Printer className="w-4 h-4 mr-2" />
              Print
            </Button>
            {showSaveButton ? (
              <Button 
                variant="secondary" 
                size="sm" 
                onClick={handleSaveAndExport}
                disabled={isSaving}
                className="bg-white/20 hover:bg-white/30 text-white border-white/30"
              >
                {isSaving ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4 mr-2" />
                    Save & Export PDF
                  </>
                )}
              </Button>
            ) : (
              <Button 
                variant="secondary" 
                size="sm" 
                onClick={handleSavePDF}
                className="bg-white/20 hover:bg-white/30 text-white border-white/30"
              >
                <Download className="w-4 h-4 mr-2" />
                Save PDF
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Priority Summary */}
      <div className="grid grid-cols-3 gap-3">
        <Card className="bg-red-500/10 border-red-500/30">
          <CardContent className="p-4 text-center">
            <XCircle className="w-6 h-6 mx-auto mb-2 text-red-500" />
            <div className="text-2xl font-bold text-red-600">{highPriority}</div>
            <div className="text-xs text-muted-foreground uppercase tracking-wide">High Priority</div>
          </CardContent>
        </Card>
        <Card className="bg-yellow-500/10 border-yellow-500/30">
          <CardContent className="p-4 text-center">
            <AlertTriangle className="w-6 h-6 mx-auto mb-2 text-yellow-500" />
            <div className="text-2xl font-bold text-yellow-600">{mediumPriority}</div>
            <div className="text-xs text-muted-foreground uppercase tracking-wide">Medium Priority</div>
          </CardContent>
        </Card>
        <Card className="bg-emerald-500/10 border-emerald-500/30">
          <CardContent className="p-4 text-center">
            <CheckCircle2 className="w-6 h-6 mx-auto mb-2 text-emerald-500" />
            <div className="text-2xl font-bold text-emerald-600">{10 - recommendations.length}</div>
            <div className="text-xs text-muted-foreground uppercase tracking-wide">Areas Strong</div>
          </CardContent>
        </Card>
      </div>

      {/* Recommendations */}
      {recommendations.length > 0 && (
        <div className="space-y-3">
          <h4 className="font-semibold flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-amber-500" />
            Improvement Recommendations
          </h4>
          {recommendations.map((rec, idx) => {
            const colors = getPriorityColor(rec.priority);
            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.1 }}
                className={`p-4 rounded-lg border ${colors.bg} ${colors.border}`}
              >
                <div className="flex items-start gap-3">
                  <div className={`p-2 rounded-lg ${colors.bg} ${colors.text}`}>
                    {rec.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-medium">{rec.area}</span>
                      <Badge className={`${colors.badge} text-white text-xs`}>
                        {rec.priority.toUpperCase()}
                      </Badge>
                      <span className="text-xs text-muted-foreground">• {rec.timeline}</span>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">{rec.issue}</p>
                    <div className="flex items-center gap-2 mt-2 text-sm">
                      <ArrowRight className="w-4 h-4 text-primary" />
                      <span className="font-medium text-primary">{rec.action}</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Next Steps */}
      <Card className="border-primary/30 bg-gradient-to-br from-primary/5 to-accent/5">
        <CardContent className="p-5">
          <h4 className="font-semibold flex items-center gap-2 mb-4">
            <Target className="w-5 h-5 text-primary" />
            Your Next Steps
          </h4>
          <div className="space-y-3">
            {nextSteps.map((step, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 + idx * 0.1 }}
                className="flex items-start gap-3"
              >
                <div className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold shrink-0">
                  {idx + 1}
                </div>
                <span className="text-sm">{step}</span>
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* CTA */}
      <Card className="bg-gradient-to-r from-primary to-primary/80 text-primary-foreground">
        <CardContent className="p-5 text-center">
          <h4 className="font-semibold mb-2">Need Help Improving Your Score?</h4>
          <p className="text-sm opacity-90 mb-3">
            Get personalized compliance support with a 1-on-1 consultation. Our advisors help agencies achieve certification faster.
          </p>
          <Link to="/consultation-intake">
            <Button variant="secondary" size="sm" className="gap-2">
              <Calendar className="w-4 h-4" />
              Schedule Free Consultation
            </Button>
          </Link>
        </CardContent>
      </Card>
    </motion.div>
  );
}
