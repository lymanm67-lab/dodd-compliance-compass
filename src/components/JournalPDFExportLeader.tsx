import { Button } from "@/components/ui/button";
import { FileDown, Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "@/hooks/use-toast";
import { openPrintableContent } from "@/lib/pdfExportUtils";
import { PDF_BRANDING } from "@/lib/pdfBranding";
import fdcLogo from "@/assets/fdc-logo.png";
import { format } from "date-fns";

interface JournalEntry {
  id: string;
  date: string;
  barrier: string;
  barrierType: string;
  action: string;
  actionType: string;
  reflection: string;
}

interface ClarityEntry {
  id: string;
  date: string;
  energyLevel: number;
  clarityScore: number;
  priorities: string[];
  gratitude: string;
  challenges: string;
  wins: string;
  selfCareAction: string;
  reflection: string;
}

interface JournalPDFExportLeaderProps {
  journalEntries: JournalEntry[];
  selfCareEntries: ClarityEntry[];
  icantResponses: Record<string, string>;
}

export function JournalPDFExportLeader({ journalEntries, selfCareEntries, icantResponses }: JournalPDFExportLeaderProps) {
  const [exporting, setExporting] = useState(false);

  const handleExport = async () => {
    setExporting(true);
    
    try {
      const today = format(new Date(), "MMMM d, yyyy");
      
      const htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <title>Leader Clarity & Self-Care Journal</title>
          <style>
            * { box-sizing: border-box; margin: 0; padding: 0; }
            body { 
              font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
              line-height: 1.6;
              color: #1f2937;
              background: #fff;
            }
            .page { 
              padding: 40px; 
              max-width: 800px; 
              margin: 0 auto;
            }
            .header {
              display: flex;
              justify-content: space-between;
              align-items: center;
              margin-bottom: 30px;
              padding-bottom: 20px;
              border-bottom: 3px solid #2563eb;
            }
            .header-left h1 {
              font-size: 24px;
              color: #1e40af;
              margin-bottom: 5px;
            }
            .header-left p {
              color: #6b7280;
              font-size: 14px;
            }
            .logo {
              width: 120px;
              height: auto;
            }
            .section {
              margin-bottom: 30px;
            }
            .section-title {
              font-size: 18px;
              font-weight: 600;
              color: #1e40af;
              margin-bottom: 15px;
              padding: 10px 15px;
              background: linear-gradient(to right, #eff6ff, transparent);
              border-left: 4px solid #2563eb;
            }
            .entry-card {
              background: #f9fafb;
              border: 1px solid #e5e7eb;
              border-radius: 8px;
              padding: 20px;
              margin-bottom: 15px;
            }
            .entry-header {
              display: flex;
              justify-content: space-between;
              align-items: center;
              margin-bottom: 15px;
              padding-bottom: 10px;
              border-bottom: 1px solid #e5e7eb;
            }
            .entry-date {
              font-weight: 600;
              color: #374151;
            }
            .entry-badge {
              display: inline-block;
              padding: 3px 10px;
              border-radius: 12px;
              font-size: 12px;
              font-weight: 500;
            }
            .badge-barrier { background: #fef2f2; color: #dc2626; }
            .badge-action { background: #f0fdf4; color: #16a34a; }
            .entry-row {
              margin-bottom: 12px;
            }
            .entry-label {
              font-size: 12px;
              font-weight: 600;
              color: #6b7280;
              text-transform: uppercase;
              letter-spacing: 0.5px;
              margin-bottom: 4px;
            }
            .entry-value {
              color: #1f2937;
            }
            .stats-grid {
              display: grid;
              grid-template-columns: repeat(3, 1fr);
              gap: 15px;
              margin-bottom: 20px;
            }
            .stat-box {
              background: #f0f9ff;
              border: 1px solid #bae6fd;
              border-radius: 8px;
              padding: 15px;
              text-align: center;
            }
            .stat-value {
              font-size: 28px;
              font-weight: 700;
              color: #0369a1;
            }
            .stat-label {
              font-size: 12px;
              color: #6b7280;
              margin-top: 5px;
            }
            .icant-section {
              background: #fff7ed;
              border: 1px solid #fed7aa;
              border-radius: 8px;
              padding: 20px;
              margin-bottom: 15px;
            }
            .icant-title {
              font-weight: 600;
              color: #c2410c;
              margin-bottom: 8px;
            }
            .icant-response {
              color: #374151;
              font-style: italic;
            }
            .footer {
              margin-top: 40px;
              padding-top: 20px;
              border-top: 1px solid #e5e7eb;
              text-align: center;
              color: #9ca3af;
              font-size: 12px;
            }
            .energy-bar {
              height: 8px;
              background: #e5e7eb;
              border-radius: 4px;
              overflow: hidden;
              margin-top: 5px;
            }
            .energy-fill {
              height: 100%;
              background: linear-gradient(to right, #22c55e, #16a34a);
              border-radius: 4px;
            }
            @media print {
              .page { padding: 20px; }
              .entry-card { break-inside: avoid; }
            }
          </style>
        </head>
        <body>
          <div class="page">
            <div class="header">
              <div class="header-left">
                <h1>🌟 Leader Clarity & Self-Care Journal</h1>
                <p>Transformation Journey Report • Generated ${today}</p>
              </div>
              <img src="${fdcLogo}" alt="${PDF_BRANDING.companyName}" class="logo" />
            </div>

            <!-- Stats Summary -->
            <div class="stats-grid">
              <div class="stat-box">
                <div class="stat-value">${journalEntries.length}</div>
                <div class="stat-label">Transformations</div>
              </div>
              <div class="stat-box">
                <div class="stat-value">${selfCareEntries.length}</div>
                <div class="stat-label">Self-Care Check-ins</div>
              </div>
              <div class="stat-box">
                <div class="stat-value">${journalEntries.filter(e => e.reflection.trim()).length}</div>
                <div class="stat-label">Reflections Added</div>
              </div>
            </div>

            ${journalEntries.length > 0 ? `
              <div class="section">
                <h2 class="section-title">🔄 I CAN'T → I WILL Transformations</h2>
                ${journalEntries.slice(0, 10).map(entry => `
                  <div class="entry-card">
                    <div class="entry-header">
                      <span class="entry-date">${format(new Date(entry.date), "MMMM d, yyyy")}</span>
                      <div>
                        <span class="entry-badge badge-barrier">${entry.barrierType}</span>
                        <span class="entry-badge badge-action" style="margin-left: 8px;">${entry.actionType}</span>
                      </div>
                    </div>
                    <div class="entry-row">
                      <div class="entry-label">I CAN'T (Barrier)</div>
                      <div class="entry-value">${entry.barrier}</div>
                    </div>
                    <div class="entry-row">
                      <div class="entry-label">I WILL (Action)</div>
                      <div class="entry-value">${entry.action}</div>
                    </div>
                    ${entry.reflection ? `
                      <div class="entry-row">
                        <div class="entry-label">Reflection</div>
                        <div class="entry-value">${entry.reflection}</div>
                      </div>
                    ` : ''}
                  </div>
                `).join('')}
              </div>
            ` : ''}

            ${selfCareEntries.length > 0 ? `
              <div class="section">
                <h2 class="section-title">💚 Self-Care Check-ins</h2>
                ${selfCareEntries.slice(0, 5).map(entry => `
                  <div class="entry-card">
                    <div class="entry-header">
                      <span class="entry-date">${format(new Date(entry.date), "MMMM d, yyyy")}</span>
                      <div>
                        <span class="entry-badge badge-action">Energy: ${entry.energyLevel}/10</span>
                        <span class="entry-badge badge-action" style="margin-left: 8px;">Clarity: ${entry.clarityScore}/10</span>
                      </div>
                    </div>
                    ${entry.wins ? `
                      <div class="entry-row">
                        <div class="entry-label">🏆 Wins</div>
                        <div class="entry-value">${entry.wins}</div>
                      </div>
                    ` : ''}
                    ${entry.gratitude ? `
                      <div class="entry-row">
                        <div class="entry-label">🙏 Gratitude</div>
                        <div class="entry-value">${entry.gratitude}</div>
                      </div>
                    ` : ''}
                    ${entry.selfCareAction ? `
                      <div class="entry-row">
                        <div class="entry-label">💆 Self-Care Action</div>
                        <div class="entry-value">${entry.selfCareAction}</div>
                      </div>
                    ` : ''}
                    ${entry.reflection ? `
                      <div class="entry-row">
                        <div class="entry-label">💭 Reflection</div>
                        <div class="entry-value">${entry.reflection}</div>
                      </div>
                    ` : ''}
                  </div>
                `).join('')}
              </div>
            ` : ''}

            ${Object.values(icantResponses).some(v => v && v.trim()) ? `
              <div class="section">
                <h2 class="section-title">🚧 Current I CAN'T Barriers</h2>
                ${Object.entries(icantResponses).filter(([_, value]) => value && value.trim()).map(([type, response]) => `
                  <div class="icant-section">
                    <div class="icant-title">${type}</div>
                    <div class="icant-response">"${response}"</div>
                  </div>
                `).join('')}
              </div>
            ` : ''}

            <div class="footer">
              <p>${PDF_BRANDING.companyName} • ${PDF_BRANDING.appName}</p>
              <p>${PDF_BRANDING.website}</p>
            </div>
          </div>
        </body>
        </html>
      `;

      openPrintableContent(htmlContent, { title: "Leader Clarity & Self-Care Journal" });
      
      toast({
        title: "PDF Ready",
        description: "Your journal export is ready for printing or saving.",
      });
    } catch (error) {
      console.error("Error exporting PDF:", error);
      toast({
        title: "Export Failed",
        description: "There was an error generating your PDF. Please try again.",
        variant: "destructive",
      });
    } finally {
      setExporting(false);
    }
  };

  return (
    <Button onClick={handleExport} disabled={exporting} variant="outline" className="gap-2">
      {exporting ? (
        <Loader2 className="w-4 h-4 animate-spin" />
      ) : (
        <FileDown className="w-4 h-4" />
      )}
      Export Journal PDF
    </Button>
  );
}
