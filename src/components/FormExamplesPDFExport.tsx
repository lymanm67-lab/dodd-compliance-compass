import { Button } from "@/components/ui/button";
import { FileDown, Loader2 } from "lucide-react";
import { useState } from "react";
import { PDF_BRANDING } from "@/lib/pdfBranding";
import { openPrintableContent } from "@/lib/pdfExportUtils";
import { toast } from "@/hooks/use-toast";

interface FormExample {
  title: string;
  scenario: string;
  keyFields: { field: string; value: string }[];
  tips: string[];
}

interface FormExamplesPDFExportProps {
  examples: Record<string, FormExample[]>;
  selectedCategory?: string;
}

export function FormExamplesPDFExport({ examples, selectedCategory }: FormExamplesPDFExportProps) {
  const [isGenerating, setIsGenerating] = useState(false);

  const generatePDF = () => {
    setIsGenerating(true);

    try {
      const categoriesToExport = selectedCategory 
        ? { [selectedCategory]: examples[selectedCategory] || [] }
        : examples;

      const generateCategorySection = (category: string, categoryExamples: FormExample[]) => {
        if (!categoryExamples || categoryExamples.length === 0) return "";
        
        const examplesHtml = categoryExamples.map(example => `
          <div class="example-card">
            <div class="example-title">${example.title}</div>
            <div class="scenario">${example.scenario}</div>
            <table class="fields-table">
              <thead>
                <tr>
                  <th>Field</th>
                  <th>Example Value</th>
                </tr>
              </thead>
              <tbody>
                ${example.keyFields.map(field => `
                  <tr>
                    <td>${field.field}</td>
                    <td>${field.value}</td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
            <div class="tips-section">
              <div class="tips-header">Pro Tips for Audit Readiness</div>
              <ul class="tips-list">
                ${example.tips.map(tip => `<li>${tip}</li>`).join("")}
              </ul>
            </div>
          </div>
        `).join("");

        return `
          <div class="category-section">
            <div class="category-header">${category}</div>
            ${examplesHtml}
          </div>
        `;
      };

      const categorySections = Object.entries(categoriesToExport)
        .map(([category, catExamples]) => generateCategorySection(category, catExamples))
        .join("");

      const htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <title>DODD Completed Form Examples - Reference Guide</title>
          <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body { 
              font-family: 'Segoe UI', Arial, sans-serif; 
              padding: 0.5in;
              color: #1a1a1a;
              line-height: 1.4;
            }
            
            .header {
              display: flex;
              justify-content: space-between;
              align-items: center;
              border-bottom: 3px solid ${PDF_BRANDING.primaryColor};
              padding-bottom: 15px;
              margin-bottom: 20px;
            }
            
            .header-left h1 {
              color: ${PDF_BRANDING.primaryColor};
              font-size: 20px;
              margin-bottom: 4px;
            }
            
            .header-left p {
              color: #666;
              font-size: 12px;
            }
            
            .header-right {
              text-align: right;
            }
            
            .header-right .company {
              font-weight: bold;
              color: ${PDF_BRANDING.primaryColor};
              font-size: 14px;
            }
            
            .header-right .date {
              font-size: 11px;
              color: #666;
            }
            
            .category-section {
              margin-bottom: 25px;
              page-break-inside: avoid;
            }
            
            .category-header {
              background: linear-gradient(135deg, ${PDF_BRANDING.primaryColor} 0%, ${PDF_BRANDING.accentColor} 100%);
              color: white;
              padding: 10px 15px;
              border-radius: 6px 6px 0 0;
              font-size: 14px;
              font-weight: bold;
            }
            
            .example-card {
              border: 1px solid #e0e0e0;
              border-top: none;
              padding: 15px;
              background: #fafafa;
              margin-bottom: 15px;
            }
            
            .example-card:last-child {
              border-radius: 0 0 6px 6px;
            }
            
            .example-title {
              font-weight: bold;
              color: ${PDF_BRANDING.primaryColor};
              font-size: 13px;
              margin-bottom: 8px;
            }
            
            .scenario {
              background: white;
              border-left: 3px solid ${PDF_BRANDING.accentColor};
              padding: 8px 12px;
              margin-bottom: 12px;
              font-size: 11px;
              font-style: italic;
              color: #444;
            }
            
            .fields-table {
              width: 100%;
              border-collapse: collapse;
              margin-bottom: 12px;
              font-size: 11px;
            }
            
            .fields-table th {
              text-align: left;
              background: #f0f4f8;
              padding: 6px 10px;
              border: 1px solid #ddd;
              font-weight: 600;
              color: ${PDF_BRANDING.primaryColor};
            }
            
            .fields-table td {
              padding: 6px 10px;
              border: 1px solid #ddd;
              background: white;
            }
            
            .fields-table td:first-child {
              font-weight: 500;
              width: 35%;
            }
            
            .tips-section {
              background: #e8f5e9;
              border-radius: 4px;
              padding: 10px;
            }
            
            .tips-header {
              font-weight: bold;
              color: #2e7d32;
              font-size: 11px;
              margin-bottom: 6px;
            }
            
            .tips-list {
              list-style: none;
              font-size: 10px;
              color: #1b5e20;
            }
            
            .tips-list li {
              padding: 3px 0;
              padding-left: 15px;
              position: relative;
            }
            
            .tips-list li::before {
              content: "✓";
              position: absolute;
              left: 0;
              color: #4caf50;
            }
            
            .footer {
              margin-top: 30px;
              padding-top: 15px;
              border-top: 1px solid #ddd;
              text-align: center;
              font-size: 10px;
              color: #666;
            }
            
            .footer a {
              color: ${PDF_BRANDING.primaryColor};
              text-decoration: none;
            }
            
            .disclaimer {
              background: #fff3cd;
              border: 1px solid #ffc107;
              border-radius: 4px;
              padding: 10px;
              margin-bottom: 20px;
              font-size: 10px;
              color: #856404;
            }
            
            @media print {
              body { padding: 0.25in; }
              .category-section { page-break-inside: avoid; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="header-left">
              <h1>DODD Completed Form Examples</h1>
              <p>Reference Guide for Ohio DD Providers</p>
            </div>
            <div class="header-right">
              <div class="company">${PDF_BRANDING.companyName}</div>
              <div class="date">Generated: ${new Date().toLocaleDateString()}</div>
            </div>
          </div>
          
          <div class="disclaimer">
            <strong>Important:</strong> These examples are for educational purposes only. 
            Always refer to official DODD guidelines and use the most current forms from dodd.ohio.gov.
            Adapt examples to your specific situation and individual needs.
          </div>
          
          ${categorySections}
          
          <div class="footer">
            <p><strong>${PDF_BRANDING.companyName}</strong> | ${PDF_BRANDING.appName}</p>
            <p><a href="https://${PDF_BRANDING.website}">${PDF_BRANDING.website}</a></p>
            <p style="margin-top: 8px; font-style: italic;">
              Helping Ohio DD providers achieve compliance excellence through practical tools and guidance.
            </p>
          </div>
        </body>
        </html>
      `;

      openPrintableContent(htmlContent, {
        title: "DODD Form Examples",
        onError: (error) => {
          toast({ title: "Export failed", description: error, variant: "destructive" });
        },
      });

      toast({ title: "PDF Generated!", description: "Your form examples reference guide is ready to print." });
    } catch (error) {
      console.error("PDF generation error:", error);
      toast({ title: "Export failed", description: "Unable to generate PDF", variant: "destructive" });
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <Button onClick={generatePDF} disabled={isGenerating} variant="outline" size="sm" className="gap-2">
      {isGenerating ? (
        <Loader2 className="w-4 h-4 animate-spin" />
      ) : (
        <FileDown className="w-4 h-4" />
      )}
      Export Examples PDF
    </Button>
  );
}
