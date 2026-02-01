import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  FileText, Copy, Printer, AlertTriangle, 
  CheckCircle2, Download, Scale, Building2 
} from "lucide-react";
import { InPageUpgradeCTA } from "@/components/InPageUpgradeCTA";
import { useSubscription } from "@/hooks/useSubscription";
import { toast } from "sonner";

interface LegalTemplate {
  id: string;
  name: string;
  category: "sale" | "transition" | "compliance";
  description: string;
  lastUpdated: string;
  requiresAttorney: boolean;
  content: string;
}

const LEGAL_TEMPLATES: LegalTemplate[] = [
  {
    id: "loi",
    name: "Letter of Intent (LOI)",
    category: "sale",
    description: "Non-binding preliminary agreement outlining terms of proposed sale",
    lastUpdated: "2024-01",
    requiresAttorney: false,
    content: `LETTER OF INTENT

Date: [DATE]

Re: Proposed Acquisition of [AGENCY NAME]

Dear [SELLER NAME],

This Letter of Intent ("LOI") sets forth the principal terms upon which [BUYER NAME] ("Buyer") proposes to acquire [AGENCY NAME] ("Seller").

1. TRANSACTION STRUCTURE
   The transaction will be structured as an asset purchase of substantially all operating assets of Seller.

2. PURCHASE PRICE
   The proposed purchase price is $[AMOUNT], subject to adjustments based on due diligence findings.

3. DUE DILIGENCE PERIOD
   Buyer shall have [30-60] days to complete due diligence review.

4. CONFIDENTIALITY
   Both parties agree to maintain confidentiality regarding this transaction.

5. EXCLUSIVITY
   Seller agrees to negotiate exclusively with Buyer for [60] days.

6. NON-BINDING
   This LOI is non-binding except for confidentiality and exclusivity provisions.

[SIGNATURES]`,
  },
  {
    id: "apa",
    name: "Asset Purchase Agreement (APA)",
    category: "sale",
    description: "Binding agreement for the purchase of agency assets",
    lastUpdated: "2024-01",
    requiresAttorney: true,
    content: `ASSET PURCHASE AGREEMENT

This Asset Purchase Agreement ("Agreement") is entered into as of [DATE] by and between:

SELLER: [SELLER LEGAL NAME]
BUYER: [BUYER LEGAL NAME]

RECITALS
Seller operates an I/DD provider agency in Ohio. Buyer desires to purchase substantially all assets.

ARTICLE 1 - PURCHASE AND SALE OF ASSETS
1.1 Purchased Assets include:
    - Client records and contracts
    - Equipment and furniture
    - Intellectual property and trade names
    - Provider certifications (to extent transferable)
    
1.2 Excluded Assets:
    - Cash and accounts receivable
    - Tax refunds

ARTICLE 2 - PURCHASE PRICE
2.1 The Purchase Price shall be $[AMOUNT]
2.2 Payment: [TERMS]

ARTICLE 3 - REPRESENTATIONS AND WARRANTIES
[Seller and Buyer representations]

ARTICLE 4 - CLOSING CONDITIONS
4.1 DODD approval of certification transfer
4.2 County Board notification
4.3 Client notification and consent

ARTICLE 5 - POST-CLOSING OBLIGATIONS
5.1 Seller non-compete: [TERMS]
5.2 Transition assistance: [PERIOD]

[SIGNATURES AND EXHIBITS]

** ATTORNEY REVIEW REQUIRED **`,
  },
  {
    id: "dodd-notice",
    name: "DODD Change of Ownership Notice",
    category: "compliance",
    description: "Required notification to Ohio DODD for provider ownership changes",
    lastUpdated: "2024-01",
    requiresAttorney: false,
    content: `OHIO DEPARTMENT OF DEVELOPMENTAL DISABILITIES
NOTICE OF CHANGE IN PROVIDER OWNERSHIP

Date: [DATE]

Ohio Department of Developmental Disabilities
Provider Compliance Unit
30 E. Broad Street
Columbus, OH 43215

Re: Notice of Change in Ownership
    Provider Name: [AGENCY NAME]
    Provider ID: [PROVIDER ID]
    Certification Number: [CERT NUMBER]

Dear Provider Compliance Unit,

This letter serves as formal notice of a proposed change in ownership for the above-referenced provider, pursuant to OAC 5123-2-09.

CURRENT OWNER INFORMATION:
Name: [CURRENT OWNER]
Address: [ADDRESS]
Phone: [PHONE]

PROPOSED NEW OWNER INFORMATION:
Name: [NEW OWNER]
Address: [ADDRESS]
Phone: [PHONE]

EFFECTIVE DATE: [DATE]

Attached please find:
□ Completed DODD Provider Application
□ Organizational documents for new owner
□ Background check documentation
□ Proof of insurance
□ Proposed transition plan

We request approval of this ownership change and continuation of current certifications.

Sincerely,
[SIGNATURES - Current and Proposed Owner]`,
  },
  {
    id: "client-notice",
    name: "Client/Guardian Notification Letter",
    category: "transition",
    description: "Required notification to clients and guardians of ownership change",
    lastUpdated: "2024-01",
    requiresAttorney: false,
    content: `[AGENCY LETTERHEAD]

Date: [DATE]

Dear [CLIENT/GUARDIAN NAME],

We are writing to inform you of an upcoming change in the ownership of [AGENCY NAME].

WHAT IS CHANGING:
Effective [DATE], [AGENCY NAME] will be under new ownership by [NEW OWNER NAME].

WHAT IS NOT CHANGING:
• Your services will continue without interruption
• Your current support team will remain in place
• Service locations remain the same
• Your Individual Service Plan (ISP) remains in effect

NEW OWNER CONTACT INFORMATION:
Name: [NEW OWNER]
Phone: [PHONE]
Email: [EMAIL]

YOUR RIGHTS:
You have the right to:
• Continue receiving services from [AGENCY NAME]
• Request transfer to a different provider
• Ask questions about this transition

If you have concerns or wish to discuss alternative arrangements, please contact:
[COUNTY BOARD NAME] Service Coordination: [PHONE]

We appreciate your trust in [AGENCY NAME] and look forward to continuing to serve you.

Sincerely,
[CURRENT OWNER]
[NEW OWNER]`,
  },
  {
    id: "staff-notice",
    name: "Employee Transition Notice",
    category: "transition",
    description: "Notification to employees regarding ownership change",
    lastUpdated: "2024-01",
    requiresAttorney: false,
    content: `[AGENCY LETTERHEAD]

CONFIDENTIAL

Date: [DATE]

Dear [EMPLOYEE NAME],

We are writing to inform you of an important change regarding [AGENCY NAME].

ANNOUNCEMENT:
Effective [DATE], [AGENCY NAME] will be under new ownership by [NEW OWNER NAME].

WHAT THIS MEANS FOR YOU:
• Your employment will continue under the new ownership
• Your current pay rate and benefits will be honored through [DATE]
• Your accrued PTO will be [transferred/paid out]

NEXT STEPS:
1. Meeting scheduled for [DATE/TIME] to discuss transition
2. New employment paperwork will be provided by [DATE]
3. Questions? Contact [CONTACT NAME] at [PHONE/EMAIL]

We value your dedication to our clients and hope you will continue as part of the team under new leadership.

Sincerely,
[CURRENT OWNER]

I acknowledge receipt of this notice:

Employee Signature: ___________________ Date: ___________`,
  },
];

export function LegalDocumentTemplates() {
  const { hasFeatureAccess } = useSubscription();
  const hasAccess = hasFeatureAccess("legal_document_templates");

  const [selectedTemplate, setSelectedTemplate] = useState<LegalTemplate | null>(null);

  if (!hasAccess) {
    return (
      <InPageUpgradeCTA
        requiredTier="agency"
        featureName="Legal Document Templates"
        featureDescription="Access customizable templates for LOIs, purchase agreements, DODD notifications, and transition documents."
        variant="card"
      />
    );
  }

  const copyToClipboard = (content: string) => {
    navigator.clipboard.writeText(content);
    toast.success("Template copied to clipboard");
  };

  const printTemplate = (content: string) => {
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head><title>Print Template</title></head>
          <body style="font-family: serif; white-space: pre-wrap; padding: 40px;">
            ${content}
          </body>
        </html>
      `);
      printWindow.document.close();
      printWindow.print();
    }
  };

  const categories = [
    { id: "sale", label: "Sale Documents", icon: Scale },
    { id: "transition", label: "Transition Notices", icon: Building2 },
    { id: "compliance", label: "DODD Compliance", icon: FileText },
  ];

  return (
    <Card className="border-purple-500/20 bg-gradient-to-br from-purple-500/5 to-pink-500/5">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <FileText className="h-5 w-5 text-purple-600" />
          Legal Document Templates
          <Badge variant="secondary" className="ml-2">Agency</Badge>
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Customizable templates for agency sale and transition documentation
        </p>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="sale" className="space-y-4">
          <TabsList className="flex flex-wrap h-auto gap-1 w-full sm:grid sm:grid-cols-3">
            {categories.map(cat => (
              <TabsTrigger key={cat.id} value={cat.id} className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[70px] gap-1">
                <cat.icon className="h-3 w-3 sm:h-4 sm:w-4" />
                <span>{cat.label}</span>
              </TabsTrigger>
            ))}
          </TabsList>

          {categories.map(category => (
            <TabsContent key={category.id} value={category.id} className="space-y-3">
              {LEGAL_TEMPLATES
                .filter(t => t.category === category.id)
                .map(template => (
                  <div 
                    key={template.id}
                    className={`border rounded-lg p-4 bg-card cursor-pointer transition-colors ${
                      selectedTemplate?.id === template.id 
                        ? "border-purple-500 bg-purple-500/5" 
                        : "hover:border-purple-500/50"
                    }`}
                    onClick={() => setSelectedTemplate(
                      selectedTemplate?.id === template.id ? null : template
                    )}
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-medium">{template.name}</span>
                          {template.requiresAttorney && (
                            <Badge variant="outline" className="text-amber-600 border-amber-500">
                              <AlertTriangle className="h-3 w-3 mr-1" />
                              Attorney Review
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground mt-1">
                          {template.description}
                        </p>
                      </div>
                      <span className="text-xs text-muted-foreground">
                        Updated {template.lastUpdated}
                      </span>
                    </div>

                    {selectedTemplate?.id === template.id && (
                      <div className="mt-4 pt-4 border-t">
                        <div className="flex justify-end gap-2 mb-3">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={(e) => {
                              e.stopPropagation();
                              copyToClipboard(template.content);
                            }}
                            className="gap-1"
                          >
                            <Copy className="h-4 w-4" /> Copy
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={(e) => {
                              e.stopPropagation();
                              printTemplate(template.content);
                            }}
                            className="gap-1"
                          >
                            <Printer className="h-4 w-4" /> Print
                          </Button>
                        </div>
                        
                        <pre className="text-xs bg-muted p-3 rounded-lg overflow-x-auto whitespace-pre-wrap max-h-[300px] overflow-y-auto">
                          {template.content}
                        </pre>

                        {template.requiresAttorney && (
                          <div className="mt-3 flex items-start gap-2 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 rounded-lg p-3">
                            <AlertTriangle className="h-4 w-4 text-amber-600 mt-0.5" />
                            <div className="text-sm">
                              <p className="font-medium text-amber-800 dark:text-amber-400">
                                Attorney Review Required
                              </p>
                              <p className="text-amber-700 dark:text-amber-300 text-xs">
                                This document involves significant legal obligations. 
                                Have an attorney review before signing.
                              </p>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
            </TabsContent>
          ))}
        </Tabs>
      </CardContent>
    </Card>
  );
}
