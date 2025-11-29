import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { FileDown, Eye, TrendingUp, TrendingDown, Minus } from "lucide-react";
import { domains, TrafficLight } from "@/complianceContent";
import { toast } from "sonner";
import { format } from "date-fns";

interface ComparisonData {
  id: string;
  results: Record<string, TrafficLight>;
  created_at: string;
}

interface ComparisonPDFExportProps {
  currentResults: Record<string, TrafficLight>;
  previousSnapshots: ComparisonData[];
  currentDate?: string;
}

const statusLabels: Record<TrafficLight, string> = {
  green: "Strong",
  yellow: "Needs Attention",
  red: "Critical",
};

const statusColors: Record<TrafficLight, string> = {
  green: "#22c55e",
  yellow: "#eab308",
  red: "#ef4444",
};

const statusOrder: Record<TrafficLight, number> = {
  red: 0,
  yellow: 1,
  green: 2
};

export function ComparisonPDFExport({ 
  currentResults, 
  previousSnapshots,
  currentDate 
}: ComparisonPDFExportProps) {
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [previewContent, setPreviewContent] = useState("");

  const getChange = (current: TrafficLight, previous: TrafficLight) => {
    const currentOrder = statusOrder[current];
    const previousOrder = statusOrder[previous];
    
    if (currentOrder > previousOrder) return "improved";
    if (currentOrder < previousOrder) return "declined";
    return "same";
  };

  const generateHTMLContent = () => {
    const formattedCurrentDate = currentDate 
      ? format(new Date(currentDate), "MMMM d, yyyy")
      : format(new Date(), "MMMM d, yyyy");

    // Calculate current counts
    const currentCounts = {
      green: Object.values(currentResults).filter(s => s === "green").length,
      yellow: Object.values(currentResults).filter(s => s === "yellow").length,
      red: Object.values(currentResults).filter(s => s === "red").length,
    };

    // Generate comparison sections for each previous snapshot
    const comparisonSections = previousSnapshots.map((snapshot, index) => {
      const previousResults = snapshot.results as Record<string, TrafficLight>;
      const previousDate = format(new Date(snapshot.created_at), "MMMM d, yyyy");
      
      // Calculate previous counts
      const previousCounts = {
        green: Object.values(previousResults).filter(s => s === "green").length,
        yellow: Object.values(previousResults).filter(s => s === "yellow").length,
        red: Object.values(previousResults).filter(s => s === "red").length,
      };

      // Calculate trends
      let improved = 0;
      let declined = 0;
      let same = 0;

      const domainComparisons = domains.map(domain => {
        const current = currentResults[domain.id];
        const previous = previousResults[domain.id];
        const change = previous ? getChange(current, previous) : "same";
        
        if (change === "improved") improved++;
        else if (change === "declined") declined++;
        else same++;

        return {
          domain,
          current,
          previous,
          change
        };
      });

      return `
        <div class="comparison-section" ${index > 0 ? 'style="page-break-before: always;"' : ''}>
          <h2 class="section-title">
            Comparison: ${previousDate}
          </h2>
          
          <!-- Trend Summary -->
          <div class="trend-summary">
            <div class="trend-item improved">
              <span class="trend-icon">↑</span>
              <span class="trend-count">${improved}</span>
              <span class="trend-label">Improved</span>
            </div>
            <div class="trend-item same">
              <span class="trend-icon">→</span>
              <span class="trend-count">${same}</span>
              <span class="trend-label">No Change</span>
            </div>
            <div class="trend-item declined">
              <span class="trend-icon">↓</span>
              <span class="trend-count">${declined}</span>
              <span class="trend-label">Declined</span>
            </div>
          </div>

          <!-- Summary Comparison -->
          <div class="summary-comparison">
            <div class="summary-column">
              <h4>Previous (${previousDate})</h4>
              <div class="status-counts">
                <span class="count green">${previousCounts.green} Strong</span>
                <span class="count yellow">${previousCounts.yellow} Attention</span>
                <span class="count red">${previousCounts.red} Critical</span>
              </div>
            </div>
            <div class="arrow-column">→</div>
            <div class="summary-column">
              <h4>Current (${formattedCurrentDate})</h4>
              <div class="status-counts">
                <span class="count green">${currentCounts.green} Strong</span>
                <span class="count yellow">${currentCounts.yellow} Attention</span>
                <span class="count red">${currentCounts.red} Critical</span>
              </div>
            </div>
          </div>

          <!-- Domain Comparison Table -->
          <table class="comparison-table">
            <thead>
              <tr>
                <th>Domain</th>
                <th>Previous Status</th>
                <th></th>
                <th>Current Status</th>
                <th>Change</th>
              </tr>
            </thead>
            <tbody>
              ${domainComparisons.map(({ domain, current, previous, change }) => `
                <tr class="change-${change}">
                  <td>
                    <strong>${domain.scaleKey}</strong> - ${domain.title}
                  </td>
                  <td>
                    <span class="status-badge ${previous || 'unknown'}">${previous ? statusLabels[previous] : 'N/A'}</span>
                  </td>
                  <td class="arrow">→</td>
                  <td>
                    <span class="status-badge ${current}">${statusLabels[current]}</span>
                  </td>
                  <td class="change-indicator ${change}">
                    ${change === "improved" ? "↑ Improved" : change === "declined" ? "↓ Declined" : "— No Change"}
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>

          ${improved > 0 ? `
            <div class="highlights-box success">
              <h4>🎉 Areas of Improvement</h4>
              <ul>
                ${domainComparisons.filter(d => d.change === "improved").map(d => 
                  `<li><strong>${d.domain.title}</strong>: ${statusLabels[d.previous!]} → ${statusLabels[d.current]}</li>`
                ).join('')}
              </ul>
            </div>
          ` : ''}

          ${declined > 0 ? `
            <div class="highlights-box warning">
              <h4>⚠️ Areas Needing Attention</h4>
              <ul>
                ${domainComparisons.filter(d => d.change === "declined").map(d => 
                  `<li><strong>${d.domain.title}</strong>: ${statusLabels[d.previous!]} → ${statusLabels[d.current]}</li>`
                ).join('')}
              </ul>
            </div>
          ` : ''}
        </div>
      `;
    }).join('');

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <title>SCALE Compliance Progress Report</title>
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
            max-width: 900px;
            margin: 0 auto;
            background: #fff;
          }
          .header {
            text-align: center;
            margin-bottom: 30px;
            padding-bottom: 20px;
            border-bottom: 3px solid #1a365d;
          }
          .header h1 {
            color: #1a365d;
            font-size: 28px;
            margin-bottom: 4px;
          }
          .header .subtitle {
            color: #d69e2e;
            font-size: 14px;
            font-weight: 600;
            letter-spacing: 1px;
            margin-bottom: 8px;
          }
          .header p {
            color: #6b7280;
            font-size: 14px;
          }
          .section-title {
            font-size: 20px;
            color: #1a365d;
            margin-bottom: 20px;
            padding-bottom: 10px;
            border-bottom: 2px solid #e5e7eb;
          }
          .trend-summary {
            display: flex;
            justify-content: center;
            gap: 40px;
            margin-bottom: 25px;
            padding: 20px;
            background: #f8fafc;
            border-radius: 8px;
          }
          .trend-item {
            text-align: center;
          }
          .trend-icon {
            font-size: 24px;
            display: block;
            margin-bottom: 5px;
          }
          .trend-item.improved .trend-icon { color: ${statusColors.green}; }
          .trend-item.same .trend-icon { color: #6b7280; }
          .trend-item.declined .trend-icon { color: ${statusColors.red}; }
          .trend-count {
            font-size: 32px;
            font-weight: 700;
            display: block;
          }
          .trend-item.improved .trend-count { color: ${statusColors.green}; }
          .trend-item.same .trend-count { color: #6b7280; }
          .trend-item.declined .trend-count { color: ${statusColors.red}; }
          .trend-label {
            font-size: 12px;
            color: #6b7280;
            text-transform: uppercase;
            letter-spacing: 0.5px;
          }
          .summary-comparison {
            display: flex;
            justify-content: center;
            align-items: center;
            gap: 30px;
            margin-bottom: 25px;
            padding: 20px;
            background: linear-gradient(135deg, #f0f9ff 0%, #f8fafc 100%);
            border-radius: 8px;
          }
          .summary-column {
            text-align: center;
          }
          .summary-column h4 {
            font-size: 14px;
            color: #374151;
            margin-bottom: 10px;
          }
          .status-counts {
            display: flex;
            flex-direction: column;
            gap: 5px;
          }
          .count {
            padding: 4px 12px;
            border-radius: 4px;
            font-size: 12px;
            font-weight: 600;
          }
          .count.green { background: #dcfce7; color: #166534; }
          .count.yellow { background: #fef3c7; color: #92400e; }
          .count.red { background: #fee2e2; color: #991b1b; }
          .arrow-column {
            font-size: 32px;
            color: #9ca3af;
          }
          .comparison-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 25px;
          }
          .comparison-table th {
            background: #1a365d;
            color: white;
            padding: 12px;
            text-align: left;
            font-size: 12px;
            text-transform: uppercase;
            letter-spacing: 0.5px;
          }
          .comparison-table td {
            padding: 12px;
            border-bottom: 1px solid #e5e7eb;
            font-size: 13px;
          }
          .comparison-table tr:hover {
            background: #f9fafb;
          }
          .comparison-table .arrow {
            text-align: center;
            color: #9ca3af;
            font-size: 16px;
          }
          .status-badge {
            display: inline-block;
            padding: 4px 10px;
            border-radius: 20px;
            font-size: 11px;
            font-weight: 600;
          }
          .status-badge.green { background: ${statusColors.green}; color: white; }
          .status-badge.yellow { background: ${statusColors.yellow}; color: #1f2937; }
          .status-badge.red { background: ${statusColors.red}; color: white; }
          .status-badge.unknown { background: #e5e7eb; color: #6b7280; }
          .change-indicator {
            font-weight: 600;
            font-size: 12px;
          }
          .change-indicator.improved { color: ${statusColors.green}; }
          .change-indicator.same { color: #6b7280; }
          .change-indicator.declined { color: ${statusColors.red}; }
          .change-improved {
            background: #f0fdf4;
          }
          .change-declined {
            background: #fef2f2;
          }
          .highlights-box {
            padding: 15px;
            border-radius: 8px;
            margin-bottom: 20px;
          }
          .highlights-box.success {
            background: #f0fdf4;
            border-left: 4px solid ${statusColors.green};
          }
          .highlights-box.warning {
            background: #fef2f2;
            border-left: 4px solid ${statusColors.red};
          }
          .highlights-box h4 {
            font-size: 14px;
            margin-bottom: 10px;
          }
          .highlights-box.success h4 { color: #166534; }
          .highlights-box.warning h4 { color: #991b1b; }
          .highlights-box ul {
            list-style: none;
            padding-left: 0;
          }
          .highlights-box li {
            font-size: 13px;
            padding: 5px 0;
            color: #374151;
          }
          .footer {
            margin-top: 40px;
            padding-top: 20px;
            border-top: 2px solid #e5e7eb;
            text-align: center;
          }
          .footer p {
            color: #6b7280;
            font-size: 12px;
          }
          .cta-box {
            background: linear-gradient(135deg, #1a365d, #2d4a7c);
            color: white;
            padding: 25px;
            border-radius: 8px;
            margin-top: 20px;
            text-align: center;
          }
          .cta-box h4 {
            font-size: 18px;
            margin-bottom: 10px;
          }
          .cta-box p {
            font-size: 14px;
            opacity: 0.9;
            margin-bottom: 15px;
          }
          @media print {
            body {
              padding: 20px;
            }
            .comparison-section {
              page-break-inside: avoid;
            }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <p class="subtitle">FOCUSED DRIVEN COMPLIANCE</p>
          <h1>SCALE Compliance Progress Report</h1>
          <p>Tracking Your Compliance Journey Over Time</p>
          <p style="margin-top: 10px;"><strong>Current Assessment:</strong> ${formattedCurrentDate}</p>
        </div>

        ${comparisonSections}

        <div class="footer">
          <div class="cta-box">
            <h4>Continue Your Compliance Journey</h4>
            <p>Need help addressing areas of concern or maintaining your progress?</p>
            <p style="font-size: 16px; font-weight: 600;">
              📞 Call us at (555) 123-4567 or visit our website for a free consultation
            </p>
          </div>
          <p style="margin-top: 20px;">
            © ${new Date().getFullYear()} Focused Driven Compliance • Part of the CoachLyman Family
          </p>
        </div>
      </body>
      </html>
    `;
  };

  const handlePreview = () => {
    const content = generateHTMLContent();
    setPreviewContent(content);
    setIsPreviewOpen(true);
  };

  const handlePrint = () => {
    const content = generateHTMLContent();
    const printWindow = window.open("", "_blank");
    if (printWindow) {
      printWindow.document.write(content);
      printWindow.document.close();
      printWindow.focus();
      setTimeout(() => {
        printWindow.print();
      }, 250);
      toast.success("Progress report ready to print!");
    } else {
      toast.error("Could not open print window. Please check your popup blocker.");
    }
  };

  if (previousSnapshots.length === 0) {
    return null;
  }

  return (
    <>
      <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
        <DialogTrigger asChild>
          <Button variant="outline" size="sm" onClick={handlePreview}>
            <Eye className="h-4 w-4 mr-2" />
            Preview Report
          </Button>
        </DialogTrigger>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-auto">
          <DialogHeader>
            <DialogTitle>Progress Report Preview</DialogTitle>
          </DialogHeader>
          <div 
            className="bg-white rounded border"
            dangerouslySetInnerHTML={{ __html: previewContent }}
          />
          <div className="flex justify-end gap-2 mt-4">
            <Button variant="outline" onClick={() => setIsPreviewOpen(false)}>
              Close
            </Button>
            <Button onClick={handlePrint}>
              <FileDown className="h-4 w-4 mr-2" />
              Print / Save as PDF
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Button variant="outline" size="sm" onClick={handlePrint}>
        <FileDown className="h-4 w-4 mr-2" />
        Export Report
      </Button>
    </>
  );
}
