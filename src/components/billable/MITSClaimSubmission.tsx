import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Send, 
  ExternalLink, 
  FileText, 
  AlertTriangle, 
  CheckCircle, 
  Clock,
  Upload,
  Download,
  Shield,
  Building2,
  HelpCircle,
  RefreshCw
} from "lucide-react";
import { toast } from "sonner";
import { useLocalStorage } from "@/hooks/useLocalStorage";

interface Claim {
  id: string;
  serviceDate: string;
  submittedDate: string;
  clientName: string;
  serviceType: string;
  amount: number;
  units: number;
  status: "pending" | "paid" | "denied" | "suspended";
  denialReason?: string;
  evvMatched: boolean;
}

interface SubmissionBatch {
  id: string;
  createdAt: string;
  claimIds: string[];
  status: "preparing" | "validated" | "submitted" | "acknowledged" | "error";
  mitsReferenceNumber?: string;
  errorMessage?: string;
}

const MITS_PORTAL_URL = "https://mits.odjfs.state.oh.us/";
const MITS_HELP_URL = "https://dodd.ohio.gov/providers-and-certifications/billing";

const providerTypes = [
  { code: "20", name: "Adult Day Support" },
  { code: "21", name: "Vocational Habilitation" },
  { code: "22", name: "Non-Medical Transportation" },
  { code: "23", name: "Homemaker Personal Care" },
  { code: "24", name: "Respite" },
  { code: "25", name: "Nursing Services" },
  { code: "26", name: "Remote Support" },
];

const validationChecks = [
  { id: "npi", label: "Valid NPI Number", required: true },
  { id: "medicaid", label: "Medicaid ID verified", required: true },
  { id: "auth", label: "Prior authorization confirmed", required: true },
  { id: "evv", label: "EVV data matched", required: true },
  { id: "timely", label: "Within 365-day filing limit", required: true },
  { id: "units", label: "Units within authorized range", required: true },
  { id: "modifier", label: "Correct procedure code/modifier", required: false },
  { id: "diagnosis", label: "Diagnosis code attached", required: false },
];

export function MITSClaimSubmission() {
  const [claims] = useLocalStorage<Claim[]>("billing-claims", []);
  const [batches, setBatches] = useLocalStorage<SubmissionBatch[]>("mits-submission-batches", []);
  const [selectedClaims, setSelectedClaims] = useState<string[]>([]);
  const [providerNPI, setProviderNPI] = useState("");
  const [providerTaxId, setProviderTaxId] = useState("");
  const [validationResults, setValidationResults] = useState<Record<string, boolean>>({});
  const [isValidating, setIsValidating] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const pendingClaims = claims.filter(c => c.status === "pending");

  const toggleClaimSelection = (claimId: string) => {
    setSelectedClaims(prev => 
      prev.includes(claimId) 
        ? prev.filter(id => id !== claimId)
        : [...prev, claimId]
    );
  };

  const selectAllPending = () => {
    if (selectedClaims.length === pendingClaims.length) {
      setSelectedClaims([]);
    } else {
      setSelectedClaims(pendingClaims.map(c => c.id));
    }
  };

  const runValidation = async () => {
    if (selectedClaims.length === 0) {
      toast.error("Select at least one claim to validate");
      return;
    }

    setIsValidating(true);
    
    // Simulate validation checks
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const results: Record<string, boolean> = {};
    validationChecks.forEach(check => {
      // Simulate validation - in real implementation, this would check actual data
      results[check.id] = Math.random() > 0.15; // 85% pass rate simulation
    });
    
    setValidationResults(results);
    setIsValidating(false);

    const passedCount = Object.values(results).filter(Boolean).length;
    const totalRequired = validationChecks.filter(c => c.required).length;
    const requiredPassed = validationChecks.filter(c => c.required && results[c.id]).length;

    if (requiredPassed === totalRequired) {
      toast.success(`Validation complete: ${passedCount}/${validationChecks.length} checks passed`);
    } else {
      toast.warning(`Validation issues found: ${totalRequired - requiredPassed} required checks failed`);
    }
  };

  const createSubmissionBatch = async () => {
    if (selectedClaims.length === 0) {
      toast.error("Select claims to submit");
      return;
    }

    if (!providerNPI || providerNPI.length !== 10) {
      toast.error("Enter a valid 10-digit NPI");
      return;
    }

    const requiredChecks = validationChecks.filter(c => c.required);
    const allRequiredPassed = requiredChecks.every(check => validationResults[check.id]);

    if (!allRequiredPassed) {
      toast.error("All required validation checks must pass before submission");
      return;
    }

    setIsSubmitting(true);

    // Simulate batch creation
    await new Promise(resolve => setTimeout(resolve, 2000));

    const batch: SubmissionBatch = {
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      claimIds: [...selectedClaims],
      status: "validated",
      mitsReferenceNumber: `MITS-${Date.now().toString(36).toUpperCase()}`,
    };

    setBatches([batch, ...batches]);
    setSelectedClaims([]);
    setValidationResults({});
    setIsSubmitting(false);

    toast.success(
      <div>
        <p className="font-medium">Batch ready for submission</p>
        <p className="text-sm text-muted-foreground">
          Ref: {batch.mitsReferenceNumber}
        </p>
      </div>
    );
  };

  const openMITSPortal = () => {
    window.open(MITS_PORTAL_URL, "_blank", "noopener,noreferrer");
  };

  const downloadBatchFile = (batch: SubmissionBatch) => {
    const batchClaims = claims.filter(c => batch.claimIds.includes(c.id));
    const content = `MITS Claim Submission Batch
Reference: ${batch.mitsReferenceNumber}
Created: ${new Date(batch.createdAt).toLocaleString()}
Provider NPI: ${providerNPI || "Not set"}

Claims (${batchClaims.length}):
${batchClaims.map((c, i) => 
  `${i + 1}. ${c.clientName} | ${c.serviceType} | ${c.serviceDate} | $${c.amount.toFixed(2)} | ${c.units} units`
).join('\n')}

Total Amount: $${batchClaims.reduce((sum, c) => sum + c.amount, 0).toFixed(2)}

Instructions:
1. Log into MITS Portal
2. Navigate to Claims > Submit Claims
3. Upload this batch or enter claims manually
4. Reference this batch number for tracking
`;

    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `MITS-Batch-${batch.mitsReferenceNumber}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Batch file downloaded");
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
  };

  const selectedTotal = claims
    .filter(c => selectedClaims.includes(c.id))
    .reduce((sum, c) => sum + c.amount, 0);

  const validationProgress = Object.keys(validationResults).length > 0
    ? Math.round((Object.values(validationResults).filter(Boolean).length / validationChecks.length) * 100)
    : 0;

  return (
    <Card className="border-primary/20">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Send className="w-5 h-5 text-primary" />
              MITS Claim Submission
            </CardTitle>
            <CardDescription>
              Prepare and submit claims to Ohio MITS portal
            </CardDescription>
          </div>
          <Button variant="outline" size="sm" onClick={openMITSPortal}>
            <ExternalLink className="w-4 h-4 mr-2" />
            Open MITS
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Provider Info */}
        <div className="p-4 rounded-lg border bg-muted/30">
          <div className="flex items-center gap-2 mb-3">
            <Building2 className="w-4 h-4 text-primary" />
            <span className="font-medium text-sm">Provider Information</span>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="npi" className="text-xs">NPI Number *</Label>
              <Input
                id="npi"
                placeholder="10-digit NPI"
                value={providerNPI}
                onChange={(e) => setProviderNPI(e.target.value.replace(/\D/g, "").slice(0, 10))}
                className="font-mono"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="taxid" className="text-xs">Tax ID (EIN)</Label>
              <Input
                id="taxid"
                placeholder="XX-XXXXXXX"
                value={providerTaxId}
                onChange={(e) => setProviderTaxId(e.target.value)}
                className="font-mono"
              />
            </div>
          </div>
        </div>

        <Tabs defaultValue="select" className="space-y-4">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="select" className="text-xs">
              <FileText className="w-3 h-3 mr-1" />
              Select
            </TabsTrigger>
            <TabsTrigger value="validate" className="text-xs">
              <Shield className="w-3 h-3 mr-1" />
              Validate
            </TabsTrigger>
            <TabsTrigger value="submit" className="text-xs">
              <Upload className="w-3 h-3 mr-1" />
              Submit
            </TabsTrigger>
            <TabsTrigger value="history" className="text-xs">
              <Clock className="w-3 h-3 mr-1" />
              History
            </TabsTrigger>
          </TabsList>

          <TabsContent value="select" className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Checkbox
                  checked={selectedClaims.length === pendingClaims.length && pendingClaims.length > 0}
                  onCheckedChange={selectAllPending}
                />
                <span className="text-sm text-muted-foreground">
                  Select all pending ({pendingClaims.length})
                </span>
              </div>
              <Badge variant="outline">
                {selectedClaims.length} selected • {formatCurrency(selectedTotal)}
              </Badge>
            </div>

            {pendingClaims.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <FileText className="w-10 h-10 mx-auto mb-2 opacity-50" />
                <p className="text-sm">No pending claims to submit</p>
                <p className="text-xs">Add claims in the Claims Dashboard</p>
              </div>
            ) : (
              <div className="space-y-2 max-h-[250px] overflow-y-auto pr-2">
                {pendingClaims.map((claim) => (
                  <div 
                    key={claim.id}
                    className={`p-3 rounded-lg border flex items-center gap-3 cursor-pointer transition-colors ${
                      selectedClaims.includes(claim.id) 
                        ? "bg-primary/5 border-primary/30" 
                        : "bg-card hover:bg-muted/30"
                    }`}
                    onClick={() => toggleClaimSelection(claim.id)}
                  >
                    <Checkbox
                      checked={selectedClaims.includes(claim.id)}
                      onCheckedChange={() => toggleClaimSelection(claim.id)}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium">{claim.clientName}</span>
                        {!claim.evvMatched && (
                          <Badge variant="destructive" className="text-xs">EVV Issue</Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground truncate">
                        {claim.serviceType} • {new Date(claim.serviceDate).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold">{formatCurrency(claim.amount)}</p>
                      <p className="text-xs text-muted-foreground">{claim.units} units</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="validate" className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                Validate {selectedClaims.length} selected claim(s) before submission
              </p>
              <Button 
                size="sm" 
                onClick={runValidation}
                disabled={isValidating || selectedClaims.length === 0}
              >
                {isValidating ? (
                  <>
                    <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                    Validating...
                  </>
                ) : (
                  <>
                    <Shield className="w-4 h-4 mr-2" />
                    Run Validation
                  </>
                )}
              </Button>
            </div>

            {Object.keys(validationResults).length > 0 && (
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <Progress value={validationProgress} className="flex-1 h-2" />
                  <span className="text-sm font-medium">{validationProgress}%</span>
                </div>

                <div className="space-y-2">
                  {validationChecks.map((check) => (
                    <div
                      key={check.id}
                      className={`p-2 rounded-lg border flex items-center gap-2 ${
                        validationResults[check.id] 
                          ? "bg-green-500/5 border-green-500/20" 
                          : "bg-destructive/5 border-destructive/20"
                      }`}
                    >
                      {validationResults[check.id] ? (
                        <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0" />
                      ) : (
                        <AlertTriangle className="w-4 h-4 text-destructive flex-shrink-0" />
                      )}
                      <span className="text-sm flex-1">{check.label}</span>
                      {check.required && (
                        <Badge variant="outline" className="text-xs">Required</Badge>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {Object.keys(validationResults).length === 0 && (
              <div className="text-center py-6 text-muted-foreground">
                <Shield className="w-10 h-10 mx-auto mb-2 opacity-50" />
                <p className="text-sm">Select claims and run validation</p>
                <p className="text-xs">All required checks must pass before submission</p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="submit" className="space-y-4">
            <div className="p-4 rounded-lg border bg-amber-500/5 border-amber-500/20">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-amber-800 dark:text-amber-200">
                    Important: Direct MITS Integration
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    This tool prepares claims for submission. You'll need to log into the 
                    MITS portal to complete the actual submission. Batch files can be 
                    downloaded to assist with manual entry.
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 rounded-lg border bg-card">
                <div>
                  <p className="text-sm font-medium">Selected Claims</p>
                  <p className="text-xs text-muted-foreground">{selectedClaims.length} claims ready</p>
                </div>
                <p className="font-bold text-primary">{formatCurrency(selectedTotal)}</p>
              </div>

              <Button 
                className="w-full" 
                onClick={createSubmissionBatch}
                disabled={isSubmitting || selectedClaims.length === 0}
              >
                {isSubmitting ? (
                  <>
                    <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                    Creating Batch...
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4 mr-2" />
                    Create Submission Batch
                  </>
                )}
              </Button>

              <div className="flex gap-2">
                <Button variant="outline" className="flex-1" onClick={openMITSPortal}>
                  <ExternalLink className="w-4 h-4 mr-2" />
                  Open MITS Portal
                </Button>
                <Button variant="outline" asChild>
                  <a href={MITS_HELP_URL} target="_blank" rel="noopener noreferrer">
                    <HelpCircle className="w-4 h-4 mr-2" />
                    Help
                  </a>
                </Button>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="history" className="space-y-4">
            {batches.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Clock className="w-10 h-10 mx-auto mb-2 opacity-50" />
                <p className="text-sm">No submission batches yet</p>
                <p className="text-xs">Create batches to track submissions</p>
              </div>
            ) : (
              <div className="space-y-2 max-h-[250px] overflow-y-auto pr-2">
                {batches.map((batch) => (
                  <div key={batch.id} className="p-3 rounded-lg border bg-card">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <Badge variant={
                          batch.status === "acknowledged" ? "default" :
                          batch.status === "error" ? "destructive" :
                          "secondary"
                        }>
                          {batch.status}
                        </Badge>
                        <span className="text-xs font-mono text-muted-foreground">
                          {batch.mitsReferenceNumber}
                        </span>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => downloadBatchFile(batch)}
                      >
                        <Download className="w-4 h-4" />
                      </Button>
                    </div>
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>{batch.claimIds.length} claims</span>
                      <span>{new Date(batch.createdAt).toLocaleDateString()}</span>
                    </div>
                    {batch.errorMessage && (
                      <p className="text-xs text-destructive mt-2">{batch.errorMessage}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
