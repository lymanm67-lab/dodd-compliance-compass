import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { gamePlanPhases } from "@/data/gamePlanContent";
import { PDF_BRANDING } from "@/lib/pdfBranding";
import { openPrintableContent } from "@/lib/pdfExportUtils";
import { format, parseISO } from "date-fns";
import fdcLogo from "@/assets/fdc-logo.png";
import type { GamePlanTaskDetail } from "@/hooks/useGamePlanTaskDetails";

interface GamePlanPDFExportProps {
  completedTasks: string[];
  taskDetails: GamePlanTaskDetail[];
  siteVisitDate?: Date;
}

export function GamePlanPDFExport({ completedTasks, taskDetails, siteVisitDate }: GamePlanPDFExportProps) {
  const getTaskDetail = (taskId: string): GamePlanTaskDetail | undefined => {
    return taskDetails.find(d => d.taskId === taskId);
  };

  const formatDuration = (ms: number): string => {
    const hours = Math.floor(ms / (1000 * 60 * 60));
    const minutes = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60));
    const days = Math.floor(hours / 24);
    
    if (days > 0) return `${days}d ${hours % 24}h`;
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
  };

  const generatePDF = () => {
    const date = new Date().toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });

    // Calculate stats
    const totalTasks = gamePlanPhases.reduce((sum, phase) => 
      sum + phase.modules.reduce((mSum, mod) => mSum + mod.tasks.length, 0), 0);
    const completionPercent = Math.round((completedTasks.length / totalTasks) * 100);

    // Calculate total prep time
    const tasksWithTiming = taskDetails.filter(d => d.completedAt && d.startedAt);
    const totalPrepTimeMs = tasksWithTiming.reduce((sum, d) => {
      return sum + (new Date(d.completedAt!).getTime() - new Date(d.startedAt!).getTime());
    }, 0);

    // Team contributions
    const byAssignee: Record<string, number> = {};
    taskDetails.filter(d => d.completedAt).forEach(d => {
      const name = d.assignedTo || "Unassigned";
      byAssignee[name] = (byAssignee[name] || 0) + 1;
    });

    const teamSection = Object.entries(byAssignee).length > 0 ? `
      <div class="team-section">
        <h3>Team Contributions</h3>
        <div class="team-grid">
          ${Object.entries(byAssignee)
            .sort((a, b) => b[1] - a[1])
            .map(([name, count]) => `
              <div class="team-member">
                <span class="member-name">${name}</span>
                <span class="member-count">${count} tasks</span>
              </div>
            `).join("")}
        </div>
      </div>
    ` : "";

    const phaseSections = gamePlanPhases.map(phase => {
      const phaseTasks = phase.modules.flatMap(m => m.tasks);
      const phaseCompleted = phaseTasks.filter(t => completedTasks.includes(t.id)).length;
      const phasePercent = Math.round((phaseCompleted / phaseTasks.length) * 100);

      return `
        <div class="phase-section">
          <div class="phase-header">
            <div>
              <h3>Phase ${phase.phase}: ${phase.title}</h3>
              <span class="phase-subtitle">${phase.subtitle} • ${phase.daysRange}</span>
            </div>
            <div class="phase-progress">
              <span class="progress-text">${phaseCompleted}/${phaseTasks.length}</span>
              <div class="progress-bar">
                <div class="progress-fill" style="width: ${phasePercent}%;"></div>
              </div>
            </div>
          </div>
          
          ${phase.modules.map(module => `
            <div class="module-section">
              <h4>${module.title}</h4>
              <table class="tasks-table">
                <thead>
                  <tr>
                    <th style="width: 5%;">✓</th>
                    <th style="width: 30%;">Task</th>
                    <th style="width: 15%;">OAC Ref</th>
                    <th style="width: 15%;">Assigned To</th>
                    <th style="width: 15%;">Started</th>
                    <th style="width: 15%;">Completed</th>
                    <th style="width: 5%;">Time</th>
                  </tr>
                </thead>
                <tbody>
                  ${module.tasks.map(task => {
                    const isComplete = completedTasks.includes(task.id);
                    const detail = getTaskDetail(task.id);
                    const startDate = detail?.startedAt ? format(parseISO(detail.startedAt), "M/d/yy") : "—";
                    const completeDate = detail?.completedAt ? format(parseISO(detail.completedAt), "M/d/yy") : "—";
                    const duration = detail?.startedAt && detail?.completedAt
                      ? formatDuration(new Date(detail.completedAt).getTime() - new Date(detail.startedAt).getTime())
                      : "—";
                    
                    return `
                      <tr class="${isComplete ? 'completed-row' : ''}">
                        <td class="checkbox-cell">${isComplete ? '✓' : '○'}</td>
                        <td>
                          <div class="task-title">${task.title}</div>
                          ${task.isRequired ? '<span class="required-badge">Required</span>' : ''}
                        </td>
                        <td class="oac-cell">${task.oacReference || '—'}</td>
                        <td>${detail?.assignedTo || '—'}</td>
                        <td>${startDate}</td>
                        <td>${completeDate}</td>
                        <td>${duration}</td>
                      </tr>
                    `;
                  }).join("")}
                </tbody>
              </table>
            </div>
          `).join("")}
        </div>
      `;
    }).join("");

    // Recommendations
    const recommendations: string[] = [];
    if (completionPercent < 50) {
      recommendations.push("Focus on completing Phase 1 (Documentation) tasks first.");
    } else if (completionPercent < 80) {
      recommendations.push("Prioritize tasks marked as 'Required' before your visit.");
    } else {
      recommendations.push("Excellent preparation! Practice Q&A responses with your team.");
    }

    const unassignedCount = taskDetails.filter(d => !d.assignedTo && !d.completedAt).length;
    if (unassignedCount > 5) {
      recommendations.push(`Assign the ${unassignedCount} unassigned tasks to team members.`);
    }

    const content = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>30-Day Game Plan Progress Report</title>
        <style>
          * { box-sizing: border-box; margin: 0; padding: 0; }
          body { 
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
            max-width: 1000px; 
            margin: 0 auto; 
            padding: 30px;
            color: #333;
            line-height: 1.4;
            font-size: 11px;
          }
          .pdf-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding-bottom: 15px;
            border-bottom: 3px solid ${PDF_BRANDING.primaryColor};
            margin-bottom: 20px;
          }
          .header-left {
            display: flex;
            align-items: center;
            gap: 12px;
          }
          .logo { width: 40px; height: auto; }
          .company-info h1 { font-size: 11pt; color: ${PDF_BRANDING.primaryColor}; font-weight: 700; margin: 0; }
          .company-info p { font-size: 8pt; color: ${PDF_BRANDING.accentColor}; font-weight: 600; margin: 0; }
          .header-right h2 { font-size: 11pt; color: ${PDF_BRANDING.primaryColor}; margin: 0 0 4px 0; text-align: right; }
          .header-right p { font-size: 8pt; color: #666; margin: 0; text-align: right; }
          
          .summary-grid {
            display: grid;
            grid-template-columns: repeat(4, 1fr);
            gap: 12px;
            margin: 20px 0;
          }
          .summary-card {
            background: #f8f9fa;
            padding: 12px;
            border-radius: 6px;
            text-align: center;
          }
          .summary-value { font-size: 24px; font-weight: bold; color: ${PDF_BRANDING.primaryColor}; }
          .summary-label { font-size: 10px; color: #666; text-transform: uppercase; }
          
          .team-section {
            margin: 20px 0;
            padding: 15px;
            background: #f0f4f8;
            border-radius: 8px;
          }
          .team-section h3 { font-size: 12px; margin-bottom: 10px; }
          .team-grid { display: flex; flex-wrap: wrap; gap: 10px; }
          .team-member {
            background: white;
            padding: 8px 12px;
            border-radius: 4px;
            display: flex;
            gap: 8px;
          }
          .member-name { font-weight: 600; }
          .member-count { color: #666; }
          
          .recommendations {
            background: #fef3c7;
            border-left: 4px solid #d97706;
            padding: 12px 16px;
            margin: 20px 0;
          }
          .recommendations h3 { font-size: 12px; margin-bottom: 8px; color: #92400e; }
          .recommendations ul { margin: 0; padding-left: 16px; }
          .recommendations li { margin: 4px 0; }
          
          .phase-section { margin: 24px 0; page-break-inside: avoid; }
          .phase-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            background: ${PDF_BRANDING.primaryColor};
            color: white;
            padding: 10px 16px;
            border-radius: 6px 6px 0 0;
          }
          .phase-header h3 { margin: 0; font-size: 13px; }
          .phase-subtitle { font-size: 10px; color: ${PDF_BRANDING.accentColor}; }
          .phase-progress { text-align: right; }
          .progress-text { font-size: 11px; display: block; margin-bottom: 4px; }
          .progress-bar { 
            width: 80px; 
            height: 6px; 
            background: rgba(255,255,255,0.3); 
            border-radius: 3px; 
            overflow: hidden; 
          }
          .progress-fill { height: 100%; background: ${PDF_BRANDING.accentColor}; }
          
          .module-section { 
            margin: 12px 0; 
            padding: 0 8px;
          }
          .module-section h4 { 
            font-size: 11px; 
            margin: 8px 0 4px 0; 
            color: ${PDF_BRANDING.primaryColor};
            border-bottom: 1px solid #e2e8f0;
            padding-bottom: 4px;
          }
          
          .tasks-table {
            width: 100%;
            border-collapse: collapse;
            font-size: 10px;
          }
          .tasks-table th {
            background: #f8fafc;
            padding: 6px 8px;
            text-align: left;
            font-weight: 600;
            border-bottom: 2px solid #e2e8f0;
          }
          .tasks-table td {
            padding: 6px 8px;
            border-bottom: 1px solid #e2e8f0;
            vertical-align: top;
          }
          .completed-row { background: #dcfce7; }
          .checkbox-cell { text-align: center; font-size: 12px; }
          .task-title { font-weight: 500; }
          .required-badge { 
            display: inline-block;
            background: #fee2e2;
            color: #dc2626;
            font-size: 8px;
            padding: 1px 4px;
            border-radius: 2px;
            margin-left: 4px;
          }
          .oac-cell { font-family: monospace; font-size: 9px; color: #666; }
          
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
            body { padding: 15px; }
            .phase-section { break-inside: avoid; }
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
          <div class="header-right">
            <h2>30-Day Game Plan Progress Report</h2>
            <p>Generated: ${date}</p>
            ${siteVisitDate ? `<p>Site Visit: ${format(siteVisitDate, "MMMM d, yyyy")}</p>` : ""}
          </div>
        </div>

        <div class="summary-grid">
          <div class="summary-card">
            <div class="summary-value" style="color: ${completionPercent >= 80 ? '#16a34a' : completionPercent >= 50 ? '#ca8a04' : '#dc2626'};">
              ${completionPercent}%
            </div>
            <div class="summary-label">Complete</div>
          </div>
          <div class="summary-card">
            <div class="summary-value">${completedTasks.length}/${totalTasks}</div>
            <div class="summary-label">Tasks Done</div>
          </div>
          <div class="summary-card">
            <div class="summary-value">${formatDuration(totalPrepTimeMs)}</div>
            <div class="summary-label">Total Prep Time</div>
          </div>
          <div class="summary-card">
            <div class="summary-value">${Object.keys(byAssignee).length}</div>
            <div class="summary-label">Team Members</div>
          </div>
        </div>

        ${teamSection}

        <div class="recommendations">
          <h3>Recommendations</h3>
          <ul>
            ${recommendations.map(r => `<li>${r}</li>`).join("")}
          </ul>
        </div>

        ${phaseSections}

        <div class="pdf-footer">
          <span class="footer-brand">${PDF_BRANDING.companyName} | ${PDF_BRANDING.appName}</span>
          <span>Track assignments and timing to optimize your preparation process.</span>
        </div>
      </body>
      </html>
    `;

    openPrintableContent(content, {
      title: "30-Day Game Plan Progress Report",
      onError: (error) => {
        toast({
          title: "Export Failed",
          description: error,
          variant: "destructive",
        });
      }
    });
  };

  return (
    <Button 
      variant="outline" 
      size="sm"
      onClick={generatePDF} 
      className="gap-2 bg-gradient-to-r from-emerald-500/10 to-emerald-600/10 border-emerald-500/30 hover:from-emerald-500/20 hover:to-emerald-600/20 text-emerald-600 dark:text-emerald-400"
    >
      <Download className="w-4 h-4" />
      Export Report
    </Button>
  );
}
