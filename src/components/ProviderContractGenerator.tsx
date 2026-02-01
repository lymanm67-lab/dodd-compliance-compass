import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  FileText,
  Building,
  Home,
  Users,
  Download,
  Copy,
  CheckCircle2,
  Briefcase,
  Calendar,
  DollarSign,
  Shield,
  Scale
} from "lucide-react";
import { toast } from "sonner";
import { PDF_BRANDING, getPDFHeaderStyles, getBase64Logo } from "@/lib/pdfBranding";

interface ContractData {
  providerName: string;
  providerAddress: string;
  providerPhone: string;
  providerEmail: string;
  ein: string;
  npi: string;
  contactPerson: string;
  contractType: string;
  otherPartyName: string;
  otherPartyAddress: string;
  otherPartyContact: string;
  startDate: string;
  endDate: string;
  services: string;
  compensationTerms: string;
  paymentSchedule: string;
  insuranceRequirements: string;
  terminationTerms: string;
  additionalTerms: string;
}

const CONTRACT_TEMPLATES = [
  {
    id: "county-board",
    name: "County Board Agreement",
    icon: Building,
    description: "Contract with County Board of DD for waiver services",
    sections: [
      "Provider certification requirements",
      "Service authorization procedures",
      "Billing and reimbursement terms",
      "Quality and compliance standards",
      "Incident reporting obligations"
    ]
  },
  {
    id: "service-agreement",
    name: "Service Agreement",
    icon: Users,
    description: "Agreement with individuals/families for DD services",
    sections: [
      "Services to be provided",
      "Schedule and availability",
      "Rights and responsibilities",
      "Confidentiality terms",
      "Termination procedures"
    ]
  },
  {
    id: "landlord-partnership",
    name: "Landlord Partnership",
    icon: Home,
    description: "Housing arrangement for youth/DD provider programs",
    sections: [
      "Property description and terms",
      "Rent and payment schedule",
      "Maintenance responsibilities",
      "Tenant placement procedures",
      "Insurance and liability"
    ]
  }
];

const initialContractData: ContractData = {
  providerName: "",
  providerAddress: "",
  providerPhone: "",
  providerEmail: "",
  ein: "",
  npi: "",
  contactPerson: "",
  contractType: "county-board",
  otherPartyName: "",
  otherPartyAddress: "",
  otherPartyContact: "",
  startDate: "",
  endDate: "",
  services: "",
  compensationTerms: "",
  paymentSchedule: "",
  insuranceRequirements: "",
  terminationTerms: "",
  additionalTerms: ""
};

export function ProviderContractGenerator() {
  const [contractData, setContractData] = useState<ContractData>(initialContractData);
  const [generatedContract, setGeneratedContract] = useState<string>("");
  const [isGenerating, setIsGenerating] = useState(false);

  const handleInputChange = (field: keyof ContractData, value: string) => {
    setContractData(prev => ({ ...prev, [field]: value }));
  };

  const generateContract = () => {
    setIsGenerating(true);
    
    setTimeout(() => {
      const template = CONTRACT_TEMPLATES.find(t => t.id === contractData.contractType);
      const templateName = template?.name || "Service Agreement";
      
      const contract = `
${templateName.toUpperCase()}

This Agreement ("Agreement") is entered into as of ${contractData.startDate || "[START DATE]"} 
by and between:

PROVIDER:
${contractData.providerName || "[PROVIDER NAME]"}
${contractData.providerAddress || "[PROVIDER ADDRESS]"}
Phone: ${contractData.providerPhone || "[PHONE]"}
Email: ${contractData.providerEmail || "[EMAIL]"}
EIN: ${contractData.ein || "[EIN]"}
NPI: ${contractData.npi || "[NPI]"}
Contact Person: ${contractData.contactPerson || "[CONTACT]"}

AND

${contractData.contractType === "county-board" ? "COUNTY BOARD OF DEVELOPMENTAL DISABILITIES" : 
  contractData.contractType === "landlord-partnership" ? "PROPERTY OWNER/LANDLORD" : "CLIENT/AUTHORIZED REPRESENTATIVE"}:
${contractData.otherPartyName || "[OTHER PARTY NAME]"}
${contractData.otherPartyAddress || "[OTHER PARTY ADDRESS]"}
Contact: ${contractData.otherPartyContact || "[CONTACT]"}

TERM OF AGREEMENT:
This Agreement shall commence on ${contractData.startDate || "[START DATE]"} and continue through 
${contractData.endDate || "[END DATE]"}, unless terminated earlier in accordance with the terms herein.

${contractData.contractType === "county-board" ? `
SECTION 1: PROVIDER CERTIFICATION
Provider certifies that it maintains all required certifications from the Ohio Department of 
Developmental Disabilities (DODD) and agrees to maintain such certifications throughout the 
term of this Agreement.

SECTION 2: SERVICES TO BE PROVIDED
Provider agrees to deliver the following services in accordance with Individual Service Plans (ISPs):
${contractData.services || "[SERVICES DESCRIPTION]"}

SECTION 3: SERVICE AUTHORIZATION
Provider shall only deliver services that have been properly authorized by the County Board 
through the approved ISP process. Services delivered without proper authorization may not 
be reimbursed.

SECTION 4: BILLING AND REIMBURSEMENT
${contractData.compensationTerms || "[COMPENSATION TERMS]"}
Payment Schedule: ${contractData.paymentSchedule || "[PAYMENT SCHEDULE]"}

Provider shall submit claims in accordance with DODD billing guidelines and County Board 
procedures. Claims must be submitted within 90 days of service delivery.

SECTION 5: QUALITY AND COMPLIANCE
Provider agrees to:
- Maintain compliance with all applicable OAC rules
- Participate in quality assurance reviews
- Submit required documentation timely
- Report all incidents per DODD requirements
- Cooperate with monitoring and oversight activities

SECTION 6: INSURANCE REQUIREMENTS
${contractData.insuranceRequirements || `Provider shall maintain:
- General Liability: $1,000,000 per occurrence / $2,000,000 aggregate
- Professional Liability: $1,000,000 per occurrence
- Workers Compensation: As required by law
- Auto Liability: $1,000,000 combined single limit`}

` : contractData.contractType === "landlord-partnership" ? `
SECTION 1: PROPERTY DESCRIPTION
${contractData.services || "[PROPERTY ADDRESS AND DESCRIPTION]"}

SECTION 2: RENT AND PAYMENT TERMS
${contractData.compensationTerms || "[RENT AMOUNT AND TERMS]"}
Payment Schedule: ${contractData.paymentSchedule || "[PAYMENT DUE DATES]"}

SECTION 3: PERMITTED USE
The property shall be used for housing individuals participating in Provider's developmental 
disabilities or youth transition programs. Landlord acknowledges and consents to this use.

SECTION 4: MAINTENANCE AND REPAIRS
- Landlord shall maintain structural elements, roof, and major systems
- Provider/Tenants shall maintain interior cleanliness and report issues promptly
- Provider shall coordinate repairs with Landlord before authorizing work

SECTION 5: TENANT PLACEMENT
Provider shall screen all potential tenants and maintain appropriate supervision per program 
requirements. Provider agrees to notify Landlord of any significant issues affecting the property.

SECTION 6: INSURANCE
${contractData.insuranceRequirements || `Landlord maintains property insurance. 
Provider maintains liability insurance covering program operations.
Tenants are encouraged to obtain renters insurance.`}

` : `
SECTION 1: SERVICES TO BE PROVIDED
Provider agrees to deliver the following services:
${contractData.services || "[SERVICES DESCRIPTION]"}

SECTION 2: SCHEDULE
Services shall be provided according to the schedule mutually agreed upon by the parties 
and documented in the Individual Service Plan (ISP) or service plan.

SECTION 3: COMPENSATION
${contractData.compensationTerms || "[COMPENSATION TERMS]"}
Payment Schedule: ${contractData.paymentSchedule || "[PAYMENT SCHEDULE]"}

SECTION 4: RIGHTS AND RESPONSIBILITIES
Provider agrees to:
- Deliver services with professionalism and respect
- Maintain required certifications and training
- Document services accurately
- Protect client confidentiality

Client/Representative agrees to:
- Provide accurate information for service planning
- Notify Provider of schedule changes in advance
- Pay agreed-upon fees timely
- Communicate concerns promptly

SECTION 5: CONFIDENTIALITY
Provider shall maintain the confidentiality of all client information in accordance with 
HIPAA and applicable state regulations. Information shall only be shared with written consent 
or as required by law.

SECTION 6: INSURANCE
${contractData.insuranceRequirements || "Provider maintains professional liability insurance as required by certification standards."}

`}

SECTION ${contractData.contractType === "county-board" ? "7" : "6"}: TERMINATION
${contractData.terminationTerms || `Either party may terminate this Agreement with 30 days written notice. 
Immediate termination may occur for:
- Breach of material terms
- Loss of required certifications
- Health and safety concerns
- Non-payment`}

ADDITIONAL TERMS:
${contractData.additionalTerms || "[ADDITIONAL TERMS IF ANY]"}

GOVERNING LAW:
This Agreement shall be governed by the laws of the State of Ohio.

SIGNATURES:

_________________________________    Date: _______________
${contractData.providerName || "[PROVIDER NAME]"}
Provider Representative

_________________________________    Date: _______________
${contractData.otherPartyName || "[OTHER PARTY NAME]"}
${contractData.contractType === "county-board" ? "County Board Representative" : 
  contractData.contractType === "landlord-partnership" ? "Property Owner/Landlord" : "Client/Authorized Representative"}

---
Generated by ${PDF_BRANDING.appName}
${PDF_BRANDING.copyrightNotice}
`;

      setGeneratedContract(contract);
      setIsGenerating(false);
      toast.success("Contract generated successfully!");
    }, 1000);
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generatedContract);
    toast.success("Contract copied to clipboard!");
  };

  const downloadAsPDF = async () => {
    const logoBase64 = await getBase64Logo();
    
    const printContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>${CONTRACT_TEMPLATES.find(t => t.id === contractData.contractType)?.name || "Contract"}</title>
        <style>
          body { font-family: 'Times New Roman', serif; padding: 40px; max-width: 800px; margin: 0 auto; }
          ${getPDFHeaderStyles()}
          .contract-content { white-space: pre-wrap; line-height: 1.6; font-size: 12pt; }
          h1, h2, h3 { font-family: Arial, sans-serif; }
          @media print {
            body { padding: 20px; }
          }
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
            <h2>Provider Contract</h2>
            <p>${new Date().toLocaleDateString()}</p>
          </div>
        </div>
        <div class="contract-content">${generatedContract}</div>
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

  const selectedTemplate = CONTRACT_TEMPLATES.find(t => t.id === contractData.contractType);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2 mb-2">
          <FileText className="h-5 w-5 text-primary" />
          <Badge variant="secondary">Contract Generator</Badge>
        </div>
        <CardTitle>Provider Contract Template Generator</CardTitle>
        <CardDescription>
          Generate professional contracts for County Board agreements, service agreements, and landlord partnerships
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="template" className="space-y-6">
          <TabsList className="flex flex-wrap h-auto gap-1 w-full sm:grid sm:grid-cols-3">
            <TabsTrigger value="template" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[80px]">1. Template</TabsTrigger>
            <TabsTrigger value="details" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[80px]">2. Details</TabsTrigger>
            <TabsTrigger value="preview" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[80px]">3. Preview</TabsTrigger>
          </TabsList>

          <TabsContent value="template" className="space-y-4">
            <div className="grid md:grid-cols-3 gap-4">
              {CONTRACT_TEMPLATES.map((template) => (
                <Card
                  key={template.id}
                  className={`cursor-pointer transition-all hover:shadow-md ${
                    contractData.contractType === template.id 
                      ? "border-primary ring-2 ring-primary/20" 
                      : ""
                  }`}
                  onClick={() => handleInputChange("contractType", template.id)}
                >
                  <CardContent className="pt-6">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                        <template.icon className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-semibold">{template.name}</h3>
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground mb-3">{template.description}</p>
                    <div className="space-y-1">
                      {template.sections.slice(0, 3).map((section, i) => (
                        <div key={i} className="flex items-center gap-2 text-xs text-muted-foreground">
                          <CheckCircle2 className="h-3 w-3 text-[hsl(var(--traffic-green))]" />
                          {section}
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {selectedTemplate && (
              <Card className="bg-muted/50">
                <CardContent className="pt-4">
                  <h4 className="font-semibold mb-2">Included Sections:</h4>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                    {selectedTemplate.sections.map((section, i) => (
                      <div key={i} className="flex items-center gap-2 text-sm">
                        <CheckCircle2 className="h-4 w-4 text-[hsl(var(--traffic-green))]" />
                        {section}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="details" className="space-y-6">
            {/* Provider Information */}
            <div>
              <h3 className="font-semibold mb-4 flex items-center gap-2">
                <Briefcase className="h-4 w-4 text-primary" />
                Provider Information
              </h3>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="providerName">Provider/Agency Name</Label>
                  <Input
                    id="providerName"
                    value={contractData.providerName}
                    onChange={(e) => handleInputChange("providerName", e.target.value)}
                    placeholder="Your Company Name, LLC"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contactPerson">Contact Person</Label>
                  <Input
                    id="contactPerson"
                    value={contractData.contactPerson}
                    onChange={(e) => handleInputChange("contactPerson", e.target.value)}
                    placeholder="John Smith"
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="providerAddress">Address</Label>
                  <Input
                    id="providerAddress"
                    value={contractData.providerAddress}
                    onChange={(e) => handleInputChange("providerAddress", e.target.value)}
                    placeholder="123 Main St, Columbus, OH 43215"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="providerPhone">Phone</Label>
                  <Input
                    id="providerPhone"
                    value={contractData.providerPhone}
                    onChange={(e) => handleInputChange("providerPhone", e.target.value)}
                    placeholder="(614) 555-0100"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="providerEmail">Email</Label>
                  <Input
                    id="providerEmail"
                    type="email"
                    value={contractData.providerEmail}
                    onChange={(e) => handleInputChange("providerEmail", e.target.value)}
                    placeholder="contact@provider.com"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="ein">EIN</Label>
                  <Input
                    id="ein"
                    value={contractData.ein}
                    onChange={(e) => handleInputChange("ein", e.target.value)}
                    placeholder="XX-XXXXXXX"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="npi">NPI</Label>
                  <Input
                    id="npi"
                    value={contractData.npi}
                    onChange={(e) => handleInputChange("npi", e.target.value)}
                    placeholder="1234567890"
                  />
                </div>
              </div>
            </div>

            {/* Other Party Information */}
            <div>
              <h3 className="font-semibold mb-4 flex items-center gap-2">
                <Building className="h-4 w-4 text-primary" />
                {contractData.contractType === "county-board" ? "County Board Information" :
                 contractData.contractType === "landlord-partnership" ? "Property Owner Information" :
                 "Client/Representative Information"}
              </h3>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="otherPartyName">Name</Label>
                  <Input
                    id="otherPartyName"
                    value={contractData.otherPartyName}
                    onChange={(e) => handleInputChange("otherPartyName", e.target.value)}
                    placeholder={contractData.contractType === "county-board" ? "Franklin County Board of DD" : "Name"}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="otherPartyContact">Contact Person</Label>
                  <Input
                    id="otherPartyContact"
                    value={contractData.otherPartyContact}
                    onChange={(e) => handleInputChange("otherPartyContact", e.target.value)}
                    placeholder="Contact Name"
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="otherPartyAddress">Address</Label>
                  <Input
                    id="otherPartyAddress"
                    value={contractData.otherPartyAddress}
                    onChange={(e) => handleInputChange("otherPartyAddress", e.target.value)}
                    placeholder="Address"
                  />
                </div>
              </div>
            </div>

            {/* Contract Terms */}
            <div>
              <h3 className="font-semibold mb-4 flex items-center gap-2">
                <Calendar className="h-4 w-4 text-primary" />
                Contract Terms
              </h3>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="startDate">Start Date</Label>
                  <Input
                    id="startDate"
                    type="date"
                    value={contractData.startDate}
                    onChange={(e) => handleInputChange("startDate", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="endDate">End Date</Label>
                  <Input
                    id="endDate"
                    type="date"
                    value={contractData.endDate}
                    onChange={(e) => handleInputChange("endDate", e.target.value)}
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="services">
                    {contractData.contractType === "landlord-partnership" ? "Property Description" : "Services Provided"}
                  </Label>
                  <Textarea
                    id="services"
                    value={contractData.services}
                    onChange={(e) => handleInputChange("services", e.target.value)}
                    placeholder={contractData.contractType === "landlord-partnership" 
                      ? "Describe the property and its features..." 
                      : "Describe the services to be provided..."}
                    rows={3}
                  />
                </div>
              </div>
            </div>

            {/* Financial Terms */}
            <div>
              <h3 className="font-semibold mb-4 flex items-center gap-2">
                <DollarSign className="h-4 w-4 text-primary" />
                Financial Terms
              </h3>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="compensationTerms">
                    {contractData.contractType === "landlord-partnership" ? "Rent Amount" : "Compensation Terms"}
                  </Label>
                  <Textarea
                    id="compensationTerms"
                    value={contractData.compensationTerms}
                    onChange={(e) => handleInputChange("compensationTerms", e.target.value)}
                    placeholder="Describe rates, amounts, or reimbursement terms..."
                    rows={2}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="paymentSchedule">Payment Schedule</Label>
                  <Input
                    id="paymentSchedule"
                    value={contractData.paymentSchedule}
                    onChange={(e) => handleInputChange("paymentSchedule", e.target.value)}
                    placeholder="e.g., Monthly, within 30 days of invoice"
                  />
                </div>
              </div>
            </div>

            {/* Additional Terms */}
            <div>
              <h3 className="font-semibold mb-4 flex items-center gap-2">
                <Shield className="h-4 w-4 text-primary" />
                Additional Terms
              </h3>
              <div className="grid gap-4">
                <div className="space-y-2">
                  <Label htmlFor="insuranceRequirements">Insurance Requirements (optional)</Label>
                  <Textarea
                    id="insuranceRequirements"
                    value={contractData.insuranceRequirements}
                    onChange={(e) => handleInputChange("insuranceRequirements", e.target.value)}
                    placeholder="Leave blank for standard requirements, or customize..."
                    rows={2}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="terminationTerms">Termination Terms (optional)</Label>
                  <Textarea
                    id="terminationTerms"
                    value={contractData.terminationTerms}
                    onChange={(e) => handleInputChange("terminationTerms", e.target.value)}
                    placeholder="Leave blank for standard terms, or customize..."
                    rows={2}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="additionalTerms">Additional Terms</Label>
                  <Textarea
                    id="additionalTerms"
                    value={contractData.additionalTerms}
                    onChange={(e) => handleInputChange("additionalTerms", e.target.value)}
                    placeholder="Any additional clauses or terms..."
                    rows={3}
                  />
                </div>
              </div>
            </div>

            <Button onClick={generateContract} disabled={isGenerating} className="w-full gap-2">
              <FileText className="h-4 w-4" />
              {isGenerating ? "Generating..." : "Generate Contract"}
            </Button>
          </TabsContent>

          <TabsContent value="preview" className="space-y-4">
            {generatedContract ? (
              <>
                <div className="flex gap-2 justify-end">
                  <Button variant="outline" size="sm" onClick={copyToClipboard} className="gap-2">
                    <Copy className="h-4 w-4" />
                    Copy to Clipboard
                  </Button>
                  <Button size="sm" onClick={downloadAsPDF} className="gap-2">
                    <Download className="h-4 w-4" />
                    Download PDF
                  </Button>
                </div>
                <Card className="bg-muted/30">
                  <CardContent className="pt-6">
                    <pre className="whitespace-pre-wrap font-mono text-sm overflow-x-auto">
                      {generatedContract}
                    </pre>
                  </CardContent>
                </Card>
              </>
            ) : (
              <Card className="bg-muted/30">
                <CardContent className="py-12 text-center">
                  <Scale className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="font-semibold mb-2">No Contract Generated Yet</h3>
                  <p className="text-muted-foreground mb-4">
                    Complete the details in the previous tab and click "Generate Contract"
                  </p>
                  <Button variant="outline" onClick={() => {}}>
                    Go to Details Tab
                  </Button>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
