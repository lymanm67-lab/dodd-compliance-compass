import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  CheckCircle2,
  XCircle,
  HelpCircle,
  Scale,
  Download,
  Users,
  DollarSign,
  Clock,
  Target,
  Building,
  FileText
} from "lucide-react";
import { PDF_BRANDING, getPDFHeaderStyles, getBase64Logo } from "@/lib/pdfBranding";

interface Program {
  id: string;
  name: string;
  agency: string;
  ageRange: string;
  maxFunding: string;
  startupTime: string;
  requirements: string[];
  services: string[];
  pros: string[];
  cons: string[];
  bestFor: string;
}

const PROGRAMS: Program[] = [
  {
    id: "bridges",
    name: "Bridges",
    agency: "ODJFS",
    ageRange: "18-21",
    maxFunding: "$2,500/mo",
    startupTime: "4-8 weeks",
    requirements: [
      "Contract with county PCSA",
      "Background checks for staff",
      "Trauma-informed care training",
      "24/7 on-call availability",
      "Case management capacity"
    ],
    services: [
      "Housing stipend",
      "Case management",
      "Life skills coaching",
      "Education support",
      "Employment assistance",
      "Health coordination"
    ],
    pros: [
      "Lower barrier to entry",
      "Strong county support",
      "Predictable funding",
      "Flexible service delivery"
    ],
    cons: [
      "Limited to foster alumni",
      "County-specific contracts",
      "Reporting requirements",
      "Youth must be in school/work"
    ],
    bestFor: "New providers with case management experience"
  },
  {
    id: "iloh",
    name: "ILOH",
    agency: "ODJFS",
    ageRange: "16-21",
    maxFunding: "$1,500/mo",
    startupTime: "6-10 weeks",
    requirements: [
      "ODJFS IL certification",
      "Youth development curriculum",
      "Outcome tracking systems",
      "Partnership with PCSA",
      "Training documentation"
    ],
    services: [
      "Life skills training",
      "Education scholarships",
      "Employment readiness",
      "Housing search help",
      "Financial literacy",
      "Mentorship"
    ],
    pros: [
      "Serves younger youth (16+)",
      "Focus on skills development",
      "Can layer with other programs",
      "Strong outcome metrics"
    ],
    cons: [
      "More training requirements",
      "Lower per-youth funding",
      "Complex documentation",
      "Youth must participate actively"
    ],
    bestFor: "Education-focused providers with structured programming"
  },
  {
    id: "ohtf",
    name: "Ohio Housing Trust Fund",
    agency: "OHFA",
    ageRange: "18-24",
    maxFunding: "Varies by grant",
    startupTime: "3-6 months",
    requirements: [
      "501(c)(3) or government entity",
      "Homeless services experience",
      "HQS housing standards",
      "Coordinated Entry participation",
      "HMIS data entry"
    ],
    services: [
      "Rental assistance",
      "Emergency housing",
      "Rapid rehousing",
      "Transitional housing",
      "Case management",
      "Housing navigation"
    ],
    pros: [
      "Serves broader population",
      "Higher age range (to 24)",
      "Capital funding available",
      "Less foster care restriction"
    ],
    cons: [
      "Competitive grant process",
      "Nonprofit status required",
      "Complex reporting",
      "Annual reapplication"
    ],
    bestFor: "Established nonprofits with housing focus"
  },
  {
    id: "passport",
    name: "PASSPORT",
    agency: "ODA/DODD",
    ageRange: "18-21",
    maxFunding: "$4,000/mo",
    startupTime: "2-4 months",
    requirements: [
      "DODD provider certification",
      "DD waiver experience",
      "Transition planning expertise",
      "Cross-system coordination",
      "Medical documentation capacity"
    ],
    services: [
      "Case management",
      "Home modifications",
      "Personal care",
      "Homemaker services",
      "Adult day services",
      "Transportation"
    ],
    pros: [
      "Highest funding potential",
      "Serves DD population",
      "Multiple service options",
      "Medicaid-funded"
    ],
    cons: [
      "Requires DD eligibility",
      "Complex assessment process",
      "DODD certification needed",
      "Higher staffing requirements"
    ],
    bestFor: "DD providers expanding to youth transition"
  },
  {
    id: "dodd-residential",
    name: "DODD Residential",
    agency: "DODD",
    ageRange: "18+",
    maxFunding: "$8,000+/mo",
    startupTime: "6-12 months",
    requirements: [
      "Full DODD certification",
      "Licensed residential facility",
      "24/7 staffing",
      "Fire/safety compliance",
      "ISP development capacity"
    ],
    services: [
      "Residential habilitation",
      "Personal care",
      "Supported living",
      "Day services",
      "Transportation",
      "Behavioral supports"
    ],
    pros: [
      "Highest revenue per person",
      "Stable long-term funding",
      "Comprehensive service scope",
      "Can specialize by need"
    ],
    cons: [
      "Significant startup costs",
      "Complex licensing",
      "24/7 staffing challenges",
      "Extensive regulations"
    ],
    bestFor: "Established providers with capital for facilities"
  }
];

const COMPARISON_CRITERIA = [
  { key: "ageRange", label: "Age Range", icon: Users },
  { key: "maxFunding", label: "Max Funding", icon: DollarSign },
  { key: "startupTime", label: "Time to Start", icon: Clock },
  { key: "agency", label: "Funding Agency", icon: Building }
];

export function YouthComparisonTool() {
  const [selectedPrograms, setSelectedPrograms] = useState<string[]>(["bridges", "iloh", "passport"]);

  const toggleProgram = (programId: string) => {
    setSelectedPrograms(prev => 
      prev.includes(programId)
        ? prev.filter(id => id !== programId)
        : [...prev, programId]
    );
  };

  const selectedProgramData = PROGRAMS.filter(p => selectedPrograms.includes(p.id));

  const exportComparison = async () => {
    const logoBase64 = await getBase64Logo();
    
    const programRows = selectedProgramData.map(p => `
      <tr>
        <td><strong>${p.name}</strong></td>
        <td>${p.agency}</td>
        <td>${p.ageRange}</td>
        <td>${p.maxFunding}</td>
        <td>${p.startupTime}</td>
      </tr>
    `).join("");

    const requirementsSection = selectedProgramData.map(p => `
      <div class="program-section">
        <h3>${p.name} Requirements</h3>
        <ul>${p.requirements.map(r => `<li>${r}</li>`).join("")}</ul>
      </div>
    `).join("");

    const printContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Youth Program Comparison</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 40px; max-width: 1000px; margin: 0 auto; }
          ${getPDFHeaderStyles()}
          table { width: 100%; border-collapse: collapse; margin: 20px 0; }
          th, td { border: 1px solid #ddd; padding: 10px; text-align: left; }
          th { background-color: ${PDF_BRANDING.primaryColor}; color: white; }
          tr:nth-child(even) { background-color: #f9f9f9; }
          .program-section { margin: 20px 0; padding: 15px; border: 1px solid #ddd; border-radius: 8px; }
          .program-section h3 { color: ${PDF_BRANDING.primaryColor}; margin-top: 0; }
          ul { margin: 10px 0; padding-left: 20px; }
          li { margin: 5px 0; }
          @media print { body { padding: 20px; } }
        </style>
      </head>
      <body>
        <div class="pdf-header">
          <div class="header-left">
            ${logoBase64 ? `<img src="${logoBase64}" class="logo" alt="FDC Logo" />` : ""}
            <div class="company-info">
              <h1>${PDF_BRANDING.companyName}</h1>
              <p class="app-name">${PDF_BRANDING.appName}</p>
            </div>
          </div>
          <div class="header-right">
            <h2>Youth Program Comparison</h2>
            <p>${new Date().toLocaleDateString()}</p>
          </div>
        </div>

        <h2>Program Overview</h2>
        <table>
          <tr>
            <th>Program</th>
            <th>Agency</th>
            <th>Age Range</th>
            <th>Max Funding</th>
            <th>Startup Time</th>
          </tr>
          ${programRows}
        </table>

        <h2>Requirements by Program</h2>
        ${requirementsSection}

        <div class="pdf-footer">
          <div class="footer-legal">
            <span class="footer-brand">${PDF_BRANDING.companyName} | ${PDF_BRANDING.appName}</span>
          </div>
          <span class="footer-date">Generated: ${new Date().toLocaleDateString()}</span>
        </div>
      </body>
      </html>
    `;

    const printWindow = window.open("", "_blank");
    if (printWindow) {
      printWindow.document.write(printContent);
      printWindow.document.close();
      printWindow.print();
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2 mb-2">
          <Scale className="h-5 w-5 text-primary" />
          <Badge variant="secondary">Comparison Tool</Badge>
        </div>
        <CardTitle>Youth Program Comparison</CardTitle>
        <CardDescription>
          Compare Bridges, ILOH, Housing Trust Fund, PASSPORT, and DODD programs side-by-side
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Program Selection */}
        <div>
          <h3 className="font-semibold mb-3">Select Programs to Compare:</h3>
          <div className="flex flex-wrap gap-3">
            {PROGRAMS.map((program) => (
              <div
                key={program.id}
                className={`flex items-center gap-2 p-3 rounded-lg border cursor-pointer transition-colors ${
                  selectedPrograms.includes(program.id)
                    ? "bg-primary/10 border-primary"
                    : "hover:bg-muted/50"
                }`}
                onClick={() => toggleProgram(program.id)}
              >
                <Checkbox 
                  checked={selectedPrograms.includes(program.id)}
                  onCheckedChange={() => toggleProgram(program.id)}
                />
                <div>
                  <span className="font-medium">{program.name}</span>
                  <span className="text-xs text-muted-foreground ml-2">({program.agency})</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {selectedProgramData.length > 0 ? (
          <>
            {/* Quick Comparison Table */}
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-40">Criteria</TableHead>
                    {selectedProgramData.map((p) => (
                      <TableHead key={p.id} className="text-center">{p.name}</TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {COMPARISON_CRITERIA.map((criteria) => (
                    <TableRow key={criteria.key}>
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2">
                          <criteria.icon className="h-4 w-4 text-primary" />
                          {criteria.label}
                        </div>
                      </TableCell>
                      {selectedProgramData.map((p) => (
                        <TableCell key={p.id} className="text-center">
                          {p[criteria.key as keyof Program] as string}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))}
                  <TableRow>
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2">
                        <Target className="h-4 w-4 text-primary" />
                        Best For
                      </div>
                    </TableCell>
                    {selectedProgramData.map((p) => (
                      <TableCell key={p.id} className="text-center text-sm text-muted-foreground">
                        {p.bestFor}
                      </TableCell>
                    ))}
                  </TableRow>
                </TableBody>
              </Table>
            </div>

            {/* Detailed Comparison */}
            <div className="grid gap-6">
              {/* Requirements */}
              <div>
                <h3 className="font-semibold mb-3 flex items-center gap-2">
                  <FileText className="h-4 w-4 text-primary" />
                  Requirements
                </h3>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {selectedProgramData.map((program) => (
                    <Card key={program.id} className="bg-muted/30">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-base">{program.name}</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <ul className="space-y-1">
                          {program.requirements.map((req, i) => (
                            <li key={i} className="flex items-start gap-2 text-sm">
                              <CheckCircle2 className="h-4 w-4 text-[hsl(var(--traffic-green))] shrink-0 mt-0.5" />
                              <span className="text-muted-foreground">{req}</span>
                            </li>
                          ))}
                        </ul>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>

              {/* Services */}
              <div>
                <h3 className="font-semibold mb-3 flex items-center gap-2">
                  <Users className="h-4 w-4 text-primary" />
                  Services Covered
                </h3>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {selectedProgramData.map((program) => (
                    <Card key={program.id} className="bg-muted/30">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-base">{program.name}</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="flex flex-wrap gap-1">
                          {program.services.map((service, i) => (
                            <Badge key={i} variant="secondary" className="text-xs">
                              {service}
                            </Badge>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>

              {/* Pros & Cons */}
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-semibold mb-3 text-[hsl(var(--traffic-green))]">Advantages</h3>
                  {selectedProgramData.map((program) => (
                    <div key={program.id} className="mb-4">
                      <h4 className="font-medium text-sm mb-2">{program.name}</h4>
                      <ul className="space-y-1">
                        {program.pros.map((pro, i) => (
                          <li key={i} className="flex items-start gap-2 text-sm">
                            <CheckCircle2 className="h-4 w-4 text-[hsl(var(--traffic-green))] shrink-0 mt-0.5" />
                            <span className="text-muted-foreground">{pro}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
                <div>
                  <h3 className="font-semibold mb-3 text-amber-500">Considerations</h3>
                  {selectedProgramData.map((program) => (
                    <div key={program.id} className="mb-4">
                      <h4 className="font-medium text-sm mb-2">{program.name}</h4>
                      <ul className="space-y-1">
                        {program.cons.map((con, i) => (
                          <li key={i} className="flex items-start gap-2 text-sm">
                            <HelpCircle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
                            <span className="text-muted-foreground">{con}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <Button onClick={exportComparison} className="w-full gap-2">
              <Download className="h-4 w-4" />
              Export Comparison as PDF
            </Button>
          </>
        ) : (
          <Card className="bg-muted/30">
            <CardContent className="py-8 text-center">
              <Scale className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="font-semibold mb-2">No Programs Selected</h3>
              <p className="text-muted-foreground">
                Select at least one program above to see the comparison
              </p>
            </CardContent>
          </Card>
        )}
      </CardContent>
    </Card>
  );
}
