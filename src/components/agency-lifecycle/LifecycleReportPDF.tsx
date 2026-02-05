import { useState } from "react";
import { Button } from "@/components/ui/button";
import { 
  Download, 
  Printer, 
  FileText, 
  PieChart,
  BarChart3,
  Calendar
} from "lucide-react";
import { toast } from "sonner";
import { PDF_BRANDING, getPDFHeaderStyles, getPDFHeader, getPDFFooter } from "@/lib/pdfBranding";
import { openPrintableContent } from "@/lib/pdfExportUtils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface CycleData {
  id: string;
  title: string;
  completed: number;
  total: number;
  criticalCompleted: number;
  criticalTotal: number;
}

interface LifecycleReportPDFProps {
  agencyName?: string;
  reportType: "sustaining" | "starting";
  cycleData: CycleData[];
  totalPoints: number;
  currentMilestone?: string;
  streakDays?: number;
  assessmentScore?: number;
}

export function LifecycleReportPDF({
  agencyName = "Your Agency",
  reportType,
  cycleData,
  totalPoints,
  currentMilestone,
  streakDays = 0,
  assessmentScore
}: LifecycleReportPDFProps) {
  const [isGenerating, setIsGenerating] = useState(false);

  const generateReport = (format: "pdf" | "print") => {
    setIsGenerating(true);
    
    try {
      const content = generatePrintableContent();
      openPrintableContent(content, {
        title: `${reportType === "sustaining" ? "Operations" : "Startup"} Report - ${agencyName}`,
        onError: (error) => {
          toast.error("Export failed", { description: error });
        }
      });
      
      toast.success(format === "pdf" ? "Report ready for download" : "Print dialog opened");
    } catch (error) {
      toast.error("Failed to generate report");
    } finally {
      setIsGenerating(false);
    }
  };

  const generatePrintableContent = () => {
    const date = new Date().toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });

    const totalCompleted = cycleData.reduce((sum, c) => sum + c.completed, 0);
    const totalItems = cycleData.reduce((sum, c) => sum + c.total, 0);
    const overallProgress = Math.round((totalCompleted / totalItems) * 100);

    // Colors for charts
    const chartColors = {
      primary: '#3b82f6',
      success: '#22c55e',
      warning: '#eab308',
      danger: '#ef4444',
      muted: '#94a3b8'
    };

    // Generate SVG pie chart
    const generatePieChart = () => {
      let cumulativePercent = 0;
      const segments = cycleData.map((cycle, index) => {
        const percent = cycle.total / totalItems;
        const completedPercent = (cycle.completed / totalItems) * 100;
        const startX = Math.cos(2 * Math.PI * cumulativePercent);
        const startY = Math.sin(2 * Math.PI * cumulativePercent);
        cumulativePercent += percent;
        const endX = Math.cos(2 * Math.PI * cumulativePercent);
        const endY = Math.sin(2 * Math.PI * cumulativePercent);
        const largeArcFlag = percent > 0.5 ? 1 : 0;
        
        const colors = ['#3b82f6', '#22c55e', '#eab308', '#a855f7', '#ef4444'];
        
        return `<path d="M 0 0 L ${startX * 100} ${startY * 100} A 100 100 0 ${largeArcFlag} 1 ${endX * 100} ${endY * 100} Z" fill="${colors[index % colors.length]}" opacity="${cycle.completed / cycle.total || 0.3}"/>`;
      }).join('');

      return `<svg viewBox="-120 -120 240 240" width="200" height="200">${segments}<circle cx="0" cy="0" r="50" fill="white"/><text x="0" y="5" text-anchor="middle" font-size="24" font-weight="bold">${overallProgress}%</text></svg>`;
    };

    // Generate bar chart
    const generateBarChart = () => {
      const barWidth = 60;
      const maxHeight = 100;
      const bars = cycleData.map((cycle, index) => {
        const percent = (cycle.completed / cycle.total) * 100;
        const height = (percent / 100) * maxHeight;
        const x = index * (barWidth + 20);
        const colors = ['#3b82f6', '#22c55e', '#eab308', '#a855f7', '#ef4444'];
        
        return `
          <g transform="translate(${x}, 0)">
            <rect x="0" y="${maxHeight - height}" width="${barWidth}" height="${height}" fill="${colors[index % colors.length]}" rx="4"/>
            <text x="${barWidth/2}" y="${maxHeight + 15}" text-anchor="middle" font-size="10">${cycle.title.split(' ')[0]}</text>
            <text x="${barWidth/2}" y="${maxHeight - height - 5}" text-anchor="middle" font-size="11" font-weight="bold">${Math.round(percent)}%</text>
          </g>
        `;
      }).join('');

      return `<svg viewBox="-10 -20 ${cycleData.length * 80} 150" width="100%" height="180">${bars}</svg>`;
    };

    // Cycle details sections
    const cycleDetails = cycleData.map(cycle => {
      const progress = Math.round((cycle.completed / cycle.total) * 100);
      const statusColor = progress >= 80 ? chartColors.success : progress >= 50 ? chartColors.warning : chartColors.danger;
      
      return `
        <div class="cycle-card" style="border-left: 4px solid ${statusColor}; padding: 12px; margin: 8px 0; background: #f8fafc; border-radius: 0 8px 8px 0;">
          <div style="display: flex; justify-content: space-between; align-items: center;">
            <h4 style="margin: 0; font-size: 14px;">${cycle.title}</h4>
            <span style="background: ${statusColor}20; color: ${statusColor}; padding: 2px 8px; border-radius: 4px; font-size: 12px; font-weight: 600;">
              ${progress}%
            </span>
          </div>
          <div style="margin-top: 8px; display: flex; gap: 16px; font-size: 12px; color: #64748b;">
            <span>✓ ${cycle.completed}/${cycle.total} items</span>
            ${cycle.criticalTotal > 0 ? `<span style="color: ${cycle.criticalCompleted === cycle.criticalTotal ? chartColors.success : chartColors.danger};">⚠️ ${cycle.criticalCompleted}/${cycle.criticalTotal} critical</span>` : ''}
          </div>
        </div>
      `;
    }).join('');

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <title>${reportType === "sustaining" ? "Operations" : "Startup"} Report - ${agencyName}</title>
        <style>
          * { box-sizing: border-box; margin: 0; padding: 0; }
          body { 
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
            max-width: 800px; 
            margin: 0 auto; 
            padding: 40px;
            color: #1e293b;
            line-height: 1.6;
          }
          ${getPDFHeaderStyles()}
          .report-title {
            text-align: center;
            margin: 24px 0;
          }
          .report-title h2 {
            color: ${PDF_BRANDING.primaryColor};
            font-size: 24px;
            margin-bottom: 8px;
          }
          .report-title .date {
            color: #64748b;
            font-size: 14px;
          }
          .stats-grid {
            display: grid;
            grid-template-columns: repeat(4, 1fr);
            gap: 16px;
            margin: 24px 0;
          }
          .stat-card {
            text-align: center;
            padding: 16px;
            background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
            border-radius: 12px;
            border: 1px solid #e2e8f0;
          }
          .stat-card .value {
            font-size: 28px;
            font-weight: bold;
            color: ${PDF_BRANDING.primaryColor};
          }
          .stat-card .label {
            font-size: 12px;
            color: #64748b;
            text-transform: uppercase;
            letter-spacing: 0.5px;
          }
          .charts-section {
            display: flex;
            justify-content: space-around;
            align-items: center;
            margin: 32px 0;
            padding: 24px;
            background: #f8fafc;
            border-radius: 12px;
          }
          .chart-container {
            text-align: center;
          }
          .chart-container h4 {
            margin-bottom: 12px;
            color: #475569;
            font-size: 14px;
          }
          .section-title {
            display: flex;
            align-items: center;
            gap: 8px;
            margin: 24px 0 12px 0;
            color: ${PDF_BRANDING.primaryColor};
            font-size: 16px;
            border-bottom: 2px solid ${PDF_BRANDING.primaryColor}20;
            padding-bottom: 8px;
          }
          .gamification-card {
            background: linear-gradient(135deg, ${PDF_BRANDING.primaryColor}10 0%, #f8fafc 100%);
            border-radius: 12px;
            padding: 20px;
            margin: 16px 0;
            border: 1px solid ${PDF_BRANDING.primaryColor}30;
          }
          .gamification-card h4 {
            margin-bottom: 12px;
          }
          .badge-row {
            display: flex;
            gap: 8px;
            flex-wrap: wrap;
          }
          .badge {
            background: ${PDF_BRANDING.primaryColor};
            color: white;
            padding: 4px 12px;
            border-radius: 20px;
            font-size: 12px;
          }
          .recommendations {
            background: #fef3c7;
            border-radius: 8px;
            padding: 16px;
            margin: 16px 0;
          }
          .recommendations h4 {
            color: #92400e;
            margin-bottom: 8px;
          }
          .recommendations ul {
            margin-left: 20px;
            color: #92400e;
          }
          @media print {
            body { padding: 20px; }
            .charts-section { break-inside: avoid; }
            .cycle-card { break-inside: avoid; }
          }
        </style>
      </head>
      <body>
        ${getPDFHeader(`${reportType === "sustaining" ? "Operations Progress" : "Startup Journey"} Report`, agencyName)}
        
        <div class="report-title">
          <h2>${reportType === "sustaining" ? "📊 Operations Progress Report" : "🚀 Startup Journey Report"}</h2>
          <p class="date">Generated on ${date}</p>
        </div>

        <!-- Key Stats -->
        <div class="stats-grid">
          <div class="stat-card">
            <div class="value">${overallProgress}%</div>
            <div class="label">Overall Progress</div>
          </div>
          <div class="stat-card">
            <div class="value">${totalCompleted}/${totalItems}</div>
            <div class="label">Items Complete</div>
          </div>
          <div class="stat-card">
            <div class="value" style="color: #eab308;">${totalPoints}</div>
            <div class="label">Points Earned</div>
          </div>
          <div class="stat-card">
            <div class="value" style="color: #f97316;">${streakDays}</div>
            <div class="label">Day Streak</div>
          </div>
        </div>

        <!-- Charts -->
        <div class="charts-section">
          <div class="chart-container">
            <h4>📈 Progress Distribution</h4>
            ${generatePieChart()}
          </div>
          <div class="chart-container" style="flex: 1; max-width: 400px;">
            <h4>📊 Completion by Cycle</h4>
            ${generateBarChart()}
          </div>
        </div>

        <!-- Gamification -->
        <div class="gamification-card">
          <h4>🏆 Achievements & Progress</h4>
          <p style="margin-bottom: 8px;"><strong>Current Level:</strong> ${currentMilestone || 'Getting Started'}</p>
          <div class="badge-row">
            ${totalPoints >= 100 ? '<span class="badge">🚀 Getting Started</span>' : ''}
            ${totalPoints >= 250 ? '<span class="badge">🔥 Building Momentum</span>' : ''}
            ${totalPoints >= 500 ? '<span class="badge">🏆 Compliance Champion</span>' : ''}
            ${totalPoints >= 750 ? '<span class="badge">⭐ Operations Expert</span>' : ''}
            ${totalPoints >= 1000 ? '<span class="badge">👑 Agency Master</span>' : ''}
            ${streakDays >= 7 ? '<span class="badge">🔥 Weekly Warrior</span>' : ''}
            ${streakDays >= 30 ? '<span class="badge">💪 Monthly Master</span>' : ''}
          </div>
        </div>

        <!-- Cycle Details -->
        <h3 class="section-title">📋 Detailed Progress by Cycle</h3>
        ${cycleDetails}

        ${assessmentScore !== undefined ? `
        <!-- Assessment -->
        <h3 class="section-title">📝 Operations Readiness Assessment</h3>
        <div style="background: ${assessmentScore >= 75 ? '#dcfce7' : assessmentScore >= 50 ? '#fef9c3' : '#fee2e2'}; padding: 16px; border-radius: 8px; margin: 12px 0;">
          <div style="display: flex; justify-content: space-between; align-items: center;">
            <span style="font-weight: bold;">Assessment Score</span>
            <span style="font-size: 24px; font-weight: bold; color: ${assessmentScore >= 75 ? '#16a34a' : assessmentScore >= 50 ? '#ca8a04' : '#dc2626'};">
              ${assessmentScore}%
            </span>
          </div>
          <p style="margin-top: 8px; font-size: 14px; color: #475569;">
            ${assessmentScore >= 90 ? 'Excellent! Your operations are well-managed.' : 
              assessmentScore >= 75 ? 'Good progress! A few areas need attention.' :
              assessmentScore >= 50 ? 'Needs improvement in several areas.' :
              'Critical attention required to improve compliance readiness.'}
          </p>
        </div>
        ` : ''}

        <!-- Recommendations -->
        <div class="recommendations">
          <h4>💡 Recommendations</h4>
          <ul>
            ${overallProgress < 50 ? '<li>Focus on completing critical items first to ensure compliance</li>' : ''}
            ${streakDays < 3 ? '<li>Build consistency by completing at least one task daily</li>' : ''}
            ${cycleData.some(c => c.criticalCompleted < c.criticalTotal) ? '<li>Prioritize completing all critical items marked with ⚠️</li>' : ''}
            <li>Schedule regular reviews to maintain progress</li>
            <li>Consider joining professional organizations for additional support</li>
          </ul>
        </div>

        ${getPDFFooter()}
        <p style="text-align: center; color: #94a3b8; font-size: 10px; margin-top: 12px;">
          This report is for planning purposes. Consult compliance professionals for specific guidance.
        </p>
      </body>
      </html>
    `;
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="gap-1.5 text-xs" disabled={isGenerating}>
          <FileText className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">{isGenerating ? "Generating..." : "Export Report"}</span>
          <span className="sm:hidden">{isGenerating ? "..." : "Export"}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => generateReport("pdf")} className="gap-2">
          <Download className="w-4 h-4" />
          Download as PDF
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => generateReport("print")} className="gap-2">
          <Printer className="w-4 h-4" />
          Print Report
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
