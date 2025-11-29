import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { Download, FileText, Target, Wrench, ShieldCheck, CheckCircle2 } from "lucide-react";
import fdcLogo from "@/assets/fdc-logo.png";

interface POCTemplatePDFProps {
  onClose?: () => void;
}

export function POCTemplatePDF({ onClose }: POCTemplatePDFProps) {
  const printRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    const printContent = printRef.current;
    if (!printContent) return;

    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Plan of Correction Template - Compliance Compass</title>
          <style>
            @page {
              size: letter;
              margin: 0.5in;
            }
            * {
              margin: 0;
              padding: 0;
              box-sizing: border-box;
            }
            body {
              font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
              font-size: 11pt;
              line-height: 1.4;
              color: #1a1a2e;
              background: white;
            }
            .header {
              display: flex;
              justify-content: space-between;
              align-items: center;
              padding-bottom: 15px;
              border-bottom: 3px solid #1e3a5f;
              margin-bottom: 20px;
            }
            .logo-section {
              display: flex;
              align-items: center;
              gap: 15px;
            }
            .logo {
              width: 60px;
              height: auto;
            }
            .company-info h1 {
              font-size: 16pt;
              color: #1e3a5f;
              font-weight: 700;
              margin-bottom: 2px;
            }
            .company-info p {
              font-size: 10pt;
              color: #f59e0b;
              font-weight: 600;
            }
            .doc-title {
              text-align: right;
            }
            .doc-title h2 {
              font-size: 14pt;
              color: #1e3a5f;
              margin-bottom: 4px;
            }
            .doc-title p {
              font-size: 9pt;
              color: #666;
            }
            .framework-box {
              background: linear-gradient(135deg, #f0f7ff 0%, #fff7ed 100%);
              border: 1px solid #1e3a5f;
              border-radius: 8px;
              padding: 15px;
              margin-bottom: 20px;
            }
            .framework-title {
              font-size: 12pt;
              font-weight: 700;
              color: #1e3a5f;
              margin-bottom: 10px;
              display: flex;
              align-items: center;
              gap: 8px;
            }
            .framework-grid {
              display: grid;
              grid-template-columns: repeat(3, 1fr);
              gap: 12px;
            }
            .framework-item {
              background: white;
              border-radius: 6px;
              padding: 12px;
              border-left: 4px solid #1e3a5f;
            }
            .framework-item.plan { border-left-color: #1e3a5f; }
            .framework-item.impl { border-left-color: #f59e0b; }
            .framework-item.proof { border-left-color: #22c55e; }
            .framework-item h3 {
              font-size: 11pt;
              font-weight: 700;
              margin-bottom: 4px;
            }
            .framework-item.plan h3 { color: #1e3a5f; }
            .framework-item.impl h3 { color: #f59e0b; }
            .framework-item.proof h3 { color: #22c55e; }
            .framework-item p {
              font-size: 9pt;
              color: #666;
            }
            .section {
              margin-bottom: 18px;
              page-break-inside: avoid;
            }
            .section-header {
              background: #1e3a5f;
              color: white;
              padding: 8px 12px;
              font-size: 11pt;
              font-weight: 700;
              border-radius: 4px 4px 0 0;
              display: flex;
              align-items: center;
              gap: 8px;
            }
            .section-content {
              border: 1px solid #ddd;
              border-top: none;
              padding: 12px;
              border-radius: 0 0 4px 4px;
            }
            .field-group {
              margin-bottom: 12px;
            }
            .field-label {
              font-size: 10pt;
              font-weight: 600;
              color: #1e3a5f;
              margin-bottom: 4px;
            }
            .field-input {
              border: 1px solid #ccc;
              border-radius: 4px;
              padding: 8px;
              min-height: 24px;
              background: #fafafa;
            }
            .field-input.large {
              min-height: 60px;
            }
            .field-input.xl {
              min-height: 80px;
            }
            .inline-fields {
              display: grid;
              grid-template-columns: repeat(2, 1fr);
              gap: 12px;
            }
            .checkbox-list {
              display: flex;
              flex-direction: column;
              gap: 6px;
            }
            .checkbox-item {
              display: flex;
              align-items: flex-start;
              gap: 8px;
              font-size: 10pt;
            }
            .checkbox {
              width: 14px;
              height: 14px;
              border: 1px solid #666;
              border-radius: 2px;
              flex-shrink: 0;
              margin-top: 2px;
            }
            .tips-box {
              background: #fff7ed;
              border: 1px solid #f59e0b;
              border-radius: 6px;
              padding: 12px;
              margin-top: 15px;
            }
            .tips-title {
              font-size: 10pt;
              font-weight: 700;
              color: #f59e0b;
              margin-bottom: 8px;
            }
            .tips-list {
              font-size: 9pt;
              color: #666;
            }
            .tips-list li {
              margin-bottom: 3px;
              margin-left: 15px;
            }
            .signature-section {
              margin-top: 20px;
              page-break-inside: avoid;
            }
            .signature-grid {
              display: grid;
              grid-template-columns: repeat(2, 1fr);
              gap: 15px;
            }
            .signature-box {
              border-bottom: 1px solid #333;
              padding-bottom: 5px;
              margin-bottom: 5px;
            }
            .signature-label {
              font-size: 9pt;
              color: #666;
            }
            .footer {
              margin-top: 25px;
              padding-top: 10px;
              border-top: 2px solid #1e3a5f;
              display: flex;
              justify-content: space-between;
              font-size: 8pt;
              color: #666;
            }
            .footer-brand {
              color: #1e3a5f;
              font-weight: 600;
            }
            .icon {
              display: inline-block;
              width: 16px;
              height: 16px;
              vertical-align: middle;
            }
            @media print {
              body { print-color-adjust: exact; -webkit-print-color-adjust: exact; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="logo-section">
              <img src="${fdcLogo}" class="logo" alt="FDC Logo" />
              <div class="company-info">
                <h1>Focused Driven Compliance Advisors, LLC</h1>
                <p>Compliance Compass App</p>
              </div>
            </div>
            <div class="doc-title">
              <h2>Plan of Correction Template</h2>
              <p>Ohio DODD Provider Compliance</p>
            </div>
          </div>

          <div class="framework-box">
            <div class="framework-title">
              <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="#1e3a5f" stroke-width="2">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                <polyline points="14 2 14 8 20 8"></polyline>
                <line x1="16" y1="13" x2="8" y2="13"></line>
                <line x1="16" y1="17" x2="8" y2="17"></line>
                <polyline points="10 9 9 9 8 9"></polyline>
              </svg>
              The P.I.P. Framework
            </div>
            <div class="framework-grid">
              <div class="framework-item plan">
                <h3>📋 PLAN</h3>
                <p>What will you do? Identify root cause, define actions, set goals.</p>
              </div>
              <div class="framework-item impl">
                <h3>🔧 IMPLEMENTATION</h3>
                <p>How will you do it? Assign parties, set dates, execute steps.</p>
              </div>
              <div class="framework-item proof">
                <h3>✅ PROOF</h3>
                <p>How will you verify? Define method, collect evidence, monitor.</p>
              </div>
            </div>
          </div>

          <div class="section">
            <div class="section-header">
              <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="12" y1="8" x2="12" y2="12"></line>
                <line x1="12" y1="16" x2="12.01" y2="16"></line>
              </svg>
              SECTION 1: CITATION IDENTIFICATION
            </div>
            <div class="section-content">
              <div class="inline-fields">
                <div class="field-group">
                  <div class="field-label">Citation Number</div>
                  <div class="field-input"></div>
                </div>
                <div class="field-group">
                  <div class="field-label">Date of Survey</div>
                  <div class="field-input"></div>
                </div>
              </div>
              <div class="inline-fields">
                <div class="field-group">
                  <div class="field-label">Surveyor Name</div>
                  <div class="field-input"></div>
                </div>
                <div class="field-group">
                  <div class="field-label">Citation Category</div>
                  <div class="field-input"></div>
                </div>
              </div>
              <div class="field-group">
                <div class="field-label">Citation Description (copy exact language from survey report)</div>
                <div class="field-input xl"></div>
              </div>
            </div>
          </div>

          <div class="section">
            <div class="section-header" style="background: #1e3a5f;">
              <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2">
                <circle cx="12" cy="12" r="10"></circle>
                <circle cx="12" cy="12" r="6"></circle>
                <circle cx="12" cy="12" r="2"></circle>
              </svg>
              SECTION 2: PLAN - What will you do?
            </div>
            <div class="section-content">
              <div class="field-group">
                <div class="field-label">Root Cause Analysis (Why did this deficiency occur?)</div>
                <div class="field-input xl"></div>
              </div>
              <div class="field-group">
                <div class="field-label">Immediate Action (within 24-48 hours)</div>
                <div class="field-input large"></div>
              </div>
              <div class="field-group">
                <div class="field-label">Short-term Correction (within 30 days)</div>
                <div class="field-input large"></div>
              </div>
              <div class="field-group">
                <div class="field-label">Long-term Prevention (ongoing)</div>
                <div class="field-input large"></div>
              </div>
            </div>
          </div>

          <div class="section">
            <div class="section-header" style="background: #b45309;">
              <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2">
                <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"></path>
              </svg>
              SECTION 3: IMPLEMENTATION - How will you do it?
            </div>
            <div class="section-content">
              <div class="inline-fields">
                <div class="field-group">
                  <div class="field-label">Responsible Party (Name & Title)</div>
                  <div class="field-input"></div>
                </div>
                <div class="field-group">
                  <div class="field-label">Target Completion Date</div>
                  <div class="field-input"></div>
                </div>
              </div>
              <div class="field-group">
                <div class="field-label">Implementation Steps</div>
                <div class="checkbox-list">
                  <div class="checkbox-item"><div class="checkbox"></div> Step 1: __________________ Due: __________</div>
                  <div class="checkbox-item"><div class="checkbox"></div> Step 2: __________________ Due: __________</div>
                  <div class="checkbox-item"><div class="checkbox"></div> Step 3: __________________ Due: __________</div>
                  <div class="checkbox-item"><div class="checkbox"></div> Step 4: __________________ Due: __________</div>
                </div>
              </div>
              <div class="field-group">
                <div class="field-label">Training Requirements (Who, What, When)</div>
                <div class="field-input large"></div>
              </div>
            </div>
          </div>

          <div class="section">
            <div class="section-header" style="background: #16a34a;">
              <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
                <polyline points="9 12 12 15 15 10"></polyline>
              </svg>
              SECTION 4: PROOF/VALIDATION - How will you verify?
            </div>
            <div class="section-content">
              <div class="field-group">
                <div class="field-label">Verification Method</div>
                <div class="field-input large"></div>
              </div>
              <div class="inline-fields">
                <div class="field-group">
                  <div class="field-label">Monitoring Frequency</div>
                  <div class="field-input"></div>
                </div>
                <div class="field-group">
                  <div class="field-label">Monitoring Responsible Party</div>
                  <div class="field-input"></div>
                </div>
              </div>
              <div class="field-group">
                <div class="field-label">Evidence to Collect</div>
                <div class="checkbox-list">
                  <div class="checkbox-item"><div class="checkbox"></div> Updated policies/procedures (dated)</div>
                  <div class="checkbox-item"><div class="checkbox"></div> Training sign-in sheets</div>
                  <div class="checkbox-item"><div class="checkbox"></div> Audit results/checklists</div>
                  <div class="checkbox-item"><div class="checkbox"></div> Staff competency assessments</div>
                  <div class="checkbox-item"><div class="checkbox"></div> Corrected documentation samples</div>
                </div>
              </div>
            </div>
          </div>

          <div class="signature-section">
            <div class="section-header">
              <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2">
                <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"></path>
              </svg>
              SECTION 5: SIGNATURES
            </div>
            <div class="section-content">
              <div class="signature-grid">
                <div>
                  <div class="signature-box"></div>
                  <div class="signature-label">Prepared by (Signature & Date)</div>
                  <div class="field-group" style="margin-top: 8px;">
                    <div class="field-label">Title</div>
                    <div class="field-input"></div>
                  </div>
                </div>
                <div>
                  <div class="signature-box"></div>
                  <div class="signature-label">Reviewed by (Signature & Date)</div>
                  <div class="field-group" style="margin-top: 8px;">
                    <div class="field-label">Title</div>
                    <div class="field-input"></div>
                  </div>
                </div>
              </div>
              <div style="margin-top: 15px;">
                <div class="signature-box"></div>
                <div class="signature-label">Agency Administrator Approval (Signature & Date)</div>
              </div>
            </div>
          </div>

          <div class="tips-box">
            <div class="tips-title">💡 Tips for Success</div>
            <ol class="tips-list">
              <li>Be specific - vague responses get rejected</li>
              <li>Address the root cause, not just the symptom</li>
              <li>Include realistic timelines</li>
              <li>Name specific responsible parties</li>
              <li>Describe measurable outcomes</li>
              <li>Keep copies of all evidence</li>
            </ol>
          </div>

          <div class="footer">
            <span class="footer-brand">Focused Driven Compliance Advisors, LLC | Compliance Compass App</span>
            <span>Generated: ${new Date().toLocaleDateString()}</span>
          </div>
        </body>
      </html>
    `);

    printWindow.document.close();
    printWindow.focus();
    
    // Wait for images to load then print
    setTimeout(() => {
      printWindow.print();
    }, 500);
  };

  return (
    <div className="space-y-4">
      <Button onClick={handlePrint} className="gap-2">
        <Download className="h-4 w-4" />
        Download Professional PDF Template
      </Button>
    </div>
  );
}
