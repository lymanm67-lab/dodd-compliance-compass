import { Button } from "@/components/ui/button";
import { Download, FileText } from "lucide-react";
import { toast } from "sonner";
import { PDF_BRANDING, getPDFHeaderStyles, getPDFHeader, getPDFFooter } from "@/lib/pdfBranding";
import { openPrintableContent } from "@/lib/pdfExportUtils";
import { format } from "date-fns";

interface YouthOutcome {
  id: string;
  youth_name: string;
  program: string;
  county: string;
  placement_date: string | null;
  housing_status: string;
  housing_type: string | null;
  months_stable: number;
  employment_status: string;
  employer_name: string | null;
  hourly_wage: number | null;
  hours_per_week: number | null;
  education_status: string;
  school_name: string | null;
  has_bank_account: boolean;
  has_id_documents: boolean;
  has_health_insurance: boolean;
  has_primary_care: boolean;
  has_mentor: boolean;
  overall_progress: string;
  case_notes: string | null;
  next_review_date: string | null;
}

interface YouthOutcomesPDFExportProps {
  outcomes: YouthOutcome[];
  stats: {
    total: number;
    thriving: number;
    onTrack: number;
    needsSupport: number;
    employed: number;
    inEducation: number;
    stableHousing: number;
  };
}

const PROGRESS_LABELS: Record<string, { label: string; color: string }> = {
  thriving: { label: "Thriving", color: "#22c55e" },
  on_track: { label: "On Track", color: "#3b82f6" },
  needs_support: { label: "Needs Support", color: "#f59e0b" },
  at_risk: { label: "At Risk", color: "#f97316" },
  crisis: { label: "Crisis", color: "#ef4444" }
};

const HOUSING_LABELS: Record<string, { label: string; color: string }> = {
  stable: { label: "Stable", color: "#22c55e" },
  at_risk: { label: "At Risk", color: "#f59e0b" },
  unstable: { label: "Unstable", color: "#f97316" },
  homeless: { label: "Homeless", color: "#ef4444" }
};

const EMPLOYMENT_LABELS: Record<string, string> = {
  full_time: "Full-Time",
  part_time: "Part-Time",
  job_searching: "Job Searching",
  unemployed: "Unemployed",
  not_seeking: "Not Seeking",
  in_training: "In Training"
};

const EDUCATION_LABELS: Record<string, string> = {
  high_school: "High School",
  ged_program: "GED Program",
  college: "College",
  vocational: "Vocational",
  completed: "Completed",
  not_enrolled: "Not Enrolled"
};

export function YouthOutcomesPDFExport({ outcomes, stats }: YouthOutcomesPDFExportProps) {
  const generatePDF = () => {
    const content = generatePrintableContent(outcomes, stats);
    
    openPrintableContent(content, {
      title: "Youth Outcomes Report",
      onError: (error) => {
        toast.error(error);
      }
    });
  };

  return (
    <Button variant="outline" onClick={generatePDF} className="gap-2">
      <Download className="w-4 h-4" />
      Export Report
    </Button>
  );
}

function generatePrintableContent(
  outcomes: YouthOutcome[],
  stats: { total: number; thriving: number; onTrack: number; needsSupport: number; employed: number; inEducation: number; stableHousing: number }
): string {
  const date = new Date().toLocaleDateString('en-US', { 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  });

  const lifeSkillsProgress = (outcome: YouthOutcome) => {
    const checks = [
      outcome.has_bank_account,
      outcome.has_id_documents,
      outcome.has_health_insurance,
      outcome.has_primary_care,
      outcome.has_mentor
    ];
    return Math.round((checks.filter(Boolean).length / checks.length) * 100);
  };

  const youthRows = outcomes.map(outcome => {
    const progress = PROGRESS_LABELS[outcome.overall_progress] || { label: outcome.overall_progress, color: "#666" };
    const housing = HOUSING_LABELS[outcome.housing_status] || { label: outcome.housing_status, color: "#666" };
    const employment = EMPLOYMENT_LABELS[outcome.employment_status] || outcome.employment_status;
    const education = EDUCATION_LABELS[outcome.education_status] || outcome.education_status;
    const lifeSkills = lifeSkillsProgress(outcome);

    return `
      <tr class="youth-row">
        <td>
          <strong>${outcome.youth_name}</strong>
          <div class="meta">${outcome.program} • ${outcome.county}</div>
        </td>
        <td>
          <span class="status-badge" style="background: ${progress.color}20; color: ${progress.color}; border: 1px solid ${progress.color}40;">
            ${progress.label}
          </span>
        </td>
        <td>
          <span class="status-badge" style="background: ${housing.color}20; color: ${housing.color}; border: 1px solid ${housing.color}40;">
            ${housing.label}
          </span>
          ${outcome.months_stable ? `<div class="meta">${outcome.months_stable} months stable</div>` : ''}
        </td>
        <td>
          ${employment}
          ${outcome.employer_name ? `<div class="meta">${outcome.employer_name}</div>` : ''}
          ${outcome.hourly_wage ? `<div class="meta">$${outcome.hourly_wage.toFixed(2)}/hr</div>` : ''}
        </td>
        <td>
          ${education}
          ${outcome.school_name ? `<div class="meta">${outcome.school_name}</div>` : ''}
        </td>
        <td>
          <div class="progress-bar">
            <div class="progress-fill" style="width: ${lifeSkills}%;"></div>
          </div>
          <div class="meta">${lifeSkills}%</div>
        </td>
      </tr>
      ${outcome.case_notes ? `
        <tr class="notes-row">
          <td colspan="6">
            <div class="case-notes">
              <strong>Notes:</strong> ${outcome.case_notes}
            </div>
          </td>
        </tr>
      ` : ''}
    `;
  }).join('');

  const atRiskYouth = outcomes.filter(o => 
    o.overall_progress === "needs_support" || 
    o.overall_progress === "at_risk" || 
    o.overall_progress === "crisis" ||
    o.housing_status === "at_risk" ||
    o.housing_status === "unstable" ||
    o.housing_status === "homeless"
  );

  const atRiskSection = atRiskYouth.length > 0 ? `
    <div class="alert-section">
      <h3 style="color: #f97316; margin-bottom: 12px;">⚠️ Youth Needing Attention (${atRiskYouth.length})</h3>
      <ul>
        ${atRiskYouth.map(y => `
          <li>
            <strong>${y.youth_name}</strong> (${y.program}, ${y.county}) - 
            ${PROGRESS_LABELS[y.overall_progress]?.label || y.overall_progress}, 
            Housing: ${HOUSING_LABELS[y.housing_status]?.label || y.housing_status}
            ${y.case_notes ? `<br><em style="color: #666;">${y.case_notes}</em>` : ''}
          </li>
        `).join('')}
      </ul>
    </div>
  ` : '';

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <title>Youth Outcomes Report</title>
      <style>
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { 
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
          max-width: 1000px; 
          margin: 0 auto; 
          padding: 40px;
          color: #333;
          line-height: 1.6;
        }
        ${getPDFHeaderStyles()}
        .meta { 
          color: #666; 
          margin-top: 8px;
          font-size: 14px;
          text-align: center;
        }
        .summary { 
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 16px; 
          margin: 24px 0;
        }
        .stat-card { 
          text-align: center;
          padding: 16px;
          background: #f8f9fa;
          border-radius: 8px;
          border: 1px solid #e2e8f0;
        }
        .stat-card .number { 
          font-size: 28px; 
          font-weight: bold;
        }
        .stat-card .label { 
          font-size: 12px; 
          color: #666;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
        .alert-section {
          background: #fff7ed;
          border: 1px solid #fed7aa;
          border-radius: 8px;
          padding: 16px;
          margin: 24px 0;
        }
        .alert-section ul {
          margin-left: 20px;
        }
        .alert-section li {
          margin: 8px 0;
        }
        table {
          width: 100%;
          border-collapse: collapse;
          margin: 24px 0;
          font-size: 13px;
        }
        th {
          background: #f1f5f9;
          padding: 12px 8px;
          text-align: left;
          font-weight: 600;
          border-bottom: 2px solid #e2e8f0;
        }
        .youth-row td {
          padding: 12px 8px;
          border-bottom: 1px solid #e2e8f0;
          vertical-align: top;
        }
        .notes-row td {
          padding: 8px;
          background: #f8fafc;
          border-bottom: 1px solid #e2e8f0;
        }
        .case-notes {
          font-size: 12px;
          color: #666;
          font-style: italic;
        }
        .status-badge {
          display: inline-block;
          padding: 2px 8px;
          border-radius: 4px;
          font-size: 11px;
          font-weight: 600;
        }
        .progress-bar {
          width: 100%;
          height: 8px;
          background: #e2e8f0;
          border-radius: 4px;
          overflow: hidden;
        }
        .progress-fill {
          height: 100%;
          background: linear-gradient(90deg, #3b82f6, #22c55e);
          border-radius: 4px;
        }
        td .meta {
          font-size: 11px;
          color: #888;
          margin-top: 4px;
          text-align: left;
        }
        @media print {
          body { padding: 20px; }
          .youth-row { break-inside: avoid; }
        }
      </style>
    </head>
    <body>
      ${getPDFHeader("Youth Outcomes Report", "Youth Housing Program")}
      
      <div class="meta">
        <div>Generated: ${date}</div>
        <div>Total Youth Tracked: ${stats.total}</div>
      </div>

      <div class="summary">
        <div class="stat-card">
          <div class="number" style="color: #22c55e;">${stats.thriving}</div>
          <div class="label">Thriving</div>
        </div>
        <div class="stat-card">
          <div class="number" style="color: #3b82f6;">${stats.onTrack}</div>
          <div class="label">On Track</div>
        </div>
        <div class="stat-card">
          <div class="number" style="color: #f59e0b;">${stats.needsSupport}</div>
          <div class="label">Needs Support</div>
        </div>
        <div class="stat-card">
          <div class="number" style="color: #22c55e;">${stats.stableHousing}</div>
          <div class="label">Stable Housing</div>
        </div>
      </div>

      <div class="summary">
        <div class="stat-card">
          <div class="number" style="color: #3b82f6;">${stats.employed}</div>
          <div class="label">Employed</div>
        </div>
        <div class="stat-card">
          <div class="number" style="color: #8b5cf6;">${stats.inEducation}</div>
          <div class="label">In Education</div>
        </div>
        <div class="stat-card">
          <div class="number" style="color: #22c55e;">${Math.round((stats.stableHousing / Math.max(stats.total, 1)) * 100)}%</div>
          <div class="label">Housing Stability Rate</div>
        </div>
        <div class="stat-card">
          <div class="number" style="color: #3b82f6;">${Math.round((stats.employed / Math.max(stats.total, 1)) * 100)}%</div>
          <div class="label">Employment Rate</div>
        </div>
      </div>

      ${atRiskSection}

      <h3 style="color: #1a365d; margin-top: 32px; margin-bottom: 16px;">Individual Youth Outcomes</h3>
      
      <table>
        <thead>
          <tr>
            <th>Youth</th>
            <th>Progress</th>
            <th>Housing</th>
            <th>Employment</th>
            <th>Education</th>
            <th>Life Skills</th>
          </tr>
        </thead>
        <tbody>
          ${youthRows}
        </tbody>
      </table>

      ${getPDFFooter()}
      <p style="text-align: center; color: #666; font-size: 11px; margin-top: 10px;">
        This report contains confidential youth outcome data. Handle in accordance with privacy policies.
      </p>
      <p style="text-align: center; color: #999; font-size: 9px; margin-top: 5px;">${PDF_BRANDING.trademarkNotice}</p>
    </body>
    </html>
  `;
}
