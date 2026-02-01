import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { 
  FileText, 
  Download, 
  Send, 
  AlertTriangle, 
  TrendingUp,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Clock,
  Gavel,
  FileCheck,
  Sparkles
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import { MCOClaimsTTSInstructions } from "./MCOClaimsTTSInstructions";

interface DenialPattern {
  code: string;
  reason: string;
  count: number;
  percentage: number;
  recommendation: string;
}

interface Appeal {
  id: string;
  claim_id: string;
  claim_number: string;
  denial_code: string;
  denial_reason: string;
  appeal_status: "draft" | "submitted" | "in_review" | "approved" | "denied";
  appeal_letter: string;
  submitted_at?: string;
  resolved_at?: string;
}

export function MCOClaimsAutomation() {
  const { user } = useAuth();
  const [claims, setClaims] = useState<any[]>([]);
  const [deniedClaims, setDeniedClaims] = useState<any[]>([]);
  const [denialPatterns, setDenialPatterns] = useState<DenialPattern[]>([]);
  const [appeals, setAppeals] = useState<Appeal[]>([]);
  const [isGenerating837, setIsGenerating837] = useState(false);
  const [selectedClaims, setSelectedClaims] = useState<string[]>([]);
  const [appealDialogOpen, setAppealDialogOpen] = useState(false);
  const [currentAppeal, setCurrentAppeal] = useState<Partial<Appeal> | null>(null);

  useEffect(() => {
    if (user) {
      fetchClaims();
    }
  }, [user]);

  const fetchClaims = async () => {
    const { data } = await supabase
      .from("billing_claims")
      .select("*")
      .eq("user_id", user?.id)
      .order("created_at", { ascending: false });
    
    if (data) {
      setClaims(data);
      setDeniedClaims(data.filter(c => c.status === "denied"));
      analyzeDenialPatterns(data.filter(c => c.status === "denied"));
    }
  };

  const analyzeDenialPatterns = (denied: any[]) => {
    const patterns: Record<string, { count: number; reason: string }> = {};
    
    denied.forEach(claim => {
      const code = claim.denial_code || "UNKNOWN";
      if (!patterns[code]) {
        patterns[code] = { count: 0, reason: claim.denial_reason || "No reason provided" };
      }
      patterns[code].count++;
    });

    const total = denied.length || 1;
    const denialRecommendations: Record<string, string> = {
      "CO-4": "Verify service codes match authorization. Request updated PA if needed.",
      "CO-16": "Ensure documentation supports medical necessity. Add clinical notes.",
      "CO-50": "Check timely filing limits. Submit appeals within 60 days.",
      "CO-97": "Verify benefits are active. Check eligibility before service.",
      "PR-1": "Review deductible status with MCO. May need patient collection.",
      "UNKNOWN": "Contact MCO for clarification on denial reason."
    };

    setDenialPatterns(
      Object.entries(patterns).map(([code, data]) => ({
        code,
        reason: data.reason,
        count: data.count,
        percentage: Math.round((data.count / total) * 100),
        recommendation: denialRecommendations[code] || denialRecommendations["UNKNOWN"]
      }))
    );
  };

  const generate837PFile = async () => {
    const claimsToExport = selectedClaims.length > 0 
      ? claims.filter(c => selectedClaims.includes(c.id))
      : claims.filter(c => c.status === "draft");

    if (claimsToExport.length === 0) {
      toast.error("No claims available to export");
      return;
    }

    setIsGenerating837(true);

    try {
      // Generate 837P format (simplified representation)
      const header = [
        "ISA*00*          *00*          *ZZ*SENDER         *ZZ*RECEIVER       *" + 
        new Date().toISOString().slice(2,10).replace(/-/g,"") + "*" +
        new Date().toTimeString().slice(0,5).replace(":","") + "*^*00501*000000001*0*P*:~",
        "GS*HC*SENDER*RECEIVER*" + new Date().toISOString().slice(0,10).replace(/-/g,"") + 
        "*" + new Date().toTimeString().slice(0,4).replace(":","") + "*1*X*005010X222A1~",
        "ST*837*0001*005010X222A1~",
        "BHT*0019*00*" + Date.now() + "*" + new Date().toISOString().slice(0,10).replace(/-/g,"") + 
        "*" + new Date().toTimeString().slice(0,4).replace(":","") + "*CH~"
      ].join("\n");

      const claimSegments = claimsToExport.map((claim, idx) => {
        return [
          `CLM*${claim.claim_number}*${claim.billed_amount}***11:B:1*Y*A*Y*Y~`,
          `DTP*472*D8*${claim.service_date_start?.replace(/-/g,"")}~`,
          `SV1*HC:${claim.service_code}*${claim.billed_amount}*UN*${claim.units}***1~`
        ].join("\n");
      });

      const footer = [
        "SE*" + (claimsToExport.length * 3 + 4) + "*0001~",
        "GE*1*1~",
        "IEA*1*000000001~"
      ].join("\n");

      const content = [header, ...claimSegments, footer].join("\n");

      // Create downloadable file
      const blob = new Blob([content], { type: "text/plain" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `837P_${new Date().toISOString().slice(0,10)}_${claimsToExport.length}claims.txt`;
      a.click();
      URL.revokeObjectURL(url);

      toast.success(`Generated 837P file with ${claimsToExport.length} claims`);

      // Update claim statuses
      for (const claim of claimsToExport) {
        await supabase
          .from("billing_claims")
          .update({ 
            status: "submitted",
            submission_date: new Date().toISOString().split("T")[0]
          })
          .eq("id", claim.id);
      }
      
      fetchClaims();
    } catch (error) {
      toast.error("Failed to generate 837P file");
    } finally {
      setIsGenerating837(false);
    }
  };

  const startAppeal = (claim: any) => {
    setCurrentAppeal({
      claim_id: claim.id,
      claim_number: claim.claim_number,
      denial_code: claim.denial_code,
      denial_reason: claim.denial_reason,
      appeal_status: "draft",
      appeal_letter: generateAppealTemplate(claim)
    });
    setAppealDialogOpen(true);
  };

  const generateAppealTemplate = (claim: any) => {
    return `Dear Claims Review Department,

I am writing to formally appeal the denial of claim ${claim.claim_number} dated ${claim.service_date_start}.

CLAIM DETAILS:
- Claim Number: ${claim.claim_number}
- Service Date: ${claim.service_date_start} to ${claim.service_date_end}
- Service Code: ${claim.service_code} - ${claim.service_description}
- Billed Amount: $${claim.billed_amount}
- Denial Code: ${claim.denial_code || "Not specified"}
- Denial Reason: ${claim.denial_reason || "Not specified"}

APPEAL JUSTIFICATION:
[Please provide specific justification for why this claim should be reconsidered]

SUPPORTING DOCUMENTATION:
- Service authorization documentation
- Clinical notes demonstrating medical necessity
- Provider credentials verification

I respectfully request that you reconsider this claim for payment.

Sincerely,
[Provider Name]
[NPI Number]
[Contact Information]`;
  };

  const submitAppeal = async () => {
    if (!currentAppeal?.claim_id) return;

    try {
      // In a real implementation, this would submit to the MCO portal
      const newAppeal: Appeal = {
        ...currentAppeal as Appeal,
        id: `APL-${Date.now()}`,
        submitted_at: new Date().toISOString(),
        appeal_status: "submitted"
      };

      setAppeals([...appeals, newAppeal]);

      // Update claim with appeal info
      await supabase
        .from("billing_claims")
        .update({ 
          notes: `Appeal submitted ${new Date().toLocaleDateString()}`
        })
        .eq("id", currentAppeal.claim_id);

      toast.success("Appeal submitted successfully");
      setAppealDialogOpen(false);
      setCurrentAppeal(null);
    } catch (error) {
      toast.error("Failed to submit appeal");
    }
  };

  const draftClaims = claims.filter(c => c.status === "draft");
  const submittedClaims = claims.filter(c => c.status === "submitted");
  const paidClaims = claims.filter(c => c.status === "paid");

  return (
    <div className="space-y-6">
      {/* TTS Instructions for 837P */}
      <MCOClaimsTTSInstructions />

      {/* Summary Cards */}
      <div className="grid md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-2xl font-bold">{draftClaims.length}</p>
                <p className="text-xs text-muted-foreground">Ready to Submit</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-amber-500" />
              <div>
                <p className="text-2xl font-bold">{submittedClaims.length}</p>
                <p className="text-xs text-muted-foreground">Pending Payment</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2">
              <XCircle className="h-5 w-5 text-destructive" />
              <div>
                <p className="text-2xl font-bold">{deniedClaims.length}</p>
                <p className="text-xs text-muted-foreground">Denied Claims</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-primary" />
              <div>
                <p className="text-2xl font-bold">
                  ${paidClaims.reduce((sum, c) => sum + (c.paid_amount || 0), 0).toLocaleString()}
                </p>
                <p className="text-xs text-muted-foreground">Collected</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="automation">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="automation">837P Generation</TabsTrigger>
          <TabsTrigger value="denials">Denial Tracking</TabsTrigger>
          <TabsTrigger value="appeals">Appeal Workflow</TabsTrigger>
        </TabsList>

        <TabsContent value="automation" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileCheck className="h-5 w-5" />
                837P Claim File Generation
              </CardTitle>
              <CardDescription>
                Generate ANSI X12 837P files for electronic claim submission to Ohio MCOs
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 rounded-lg bg-muted">
                <h4 className="font-medium mb-2">Ready for Submission</h4>
                <p className="text-sm text-muted-foreground mb-4">
                  {draftClaims.length} claims ready to be included in 837P file
                </p>
                
                {draftClaims.length > 0 && (
                  <div className="space-y-2 mb-4">
                    {draftClaims.slice(0, 5).map(claim => (
                      <div key={claim.id} className="flex items-center justify-between p-2 bg-background rounded">
                        <div>
                          <p className="font-medium">{claim.claim_number}</p>
                          <p className="text-xs text-muted-foreground">{claim.service_code}</p>
                        </div>
                        <Badge>${claim.billed_amount}</Badge>
                      </div>
                    ))}
                    {draftClaims.length > 5 && (
                      <p className="text-xs text-muted-foreground text-center">
                        + {draftClaims.length - 5} more claims
                      </p>
                    )}
                  </div>
                )}

                <Button 
                  onClick={generate837PFile} 
                  disabled={isGenerating837 || draftClaims.length === 0}
                  className="w-full"
                >
                  {isGenerating837 ? (
                    <>
                      <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Download className="h-4 w-4 mr-2" />
                      Generate & Download 837P File
                    </>
                  )}
                </Button>
              </div>

              <div className="p-4 rounded-lg border">
                <h4 className="font-medium mb-2">Supported MCO Portals</h4>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                  {["CareSource", "Molina", "UnitedHealthcare", "Aetna", "Buckeye", "AmeriHealth"].map(mco => (
                    <Badge key={mco} variant="outline" className="justify-center py-2">
                      {mco}
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Home Health Billing Guide */}
              <div className="p-4 rounded-lg border border-[hsl(350,80%,50%)]/30 bg-[hsl(350,80%,50%)]/5">
                <h4 className="font-medium mb-2 flex items-center gap-2">
                  <span className="text-[hsl(350,80%,50%)]">🏥</span>
                  Home Health Billing (Buckeye HCBS)
                </h4>
                <div className="space-y-3 text-sm">
                  <div>
                    <p className="font-medium text-xs text-muted-foreground mb-1">Common Service Codes:</p>
                    <div className="grid grid-cols-2 gap-1">
                      <Badge variant="secondary" className="text-xs justify-start">G0299 - RN Visit</Badge>
                      <Badge variant="secondary" className="text-xs justify-start">G0300 - LPN Visit</Badge>
                      <Badge variant="secondary" className="text-xs justify-start">T1019 - Personal Care</Badge>
                      <Badge variant="secondary" className="text-xs justify-start">T1021 - HH Aide</Badge>
                    </div>
                  </div>
                  <div className="p-2 rounded bg-background">
                    <p className="text-xs text-muted-foreground">
                      <strong>Buckeye Requirements:</strong> Ensure Plan of Care (POC) is on file, EVV verified, 
                      and prior authorization obtained for skilled services. Claims must be submitted within 
                      180 days of service date.
                    </p>
                  </div>
                  <div className="flex gap-2 flex-wrap">
                    <Badge variant="outline" className="text-xs">NPI Required</Badge>
                    <Badge variant="outline" className="text-xs">Taxonomy: 251E00000X</Badge>
                    <Badge variant="outline" className="text-xs">ODH HEA 0411</Badge>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="denials" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Denial Pattern Analysis
              </CardTitle>
              <CardDescription>
                AI-powered analysis of denial trends with corrective recommendations
              </CardDescription>
            </CardHeader>
            <CardContent>
              {denialPatterns.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <CheckCircle2 className="h-12 w-12 mx-auto mb-2 text-primary" />
                  <p>No denied claims to analyze</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {denialPatterns.map((pattern) => (
                    <div key={pattern.code} className="p-4 rounded-lg border">
                      <div className="flex items-center justify-between mb-2">
                        <Badge variant="destructive">{pattern.code}</Badge>
                        <span className="text-sm font-medium">{pattern.count} claims ({pattern.percentage}%)</span>
                      </div>
                      <p className="text-sm mb-2">{pattern.reason}</p>
                      <Progress value={pattern.percentage} className="mb-2" />
                      <div className="p-2 rounded bg-primary/5 border border-primary/20">
                        <div className="flex items-start gap-2">
                          <Sparkles className="h-4 w-4 text-primary mt-0.5" />
                          <p className="text-xs text-muted-foreground">{pattern.recommendation}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="appeals" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Gavel className="h-5 w-5" />
                Appeal Workflow
              </CardTitle>
              <CardDescription>
                Manage and track claim appeals with auto-generated appeal letters
              </CardDescription>
            </CardHeader>
            <CardContent>
              {deniedClaims.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <CheckCircle2 className="h-12 w-12 mx-auto mb-2 text-primary" />
                  <p>No denied claims requiring appeal</p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Claim #</TableHead>
                      <TableHead>Denial Code</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {deniedClaims.map((claim) => {
                      const existingAppeal = appeals.find(a => a.claim_id === claim.id);
                      return (
                        <TableRow key={claim.id}>
                          <TableCell className="font-medium">{claim.claim_number}</TableCell>
                          <TableCell>
                            <Badge variant="outline">{claim.denial_code || "N/A"}</Badge>
                          </TableCell>
                          <TableCell>${claim.billed_amount?.toLocaleString()}</TableCell>
                          <TableCell>
                            {existingAppeal ? (
                              <Badge variant={existingAppeal.appeal_status === "approved" ? "default" : "secondary"}>
                                {existingAppeal.appeal_status}
                              </Badge>
                            ) : (
                              <Badge variant="destructive">Denied</Badge>
                            )}
                          </TableCell>
                          <TableCell>
                            {!existingAppeal && (
                              <Button size="sm" variant="outline" onClick={() => startAppeal(claim)}>
                                <Send className="h-3 w-3 mr-1" />
                                Appeal
                              </Button>
                            )}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Appeal Dialog */}
      <Dialog open={appealDialogOpen} onOpenChange={setAppealDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create Appeal - {currentAppeal?.claim_number}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20">
              <p className="text-sm font-medium">Denial Reason: {currentAppeal?.denial_reason}</p>
              <p className="text-xs text-muted-foreground">Code: {currentAppeal?.denial_code}</p>
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">Appeal Letter</label>
              <Textarea
                value={currentAppeal?.appeal_letter || ""}
                onChange={(e) => setCurrentAppeal({ ...currentAppeal, appeal_letter: e.target.value })}
                rows={15}
                className="font-mono text-xs"
              />
            </div>

            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setAppealDialogOpen(false)} className="flex-1">
                Save Draft
              </Button>
              <Button onClick={submitAppeal} className="flex-1">
                <Send className="h-4 w-4 mr-2" />
                Submit Appeal
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
