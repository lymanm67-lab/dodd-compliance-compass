import { Button } from "@/components/ui/button";
import { Printer } from "lucide-react";
import { 
  domains, 
  getRecommendation, 
  getChecklistByStatus,
  TrafficLight 
} from "@/complianceContent";
import { toast } from "sonner";

interface SnapshotPDFExportProps {
  results: Record<string, TrafficLight>;
  snapshotDate: string | null;
}

const statusLabels: Record<TrafficLight, string> = {
  green: "On Track",
  yellow: "Needs Attention",
  red: "Action Required",
};

const statusColors: Record<TrafficLight, string> = {
  green: "#22c55e",
  yellow: "#eab308",
  red: "#ef4444",
};

export function SnapshotPDFExport({ results, snapshotDate }: SnapshotPDFExportProps) {
  const generatePDF = () => {
    const formattedDate = snapshotDate 
      ? new Date(snapshotDate).toLocaleDateString("en-US", {
          year: "numeric",
          month: "long",
          day: "numeric",
        })
      : new Date().toLocaleDateString("en-US", {
          year: "numeric",
          month: "long",
          day: "numeric",
        });

    const greenCount = Object.values(results).filter(s => s === "green").length;
    const yellowCount = Object.values(results).filter(s => s === "yellow").length;
    const redCount = Object.values(results).filter(s => s === "red").length;

    const domainSections = domains.map(domain => {
      const status = results[domain.id] || "red";
      const recommendation = getRecommendation(domain.id, status);
      const checklist = getChecklistByStatus(domain.id, status);
      
      return `
        <div class="domain-card ${status}">
          <div class="domain-header">
            <div class="domain-title">
              <h3>${domain.title}</h3>
              <span class="scale-key">${domain.scaleKey}</span>
            </div>
            <span class="status-badge ${status}">${statusLabels[status]}</span>
          </div>
          <p class="domain-description">${domain.description}</p>
          
          <div class="recommendation">
            <h4>Recommendation:</h4>
            <p>${recommendation}</p>
          </div>
          
          <div class="checklist">
            <h4>Action Items:</h4>
            <ul>
              ${checklist.map(item => `
                <li class="priority-${item.priority}">
                  <span class="priority">[${item.priority.toUpperCase()}]</span>
                  ${item.text}
                  ${item.oacReference ? `<span class="reference">(${item.oacReference})</span>` : ''}
                </li>
              `).join('')}
            </ul>
          </div>
        </div>
      `;
    }).join('');

    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Compliance Snapshot Results</title>
        <style>
          * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
          }
          body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            color: #1f2937;
            line-height: 1.5;
            padding: 40px;
            max-width: 800px;
            margin: 0 auto;
          }
          .header {
            text-align: center;
            margin-bottom: 30px;
            padding-bottom: 20px;
            border-bottom: 3px solid #2563eb;
          }
          .header h1 {
            color: #2563eb;
            font-size: 28px;
            margin-bottom: 8px;
          }
          .header p {
            color: #6b7280;
            font-size: 14px;
          }
          .summary {
            display: flex;
            justify-content: center;
            gap: 30px;
            margin-bottom: 30px;
            padding: 20px;
            background: #f8fafc;
            border-radius: 8px;
          }
          .summary-item {
            display: flex;
            align-items: center;
            gap: 10px;
          }
          .summary-dot {
            width: 16px;
            height: 16px;
            border-radius: 50%;
          }
          .summary-dot.green { background: ${statusColors.green}; }
          .summary-dot.yellow { background: ${statusColors.yellow}; }
          .summary-dot.red { background: ${statusColors.red}; }
          .summary-item span {
            font-weight: 600;
            font-size: 14px;
          }
          .disclaimer {
            background: #fef3c7;
            border: 1px solid #f59e0b;
            border-radius: 8px;
            padding: 15px;
            margin-bottom: 30px;
            font-size: 13px;
          }
          .disclaimer strong {
            color: #d97706;
          }
          .domain-card {
            background: #fff;
            border: 1px solid #e5e7eb;
            border-radius: 8px;
            padding: 20px;
            margin-bottom: 20px;
            page-break-inside: avoid;
          }
          .domain-card.green {
            border-left: 4px solid ${statusColors.green};
          }
          .domain-card.yellow {
            border-left: 4px solid ${statusColors.yellow};
          }
          .domain-card.red {
            border-left: 4px solid ${statusColors.red};
          }
          .domain-header {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            margin-bottom: 10px;
          }
          .domain-title h3 {
            font-size: 18px;
            color: #1f2937;
            margin-bottom: 2px;
          }
          .scale-key {
            font-size: 12px;
            color: #f59e0b;
            font-weight: 600;
            text-transform: uppercase;
          }
          .status-badge {
            padding: 4px 12px;
            border-radius: 20px;
            font-size: 12px;
            font-weight: 600;
            color: white;
          }
          .status-badge.green { background: ${statusColors.green}; }
          .status-badge.yellow { background: ${statusColors.yellow}; color: #1f2937; }
          .status-badge.red { background: ${statusColors.red}; }
          .domain-description {
            color: #6b7280;
            font-size: 13px;
            margin-bottom: 15px;
          }
          .recommendation {
            background: #f0f9ff;
            border-radius: 6px;
            padding: 12px;
            margin-bottom: 15px;
          }
          .recommendation h4 {
            font-size: 13px;
            color: #2563eb;
            margin-bottom: 5px;
          }
          .recommendation p {
            font-size: 13px;
            color: #1f2937;
          }
          .checklist h4 {
            font-size: 13px;
            color: #374151;
            margin-bottom: 8px;
          }
          .checklist ul {
            list-style: none;
            padding: 0;
          }
          .checklist li {
            font-size: 12px;
            padding: 6px 0;
            border-bottom: 1px solid #f3f4f6;
            display: flex;
            flex-wrap: wrap;
            gap: 6px;
            align-items: baseline;
          }
          .checklist li:last-child {
            border-bottom: none;
          }
          .priority {
            font-size: 10px;
            font-weight: 700;
            padding: 2px 6px;
            border-radius: 3px;
          }
          .priority-critical .priority {
            background: #fef2f2;
            color: ${statusColors.red};
          }
          .priority-high .priority {
            background: #fef3c7;
            color: #d97706;
          }
          .priority-medium .priority {
            background: #f0f9ff;
            color: #2563eb;
          }
          .reference {
            font-size: 10px;
            color: #9ca3af;
            font-style: italic;
          }
          .footer {
            margin-top: 40px;
            padding-top: 20px;
            border-top: 2px solid #e5e7eb;
            text-align: center;
          }
          .footer h3 {
            color: #2563eb;
            font-size: 16px;
            margin-bottom: 10px;
          }
          .footer p {
            color: #6b7280;
            font-size: 13px;
            margin-bottom: 15px;
          }
          .cta-box {
            background: linear-gradient(135deg, #2563eb, #1d4ed8);
            color: white;
            padding: 20px;
            border-radius: 8px;
            margin-top: 20px;
          }
          .cta-box h4 {
            font-size: 16px;
            margin-bottom: 8px;
          }
          .cta-box p {
            font-size: 13px;
            opacity: 0.9;
            margin-bottom: 12px;
          }
          .cta-box a {
            color: #fbbf24;
            font-weight: 600;
          }
          @media print {
            body {
              padding: 20px;
            }
            .domain-card {
              break-inside: avoid;
            }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>Compliance Snapshot Results</h1>
          <p>Generated on ${formattedDate}</p>
        </div>

        <div class="summary">
          <div class="summary-item">
            <div class="summary-dot green"></div>
            <span>${greenCount} On Track</span>
          </div>
          <div class="summary-item">
            <div class="summary-dot yellow"></div>
            <span>${yellowCount} Needs Attention</span>
          </div>
          <div class="summary-item">
            <div class="summary-dot red"></div>
            <span>${redCount} Action Required</span>
          </div>
        </div>

        <div class="disclaimer">
          <strong>Important:</strong> This is not a formal review or audit. It is a conversation starter 
          so you can decide your next best move. Use it to guide discussions with your team and compliance advisors.
        </div>

        ${domainSections}

        <div class="footer">
          <h3>Ready to Take Action?</h3>
          <p>Your compliance journey doesn't stop here. Let us help you turn these insights into results.</p>
          
          <div class="cta-box">
            <h4>Talk With Focused Driven Compliance Advisors</h4>
            <p>Get expert guidance on closing your compliance gaps. Schedule a no-pressure strategy call to discuss your snapshot results.</p>
            <a href="https://focuseddrivencompliance.com" target="_blank">Visit focuseddrivencompliance.com</a>
          </div>
        </div>
      </body>
      </html>
    `;

    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(htmlContent);
      printWindow.document.close();
      printWindow.focus();
      setTimeout(() => {
        printWindow.print();
      }, 250);
      toast.success("Print dialog opened!");
    } else {
      toast.error("Please allow popups to print your results");
    }
  };

  return (
    <Button onClick={generatePDF} variant="outline" className="gap-2">
      <Printer className="h-4 w-4" />
      Print Results
    </Button>
  );
}
