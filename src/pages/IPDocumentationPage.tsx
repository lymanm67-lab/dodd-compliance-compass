import { Layout } from "@/components/Layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Shield, 
  FileText, 
  Scale, 
  BookOpen, 
  Download,
  CheckCircle2,
  AlertTriangle,
  Lock,
  Globe,
  Briefcase,
} from "lucide-react";
import { PDF_BRANDING } from "@/lib/pdfBranding";

const currentYear = new Date().getFullYear();

const intellectualPropertyItems = [
  {
    name: "Compliance Compass App™",
    type: "Trademark",
    status: "Active",
    registrationNumber: "Pending Registration",
    category: "Software Application",
    description: "The primary application name and brand identity for the compliance management platform.",
    protectionScope: "United States",
    filingDate: "2024",
  },
  {
    name: "I CAN'T™ Barrier Assessment Framework",
    type: "Trademark",
    status: "Active",
    registrationNumber: "Pending Registration",
    category: "Methodology",
    description: "Proprietary framework for identifying barriers: Inaction, Cost, Authority, Need, Trust.",
    protectionScope: "United States",
    filingDate: "2024",
  },
  {
    name: "I WILL™ Action Framework",
    type: "Trademark",
    status: "Active",
    registrationNumber: "Pending Registration",
    category: "Methodology",
    description: "Action-oriented framework: Intention, Worthiness, Integrity, Learning, Leverage.",
    protectionScope: "United States",
    filingDate: "2024",
  },
  {
    name: "Bridge to Action™ Methodology",
    type: "Trademark",
    status: "Active",
    registrationNumber: "Pending Registration",
    category: "Methodology",
    description: "The connecting methodology that transforms I CAN'T barriers into I WILL actions.",
    protectionScope: "United States",
    filingDate: "2024",
  },
  {
    name: "SCALE Effect™ Blueprint",
    type: "Trademark",
    status: "Active",
    registrationNumber: "Pending Registration",
    category: "Framework",
    description: "Comprehensive compliance assessment framework: Structure, Culture, Administration, Leadership, Environment.",
    protectionScope: "United States",
    filingDate: "2024",
  },
  {
    name: "SERVE™ Values Framework",
    type: "Trademark",
    status: "Active",
    registrationNumber: "Pending Registration",
    category: "Framework",
    description: "Core values framework for leadership and organizational culture development.",
    protectionScope: "United States",
    filingDate: "2024",
  },
];

const copyrightedMaterials = [
  {
    title: "Compliance Compass App Software",
    type: "Software",
    year: currentYear,
    description: "All source code, user interfaces, and functionality",
  },
  {
    title: "Training Materials & Content",
    type: "Educational Content",
    year: currentYear,
    description: "All training modules, videos, and educational resources",
  },
  {
    title: "Assessment Tools & Questionnaires",
    type: "Assessment Instruments",
    year: currentYear,
    description: "All compliance assessment tools and scoring systems",
  },
  {
    title: "Documentation & Guides",
    type: "Written Works",
    year: currentYear,
    description: "User guides, implementation guides, and support documentation",
  },
  {
    title: "Visual Assets & Branding",
    type: "Graphic Works",
    year: currentYear,
    description: "Logos, icons, illustrations, and design elements",
  },
];

export function IPDocumentationPage() {
  const generateIPReport = () => {
    const content = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Intellectual Property Documentation - ${PDF_BRANDING.companyName}</title>
        <style>
          * { box-sizing: border-box; margin: 0; padding: 0; }
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 800px; margin: 0 auto; padding: 40px; color: #333; }
          .watermark { position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%) rotate(-30deg); font-size: 48px; color: rgba(30, 58, 95, 0.08); pointer-events: none; white-space: nowrap; z-index: -1; }
          .header { text-align: center; margin-bottom: 30px; padding-bottom: 20px; border-bottom: 3px solid ${PDF_BRANDING.primaryColor}; }
          .header h1 { color: ${PDF_BRANDING.primaryColor}; font-size: 24px; }
          .header p { color: #666; margin-top: 5px; }
          .section { margin: 25px 0; }
          .section h2 { color: ${PDF_BRANDING.primaryColor}; font-size: 18px; margin-bottom: 15px; padding-bottom: 5px; border-bottom: 1px solid #ddd; }
          .item { background: #f9fafb; padding: 15px; border-radius: 8px; margin-bottom: 12px; border-left: 4px solid ${PDF_BRANDING.primaryColor}; }
          .item h3 { color: #1f2937; font-size: 14px; margin-bottom: 5px; }
          .item p { font-size: 12px; color: #666; margin: 3px 0; }
          .badge { display: inline-block; padding: 2px 8px; border-radius: 4px; font-size: 10px; font-weight: 600; }
          .badge-active { background: #dcfce7; color: #166534; }
          .footer { margin-top: 40px; padding-top: 20px; border-top: 2px solid ${PDF_BRANDING.primaryColor}; font-size: 10px; color: #666; }
          @media print { .watermark { position: fixed; } }
        </style>
      </head>
      <body>
        <div class="watermark">PROPRIETARY & CONFIDENTIAL</div>
        <div class="header">
          <h1>${PDF_BRANDING.companyName}</h1>
          <p>Intellectual Property Documentation</p>
          <p style="font-size: 12px; margin-top: 10px;">Generated: ${new Date().toLocaleDateString()}</p>
        </div>
        
        <div class="section">
          <h2>Registered Trademarks</h2>
          ${intellectualPropertyItems.map(item => `
            <div class="item">
              <h3>${item.name}</h3>
              <p><strong>Type:</strong> ${item.type} | <strong>Category:</strong> ${item.category}</p>
              <p><strong>Status:</strong> <span class="badge badge-active">${item.status}</span></p>
              <p>${item.description}</p>
            </div>
          `).join('')}
        </div>

        <div class="section">
          <h2>Copyrighted Materials</h2>
          ${copyrightedMaterials.map(item => `
            <div class="item">
              <h3>${item.title}</h3>
              <p><strong>Type:</strong> ${item.type} | <strong>Year:</strong> © ${item.year}</p>
              <p>${item.description}</p>
            </div>
          `).join('')}
        </div>

        <div class="footer">
          <p><strong>${PDF_BRANDING.copyrightNotice}</strong></p>
          <p style="margin-top: 10px;">${PDF_BRANDING.trademarkNotice}</p>
          <p style="margin-top: 10px;">${PDF_BRANDING.proprietaryNotice}</p>
        </div>
      </body>
      </html>
    `;

    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(content);
      printWindow.document.close();
      printWindow.onload = () => printWindow.print();
    }
  };

  return (
    <Layout>
      <div className="py-8 px-4">
        <div className="container mx-auto max-w-5xl">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center">
                <Scale className="h-6 w-6 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-3xl font-display font-bold text-foreground">
                  Intellectual Property Documentation
                </h1>
                <p className="text-muted-foreground">
                  Proprietary assets of {PDF_BRANDING.companyName}
                </p>
              </div>
            </div>
            <Button onClick={generateIPReport} className="gap-2">
              <Download className="h-4 w-4" />
              Export Report
            </Button>
          </div>

          {/* Overview Card */}
          <Card className="mb-8 bg-gradient-to-r from-primary/5 to-amber-500/5 border-primary/20">
            <CardContent className="py-6">
              <div className="flex items-start gap-4">
                <Shield className="h-8 w-8 text-primary flex-shrink-0" />
                <div>
                  <h2 className="text-lg font-semibold mb-2">Protected Intellectual Property</h2>
                  <p className="text-muted-foreground text-sm">
                    {PDF_BRANDING.proprietaryNotice}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-3xl font-bold text-primary">{intellectualPropertyItems.length}</div>
                <p className="text-sm text-muted-foreground">Trademarks</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-3xl font-bold text-green-600">{copyrightedMaterials.length}</div>
                <p className="text-sm text-muted-foreground">Copyrights</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-3xl font-bold text-amber-600">6</div>
                <p className="text-sm text-muted-foreground">Frameworks</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-3xl font-bold text-blue-600">US</div>
                <p className="text-sm text-muted-foreground">Protection Scope</p>
              </CardContent>
            </Card>
          </div>

          {/* Trademarks Section */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-primary" />
                Registered Trademarks
              </CardTitle>
              <CardDescription>
                Proprietary methodologies and frameworks protected under trademark law
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4">
                {intellectualPropertyItems.map((item, index) => (
                  <div key={index} className="p-4 border rounded-lg bg-card hover:bg-muted/50 transition-colors">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h3 className="font-semibold flex items-center gap-2">
                          <Lock className="h-4 w-4 text-primary" />
                          {item.name}
                        </h3>
                        <p className="text-sm text-muted-foreground mt-1">{item.description}</p>
                      </div>
                      <Badge variant="outline" className="bg-green-500/10 text-green-700 border-green-200">
                        {item.status}
                      </Badge>
                    </div>
                    <div className="flex flex-wrap gap-2 mt-3 text-xs">
                      <Badge variant="secondary">{item.type}</Badge>
                      <Badge variant="secondary">{item.category}</Badge>
                      <Badge variant="outline" className="gap-1">
                        <Globe className="h-3 w-3" />
                        {item.protectionScope}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Copyrights Section */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-green-600" />
                Copyrighted Materials
              </CardTitle>
              <CardDescription>
                Original works protected under copyright law
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-4">
                {copyrightedMaterials.map((item, index) => (
                  <div key={index} className="p-4 border rounded-lg bg-card">
                    <div className="flex items-start gap-3">
                      <CheckCircle2 className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5" />
                      <div>
                        <h3 className="font-medium">{item.title}</h3>
                        <p className="text-sm text-muted-foreground">{item.description}</p>
                        <div className="flex gap-2 mt-2">
                          <Badge variant="outline" className="text-xs">
                            {item.type}
                          </Badge>
                          <Badge variant="outline" className="text-xs">
                            © {item.year}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Legal Notice */}
          <Card className="bg-amber-500/5 border-amber-500/20">
            <CardContent className="py-6">
              <div className="flex items-start gap-4">
                <AlertTriangle className="h-6 w-6 text-amber-600 flex-shrink-0" />
                <div>
                  <h3 className="font-semibold mb-2">Legal Notice</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    {PDF_BRANDING.trademarkNotice}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {PDF_BRANDING.copyrightNotice}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}

export default IPDocumentationPage;
