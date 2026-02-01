import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Save, Printer, Download, Volume2, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { speakText } from "@/lib/speechUtils";
import { motion } from "framer-motion";
import { IncidentData } from "./IncidentStepContent";
import { MUICategory } from "./IncidentCategorySelector";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

interface IncidentReportActionsProps {
  incidentData: IncidentData;
  selectedMUI: MUICategory | null;
  activeStep: number;
  totalSteps: number;
}

export function IncidentReportActions({
  incidentData,
  selectedMUI,
  activeStep,
  totalSteps,
}: IncidentReportActionsProps) {
  const stepTitles = [
    "Ensure Safety",
    "Notify Authorities", 
    "Preserve Evidence",
    "Report to County Board",
    "Internal Documentation",
    "Follow-Up Actions"
  ];

  const handleSpeakGuidance = () => {
    const title = stepTitles[activeStep - 1];
    speakText(`Step ${activeStep}: ${title}`);
  };

  const handleSaveDraft = () => {
    localStorage.setItem("incident_draft", JSON.stringify({
      incidentData,
      category: selectedMUI?.id,
      savedAt: new Date().toISOString()
    }));
    toast.success("Draft saved locally");
  };

  const handlePrintReport = () => {
    const locationsHtml = incidentData.locations.filter(l => l).length > 0
      ? incidentData.locations.filter(l => l).map((loc) => `<li>${loc}</li>`).join('')
      : '<li>Not specified</li>';
    const individualsHtml = incidentData.individuals.filter(i => i).length > 0
      ? incidentData.individuals.filter(i => i).map((ind) => `<li>${ind}</li>`).join('')
      : '<li>Not specified</li>';
    const staffHtml = incidentData.staffInvolved.filter(s => s).length > 0
      ? incidentData.staffInvolved.filter(s => s).map((staff) => `<li>${staff}</li>`).join('')
      : '<li>Not specified</li>';

    const printContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>MUI Incident Report</title>
        <style>
          * { box-sizing: border-box; }
          body { 
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; 
            padding: 40px; 
            max-width: 800px; 
            margin: 0 auto; 
            line-height: 1.5;
            color: #1a1a1a;
          }
          h1 { 
            font-size: 24px;
            border-bottom: 3px solid #0066cc; 
            padding-bottom: 12px; 
            margin-bottom: 20px;
          }
          .header-box { 
            background: #f0f7ff; 
            padding: 16px; 
            border-radius: 8px; 
            margin-bottom: 24px;
            border-left: 4px solid #0066cc;
          }
          .alert-box { 
            background: #fef2f2; 
            padding: 16px; 
            border-radius: 8px; 
            border-left: 4px solid #dc2626;
            margin-bottom: 24px;
          }
          .warning-box { 
            background: #fffbeb; 
            padding: 16px; 
            border-radius: 8px; 
            border-left: 4px solid #f59e0b;
            margin-bottom: 24px;
          }
          .field { margin-bottom: 20px; }
          .field-label { 
            font-weight: 600; 
            font-size: 12px;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            color: #666; 
            margin-bottom: 6px;
          }
          .field-value { 
            padding: 12px; 
            background: #fafafa; 
            border: 1px solid #e5e5e5; 
            border-radius: 6px; 
            min-height: 24px;
          }
          .field-value ul { margin: 0; padding-left: 20px; }
          .field-value li { margin-bottom: 4px; }
          .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
          .footer { 
            margin-top: 40px; 
            padding-top: 20px; 
            border-top: 1px solid #e5e5e5; 
            font-size: 11px; 
            color: #888; 
          }
          @media print { 
            body { padding: 20px; } 
            .no-print { display: none; }
          }
        </style>
      </head>
      <body>
        <h1>MUI Incident Report to County Board</h1>
        <div class="header-box">
          <strong>OAC 5123-17-02 Compliant Report</strong><br/>
          <span style="font-size: 14px; color: #666;">Generated: ${new Date().toLocaleString()}</span>
        </div>
        
        ${selectedMUI ? `
          <div class="${selectedMUI.severity === 'critical' ? 'alert-box' : 'warning-box'}">
            <strong>Incident Type:</strong> ${selectedMUI.label}<br/>
            <strong>Required Reporting:</strong> ${selectedMUI.reportTime}
          </div>
        ` : ''}
        
        <div class="grid">
          <div class="field">
            <div class="field-label">Incident Date</div>
            <div class="field-value">${incidentData.date || 'Not specified'}</div>
          </div>
          <div class="field">
            <div class="field-label">Incident Time</div>
            <div class="field-value">${incidentData.time || 'Not specified'}</div>
          </div>
        </div>
        
        <div class="field">
          <div class="field-label">Location(s)</div>
          <div class="field-value"><ul>${locationsHtml}</ul></div>
        </div>
        
        <div class="field">
          <div class="field-label">Individual(s) Involved</div>
          <div class="field-value"><ul>${individualsHtml}</ul></div>
        </div>
        
        <div class="field">
          <div class="field-label">Description of Incident</div>
          <div class="field-value">${incidentData.description || 'Not specified'}</div>
        </div>
        
        <div class="field">
          <div class="field-label">Witnesses</div>
          <div class="field-value">${incidentData.witnesses || 'Not specified'}</div>
        </div>
        
        <div class="field">
          <div class="field-label">Staff Involved</div>
          <div class="field-value"><ul>${staffHtml}</ul></div>
        </div>
        
        <div class="field">
          <div class="field-label">Immediate Actions Taken</div>
          <div class="field-value">${incidentData.immediateActions || 'Not specified'}</div>
        </div>
        
        <div class="footer">
          <p>This report was generated using the DODD Compliance Compass MUI Incident Reporting Workflow.</p>
          <p>Retain this document and submit to the County Board as required by OAC 5123-17-02.</p>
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
    toast.success("Print dialog opened");
  };

  return (
    <Card>
      <CardContent className="pt-4">
        <div className="flex flex-wrap gap-2">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="outline" size="sm" onClick={handleSpeakGuidance} className="flex-1 sm:flex-none">
                <Volume2 className="h-4 w-4 sm:mr-1.5" />
                <span className="hidden sm:inline">Audio</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Listen to step guidance</p>
            </TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button 
                id="save-draft"
                variant="outline" 
                size="sm" 
                onClick={handleSaveDraft} 
                className="flex-1 sm:flex-none transition-all duration-300"
              >
                <Save className="h-4 w-4 sm:mr-1.5" />
                <span className="hidden sm:inline">Save Draft</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Save draft locally</p>
            </TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="outline" size="sm" onClick={handlePrintReport} className="flex-1 sm:flex-none">
                <Printer className="h-4 w-4 sm:mr-1.5" />
                <span className="hidden sm:inline">Print</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Print incident report</p>
            </TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="outline" size="sm" className="flex-1 sm:flex-none">
                <Download className="h-4 w-4 sm:mr-1.5" />
                <span className="hidden sm:inline">Export</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Export as PDF</p>
            </TooltipContent>
          </Tooltip>
        </div>
      </CardContent>
    </Card>
  );
}

interface CompletionCardProps {
  onPrint: () => void;
  onExport: () => void;
  onStartNew: () => void;
}

export function IncidentCompletionCard({ onPrint, onExport, onStartNew }: CompletionCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
    >
      <Card className="border-2 border-emerald-500 bg-emerald-500/5">
        <CardContent className="pt-6 text-center">
          <div className="w-16 h-16 rounded-full bg-emerald-500/20 flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="h-8 w-8 text-emerald-500" />
          </div>
          <h3 className="text-xl font-bold">Workflow Complete!</h3>
          <p className="text-muted-foreground mt-2 max-w-md mx-auto">
            All MUI reporting steps have been completed. Remember to follow up on any pending investigations.
          </p>
          <div className="flex flex-wrap justify-center gap-3 mt-6">
            <Button variant="outline" onClick={onPrint}>
              <Printer className="h-4 w-4 mr-2" />
              Print Report
            </Button>
            <Button onClick={onExport}>
              <Download className="h-4 w-4 mr-2" />
              Export PDF
            </Button>
            <Button variant="ghost" onClick={onStartNew}>
              Start New Report
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
