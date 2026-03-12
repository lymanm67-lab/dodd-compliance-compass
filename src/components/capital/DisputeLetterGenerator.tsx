import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FileText, Download, Copy, Mail, Printer, CheckCircle } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";

const BUREAU_INFO = {
  equifax: {
    name: "Equifax Information Services LLC",
    address: "P.O. Box 740256\nAtlanta, GA 30374-0256",
    phone: "(866) 349-5191",
    onlineUrl: "https://www.equifax.com/personal/credit-report-services/credit-dispute/",
    fax: "(866) 478-1756",
  },
  experian: {
    name: "Experian",
    address: "P.O. Box 4500\nAllen, TX 75013",
    phone: "(888) 397-3742",
    onlineUrl: "https://www.experian.com/disputes/main.html",
    fax: "(972) 390-3837",
  },
  transunion: {
    name: "TransUnion LLC Consumer Dispute Center",
    address: "P.O. Box 2000\nChester, PA 19016",
    phone: "(800) 916-8800",
    onlineUrl: "https://www.transunion.com/credit-disputes/dispute-your-credit",
    fax: "(610) 546-4771",
  },
};

const DISPUTE_REASONS = [
  { code: "NOT_MINE", label: "Not My Account", description: "Account does not belong to me" },
  { code: "BALANCE_WRONG", label: "Incorrect Balance", description: "The balance reported is inaccurate" },
  { code: "PAID_IN_FULL", label: "Paid in Full", description: "Account was paid but still showing balance" },
  { code: "LATE_PAYMENT_WRONG", label: "Incorrect Late Payment", description: "Late payment reported incorrectly" },
  { code: "IDENTITY_THEFT", label: "Identity Theft / Fraud", description: "Fraudulent account opened in my name" },
  { code: "STATUS_WRONG", label: "Incorrect Status", description: "Account status is being misreported" },
  { code: "DATE_WRONG", label: "Incorrect Date", description: "Date opened or date of delinquency is wrong" },
  { code: "DUPLICATE", label: "Duplicate Account", description: "Same debt reported more than once" },
  { code: "SETTLED", label: "Settled / Negotiated", description: "Account was settled but not updated" },
  { code: "METRO2_VIOLATION", label: "Metro2 Reporting Error", description: "Data furnisher violating Metro2 standards" },
];

const LETTER_TYPES = [
  { id: "initial", label: "Initial Dispute (§611)", description: "First dispute letter under FCRA §611" },
  { id: "method_of_verification", label: "Method of Verification", description: "Request proof of investigation method per §611(a)(6)" },
  { id: "validation", label: "Debt Validation (§809)", description: "Request debt validation from collector under FDCPA §809" },
  { id: "intent_to_sue", label: "Intent to Sue", description: "Pre-litigation notice for willful FCRA violations" },
  { id: "cfpb_complaint", label: "CFPB Complaint", description: "Escalation letter to Consumer Financial Protection Bureau" },
];

interface LetterConfig {
  bureau: string;
  letterType: string;
  disputeReason: string;
  accountName: string;
  accountNumber: string;
  consumerName: string;
  consumerAddress: string;
  ssnLast4: string;
  dob: string;
  explanation: string;
  metro2Reference: string;
  trackingNumber: string;
}

function generateLetterContent(config: LetterConfig): string {
  const bureau = BUREAU_INFO[config.bureau as keyof typeof BUREAU_INFO];
  const today = format(new Date(), "MMMM d, yyyy");
  const reason = DISPUTE_REASONS.find((r) => r.code === config.disputeReason);

  const header = `${config.consumerName}
${config.consumerAddress}

${today}

${bureau.name}
${bureau.address}

Re: Consumer Dispute — ${reason?.label || config.disputeReason}
Account: ${config.accountName}${config.accountNumber ? ` (Account #: ${config.accountNumber})` : ""}
SSN Last 4: ${config.ssnLast4 || "XXXX"}
DOB: ${config.dob || "[Date of Birth]"}`;

  if (config.letterType === "initial") {
    return `${header}

To Whom It May Concern:

I am writing pursuant to the Fair Credit Reporting Act, 15 U.S.C. § 1681i, to formally dispute the following information appearing on my credit report maintained by your agency.

DISPUTED ITEM:
Creditor/Account Name: ${config.accountName}
Account Number: ${config.accountNumber || "[Full or partial account number]"}
Reason for Dispute: ${reason?.description || config.disputeReason}

${config.explanation ? `DETAILED EXPLANATION:\n${config.explanation}\n` : ""}${config.metro2Reference ? `METRO2 REFERENCE:\nThis account contains reporting inconsistencies under Metro2 Format standards, specifically ${config.metro2Reference}. The data furnisher has an obligation under 15 U.S.C. § 1681s-2(b) to investigate and correct inaccurate reporting.\n` : ""}
REQUESTED ACTION:
Under Section 611(a)(1)(A) of the FCRA, you are required to conduct a reasonable investigation into this dispute within 30 days of receipt. I request that you:

1. Conduct a thorough reinvestigation of this disputed information
2. Forward all relevant information to the data furnisher
3. Provide me with written notice of the results within 5 business days of completion
4. If the information is found to be inaccurate or unverifiable, delete or modify it immediately
5. Provide me with a free copy of my credit report reflecting any changes

Please note that under 15 U.S.C. § 1681i(a)(5)(A), if the disputed information is found to be inaccurate or incomplete, you must promptly delete or modify it and notify all other consumer reporting agencies.

I am enclosing copies of [documents supporting my dispute — e.g., payment records, correspondence, identity documents].

Failure to investigate this dispute within 30 days will constitute a willful violation of the FCRA, subjecting your agency to statutory damages under 15 U.S.C. § 1681n.

${config.trackingNumber ? `This letter is being sent via USPS Certified Mail, Tracking #: ${config.trackingNumber}\n` : "This letter should be sent via USPS Certified Mail with Return Receipt Requested.\n"}
Sincerely,

${config.consumerName}

Enclosures:
- Copy of government-issued photo ID
- Copy of Social Security card or utility bill
- [Supporting documentation]`;
  }

  if (config.letterType === "method_of_verification") {
    return `${header}

To Whom It May Concern:

I previously submitted a dispute regarding the above-referenced account. I have received your response indicating the information was "verified."

Pursuant to Section 611(a)(6)(B)(iii) of the Fair Credit Reporting Act (15 U.S.C. § 1681i), I am requesting that you provide me with a description of the procedure used to determine the accuracy of the disputed information, including:

1. The business name, address, and telephone number of any data furnisher contacted during reinvestigation
2. The specific method of verification used (e.g., what documents or records were reviewed)
3. Whether verification was conducted electronically via e-OSCAR or through a manual review process

If the reinvestigation consisted solely of an automated e-OSCAR verification, I contend that this does not constitute a "reasonable investigation" as required by the FCRA, and I reserve my right to pursue legal remedies.

${config.explanation ? `ADDITIONAL CONTEXT:\n${config.explanation}\n` : ""}
I expect a response within 15 days.

Sincerely,

${config.consumerName}`;
  }

  if (config.letterType === "validation") {
    return `${header}

To Whom It May Concern:

I am writing pursuant to the Fair Debt Collection Practices Act, 15 U.S.C. § 1692g (Section 809), to request validation of the debt referenced above.

Within 30 days of receiving this letter, please provide me with:

1. The amount of the debt and how it was calculated
2. The name of the original creditor
3. A copy of the last billing statement sent to me by the original creditor
4. Proof that you are licensed to collect debts in my state
5. A copy of any judgment (if applicable)
6. Evidence that the Statute of Limitations has not expired on this debt
7. Proof that you own or are authorized to collect this debt

Until this debt has been validated, please cease all collection activity and do not report, or continue reporting, this debt to any consumer reporting agency. Reporting an unvalidated debt constitutes a violation of the FDCPA.

${config.explanation ? `NOTE:\n${config.explanation}\n` : ""}
Sincerely,

${config.consumerName}`;
  }

  if (config.letterType === "intent_to_sue") {
    return `${header}

NOTICE OF INTENT TO FILE LEGAL ACTION

To Whom It May Concern:

This letter serves as formal notice of my intent to pursue legal action for willful violations of the Fair Credit Reporting Act (15 U.S.C. § 1681 et seq.).

Despite previous disputes submitted on [prior dispute dates], the inaccurate information referenced above continues to appear on my credit report. This constitutes a willful failure to comply with the requirements of the FCRA, specifically:

- Failure to conduct a reasonable investigation (§ 1681i)
- Continued reporting of inaccurate information (§ 1681s-2)
- Failure to provide method of verification (§ 1681i(a)(6))

${config.explanation ? `SPECIFIC VIOLATIONS:\n${config.explanation}\n` : ""}
Under 15 U.S.C. § 1681n, I am entitled to actual damages, statutory damages of $100 to $1,000, punitive damages, and attorney's fees for each willful violation.

I am providing you with 15 days to correct this information before I engage legal counsel and file a complaint in federal court.

Sincerely,

${config.consumerName}

cc: Consumer Financial Protection Bureau
cc: [State Attorney General's Office]`;
  }

  if (config.letterType === "cfpb_complaint") {
    return `${header}

FORMAL COMPLAINT — CONSUMER FINANCIAL PROTECTION BUREAU

To: Consumer Financial Protection Bureau
Submit at: https://www.consumerfinance.gov/complaint/

COMPANY BEING COMPLAINED ABOUT:
${bureau.name}

PRODUCT: Credit Reporting

ISSUE: ${reason?.description || config.disputeReason}

ACCOUNT: ${config.accountName} ${config.accountNumber ? `(#${config.accountNumber})` : ""}

NARRATIVE:
I have previously disputed the above-referenced information directly with ${bureau.name.split(" ")[0]} on [dates of previous disputes]. Despite my disputes, the inaccurate information has not been corrected.

${config.explanation || "[Provide detailed narrative of the issue, timeline of disputes, and why the bureau's response was inadequate]"}

${config.metro2Reference ? `This account also contains Metro2 reporting violations: ${config.metro2Reference}\n` : ""}
DESIRED RESOLUTION:
1. Deletion or correction of the disputed information
2. Written confirmation of changes
3. Investigation into the data furnisher's reporting practices

Sincerely,

${config.consumerName}`;
  }

  return `[Unknown letter type: ${config.letterType}]`;
}

export function DisputeLetterGenerator({
  prefilledBureau,
  prefilledAccount,
  prefilledReason,
  open,
  onOpenChange,
}: {
  prefilledBureau?: string;
  prefilledAccount?: string;
  prefilledReason?: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [config, setConfig] = useState<LetterConfig>({
    bureau: prefilledBureau || "equifax",
    letterType: "initial",
    disputeReason: prefilledReason || "",
    accountName: prefilledAccount || "",
    accountNumber: "",
    consumerName: "",
    consumerAddress: "",
    ssnLast4: "",
    dob: "",
    explanation: "",
    metro2Reference: "",
    trackingNumber: "",
  });
  const [generated, setGenerated] = useState<string>("");

  const handleGenerate = () => {
    if (!config.disputeReason || !config.accountName) {
      toast.error("Please fill in the dispute reason and account name");
      return;
    }
    setGenerated(generateLetterContent(config));
    toast.success("Letter generated!");
  };

  const handleDownload = () => {
    const blob = new Blob([generated], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `dispute_${config.letterType}_${config.bureau}_${format(new Date(), "yyyy-MM-dd")}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Letter downloaded");
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(generated);
    toast.success("Letter copied to clipboard");
  };

  const handlePrint = () => {
    const printWindow = window.open("", "_blank");
    if (printWindow) {
      printWindow.document.write(`<html><head><title>Dispute Letter</title><style>body{font-family:Times New Roman,serif;font-size:12pt;line-height:1.6;max-width:8.5in;margin:1in auto;white-space:pre-wrap;}</style></head><body>${generated}</body></html>`);
      printWindow.document.close();
      printWindow.print();
    }
  };

  const bureau = BUREAU_INFO[config.bureau as keyof typeof BUREAU_INFO];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-emerald-400" />
            FCRA Dispute Letter Generator
          </DialogTitle>
        </DialogHeader>

        <Tabs defaultValue="configure" className="w-full">
          <TabsList className="w-full">
            <TabsTrigger value="configure" className="flex-1">1. Configure</TabsTrigger>
            <TabsTrigger value="preview" className="flex-1" disabled={!generated}>2. Preview & Send</TabsTrigger>
          </TabsList>

          <TabsContent value="configure" className="space-y-4 mt-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label>Letter Type</Label>
                <Select value={config.letterType} onValueChange={(v) => setConfig({ ...config, letterType: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {LETTER_TYPES.map((lt) => (
                      <SelectItem key={lt.id} value={lt.id}>
                        <span className="font-medium">{lt.label}</span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground mt-1">
                  {LETTER_TYPES.find((lt) => lt.id === config.letterType)?.description}
                </p>
              </div>
              <div>
                <Label>Bureau</Label>
                <Select value={config.bureau} onValueChange={(v) => setConfig({ ...config, bureau: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="equifax">Equifax</SelectItem>
                    <SelectItem value="experian">Experian</SelectItem>
                    <SelectItem value="transunion">TransUnion</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label>Your Full Name</Label>
                <Input value={config.consumerName} onChange={(e) => setConfig({ ...config, consumerName: e.target.value })} placeholder="John A. Doe" />
              </div>
              <div>
                <Label>Your Mailing Address</Label>
                <Input value={config.consumerAddress} onChange={(e) => setConfig({ ...config, consumerAddress: e.target.value })} placeholder="123 Main St, City, ST 12345" />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label>SSN (Last 4)</Label>
                <Input value={config.ssnLast4} onChange={(e) => setConfig({ ...config, ssnLast4: e.target.value.replace(/\D/g, "").slice(0, 4) })} placeholder="1234" maxLength={4} />
              </div>
              <div>
                <Label>Date of Birth</Label>
                <Input type="date" value={config.dob} onChange={(e) => setConfig({ ...config, dob: e.target.value })} />
              </div>
              <div>
                <Label>Certified Mail Tracking #</Label>
                <Input value={config.trackingNumber} onChange={(e) => setConfig({ ...config, trackingNumber: e.target.value })} placeholder="Optional" />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label>Dispute Reason</Label>
                <Select value={config.disputeReason} onValueChange={(v) => setConfig({ ...config, disputeReason: v })}>
                  <SelectTrigger><SelectValue placeholder="Select reason..." /></SelectTrigger>
                  <SelectContent>
                    {DISPUTE_REASONS.map((r) => (
                      <SelectItem key={r.code} value={r.code}>{r.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Account / Creditor Name</Label>
                <Input value={config.accountName} onChange={(e) => setConfig({ ...config, accountName: e.target.value })} placeholder="e.g., Capital One" />
              </div>
            </div>

            <div>
              <Label>Account Number (if known)</Label>
              <Input value={config.accountNumber} onChange={(e) => setConfig({ ...config, accountNumber: e.target.value })} placeholder="Full or partial account number" />
            </div>

            <div>
              <Label>Metro2 Violation Reference (optional)</Label>
              <Input value={config.metro2Reference} onChange={(e) => setConfig({ ...config, metro2Reference: e.target.value })} placeholder="e.g., §6.4 Balance Field inconsistency, §8.1 Date reporting error" />
            </div>

            <div>
              <Label>Detailed Explanation</Label>
              <Textarea value={config.explanation} onChange={(e) => setConfig({ ...config, explanation: e.target.value })} placeholder="Describe the specific inaccuracy and supporting evidence..." rows={4} />
            </div>

            {/* Bureau info card */}
            <Card className="bg-muted/30">
              <CardContent className="pt-4">
                <div className="text-sm font-semibold mb-2">📬 Bureau Mailing Info — {bureau.name.split(" ")[0]}</div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs text-muted-foreground">
                  <div><strong>Mail:</strong><br />{bureau.address.split("\n").map((l, i) => <span key={i}>{l}<br /></span>)}</div>
                  <div>
                    <div><strong>Phone:</strong> {bureau.phone}</div>
                    <div><strong>Fax:</strong> {bureau.fax}</div>
                    <div><strong>Online:</strong> <a href={bureau.onlineUrl} target="_blank" rel="noopener noreferrer" className="text-primary underline">Dispute Portal →</a></div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Button onClick={handleGenerate} className="w-full" disabled={!config.disputeReason || !config.accountName}>
              <FileText className="h-4 w-4 mr-2" /> Generate Letter
            </Button>
          </TabsContent>

          <TabsContent value="preview" className="space-y-4 mt-4">
            {generated && (
              <>
                <div className="flex gap-2 flex-wrap">
                  <Button size="sm" onClick={handleDownload}><Download className="h-4 w-4 mr-1" /> Download .txt</Button>
                  <Button size="sm" variant="outline" onClick={handleCopy}><Copy className="h-4 w-4 mr-1" /> Copy</Button>
                  <Button size="sm" variant="outline" onClick={handlePrint}><Printer className="h-4 w-4 mr-1" /> Print</Button>
                  <a href={bureau.onlineUrl} target="_blank" rel="noopener noreferrer">
                    <Button size="sm" variant="outline"><Mail className="h-4 w-4 mr-1" /> Submit Online →</Button>
                  </a>
                </div>

                <Card className="bg-muted/20">
                  <CardContent className="pt-4">
                    <div className="flex items-start gap-2 text-xs text-muted-foreground mb-3">
                      <CheckCircle className="h-4 w-4 text-emerald-400 mt-0.5 shrink-0" />
                      <div>
                        <strong>Certified Mail Recommended:</strong> Send via USPS Certified Mail with Return Receipt Requested for proof of delivery. Keep your tracking number for the 30-day investigation timer.
                      </div>
                    </div>
                    <pre className="whitespace-pre-wrap text-xs font-mono bg-background rounded p-4 border max-h-[400px] overflow-y-auto">{generated}</pre>
                  </CardContent>
                </Card>

                <Card className="bg-amber-500/5 border-amber-500/20">
                  <CardContent className="pt-4 text-xs text-muted-foreground space-y-1">
                    <div className="font-semibold text-amber-400">📋 Next Steps Checklist:</div>
                    <div>☐ Print 2 copies (1 to send, 1 for your records)</div>
                    <div>☐ Attach copies of supporting documents (payment receipts, ID, etc.)</div>
                    <div>☐ Mail via USPS Certified Mail with Return Receipt</div>
                    <div>☐ Save tracking number and mark dispute as "Submitted" in Dispute Manager</div>
                    <div>☐ Calendar the 30-day response deadline</div>
                    <div>☐ If no response in 30 days → generate Method of Verification letter</div>
                  </CardContent>
                </Card>
              </>
            )}
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
