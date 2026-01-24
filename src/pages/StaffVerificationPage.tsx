import { useState, useEffect, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { PageSEOConfig } from "@/components/seo/PageSEO";
import { supabase } from "@/integrations/supabase/client";
import { Html5QrcodeScanner, Html5QrcodeScanType } from "html5-qrcode";
import { toast } from "@/hooks/use-toast";
import { 
  QrCode, 
  Search, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle, 
  Shield,
  User,
  Calendar,
  Award,
  Loader2,
  Camera,
  Share2,
  Copy,
  Mail,
  MessageSquare,
  FileDown
} from "lucide-react";
import { format, differenceInDays, isPast } from "date-fns";
import { VerificationReportPDF } from "@/components/VerificationReportPDF";

interface StaffMember {
  id: string;
  first_name: string;
  last_name: string;
  position: string | null;
  status: string;
}

interface Certification {
  id: string;
  staff_id: string;
  certification_type_id: string;
  issue_date: string;
  expiration_date: string;
  certificate_number: string | null;
  certification_type?: {
    id: string;
    name: string;
    is_required: boolean;
  };
}

interface VerificationResult {
  staff: StaffMember;
  certifications: Certification[];
  overallStatus: "compliant" | "expiring" | "expired" | "missing";
  complianceRate: number;
}

export default function StaffVerificationPage() {
  const [searchParams] = useSearchParams();
  const [staffId, setStaffId] = useState(searchParams.get("id") || "");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<VerificationResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);
  const scannerRef = useRef<Html5QrcodeScanner | null>(null);
  const scannerContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const id = searchParams.get("id");
    if (id) {
      setStaffId(id);
      verifyStaff(id);
    }
  }, [searchParams]);

  const verifyStaff = async (id: string) => {
    if (!id.trim()) {
      setError("Please enter a staff ID");
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      // Fetch staff member
      const { data: staffData, error: staffError } = await supabase
        .from("staff_members")
        .select("*")
        .eq("id", id)
        .single();

      if (staffError || !staffData) {
        setError("Staff member not found. Please check the ID and try again.");
        setLoading(false);
        return;
      }

      // Fetch certifications with types
      const { data: certTypes } = await supabase
        .from("certification_types")
        .select("*");

      const { data: certs } = await supabase
        .from("staff_certifications")
        .select("*")
        .eq("staff_id", id);

      const certifications = (certs || []).map(cert => ({
        ...cert,
        certification_type: certTypes?.find(ct => ct.id === cert.certification_type_id)
      }));

      // Calculate compliance
      const requiredTypes = certTypes?.filter(ct => ct.is_required) || [];
      let expiredCount = 0;
      let expiringCount = 0;
      let missingRequired = 0;

      requiredTypes.forEach(rt => {
        const cert = certifications.find(c => c.certification_type_id === rt.id);
        if (!cert) {
          missingRequired++;
        } else {
          const daysRemaining = differenceInDays(new Date(cert.expiration_date), new Date());
          if (isPast(new Date(cert.expiration_date))) expiredCount++;
          else if (daysRemaining <= 30) expiringCount++;
        }
      });

      let overallStatus: VerificationResult["overallStatus"] = "compliant";
      if (missingRequired > 0) overallStatus = "missing";
      else if (expiredCount > 0) overallStatus = "expired";
      else if (expiringCount > 0) overallStatus = "expiring";

      const totalRequired = requiredTypes.length || 1;
      const compliantCount = totalRequired - missingRequired - expiredCount;
      const complianceRate = (compliantCount / totalRequired) * 100;

      setResult({
        staff: staffData,
        certifications,
        overallStatus,
        complianceRate: Math.max(0, Math.min(100, complianceRate)),
      });
    } catch (err) {
      console.error("Verification error:", err);
      setError("An error occurred during verification. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const startScanning = () => {
    setScanning(true);
  };

  useEffect(() => {
    if (scanning && scannerContainerRef.current) {
      // Create scanner instance
      scannerRef.current = new Html5QrcodeScanner(
        "qr-reader",
        { 
          fps: 10, 
          qrbox: { width: 250, height: 250 },
          supportedScanTypes: [Html5QrcodeScanType.SCAN_TYPE_CAMERA],
          rememberLastUsedCamera: true,
        },
        false
      );

      scannerRef.current.render(
        (decodedText) => {
          // Success callback
          try {
            // Try parsing as JSON first (our QR format)
            const data = JSON.parse(decodedText);
            if (data.staffId) {
              setStaffId(data.staffId);
              verifyStaff(data.staffId);
              stopScanning();
            }
          } catch {
            // If not JSON, treat as plain staff ID
            if (decodedText.length > 8) {
              setStaffId(decodedText);
              verifyStaff(decodedText);
              stopScanning();
            }
          }
        },
        (errorMessage) => {
          // Ignore scanning errors (continuous scanning)
          console.debug("QR scan error:", errorMessage);
        }
      );
    }

    return () => {
      if (scannerRef.current) {
        scannerRef.current.clear().catch(console.error);
      }
    };
  }, [scanning]);

  const stopScanning = () => {
    if (scannerRef.current) {
      scannerRef.current.clear().catch(console.error);
      scannerRef.current = null;
    }
    setScanning(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    verifyStaff(staffId);
  };

  const getStatusConfig = (status: VerificationResult["overallStatus"]) => {
    switch (status) {
      case "compliant":
        return {
          icon: CheckCircle2,
          label: "Fully Compliant",
          color: "hsl(var(--traffic-green))",
          bg: "bg-[hsl(var(--traffic-green))]/10",
          border: "border-[hsl(var(--traffic-green))]/30",
        };
      case "expiring":
        return {
          icon: AlertTriangle,
          label: "Expiring Soon",
          color: "hsl(var(--traffic-yellow))",
          bg: "bg-[hsl(var(--traffic-yellow))]/10",
          border: "border-[hsl(var(--traffic-yellow))]/30",
        };
      case "expired":
        return {
          icon: XCircle,
          label: "Expired Certifications",
          color: "hsl(var(--traffic-red))",
          bg: "bg-[hsl(var(--traffic-red))]/10",
          border: "border-[hsl(var(--traffic-red))]/30",
        };
      case "missing":
        return {
          icon: XCircle,
          label: "Missing Required",
          color: "hsl(var(--traffic-red))",
          bg: "bg-[hsl(var(--traffic-red))]/10",
          border: "border-[hsl(var(--traffic-red))]/30",
        };
    }
  };

  const getCertStatus = (cert: Certification) => {
    const daysRemaining = differenceInDays(new Date(cert.expiration_date), new Date());
    if (isPast(new Date(cert.expiration_date))) {
      return { label: "Expired", color: "hsl(var(--traffic-red))" };
    }
    if (daysRemaining <= 30) {
      return { label: `${daysRemaining}d left`, color: "hsl(var(--traffic-yellow))" };
    }
    return { label: "Valid", color: "hsl(var(--traffic-green))" };
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <PageSEOConfig page="certifications" />
      <Header />
      
      <main className="flex-grow py-8 px-4">
        <div className="container mx-auto max-w-2xl">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-accent/10 mb-4">
              <Shield className="h-8 w-8 text-accent" />
            </div>
            <h1 className="text-3xl font-display font-bold text-foreground">
              Staff Certification Verification
            </h1>
            <p className="text-muted-foreground mt-2">
              Scan a QR code or enter a staff ID to verify compliance status
            </p>
          </div>

          {/* Search Form */}
          <Card className="mb-6">
            <CardContent className="pt-6">
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Enter Staff ID (e.g., abc12345-...)"
                      value={staffId}
                      onChange={(e) => setStaffId(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                  <Button type="submit" disabled={loading}>
                    {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Verify"}
                  </Button>
                </div>
                
                <div className="flex items-center gap-4">
                  <div className="flex-1 h-px bg-border" />
                  <span className="text-xs text-muted-foreground">or</span>
                  <div className="flex-1 h-px bg-border" />
                </div>
                
                <Button 
                  type="button" 
                  variant="outline" 
                  className="w-full"
                  onClick={scanning ? stopScanning : startScanning}
                >
                  {scanning ? (
                    <>
                      <XCircle className="h-4 w-4 mr-2" />
                      Stop Scanning
                    </>
                  ) : (
                    <>
                      <Camera className="h-4 w-4 mr-2" />
                      Scan QR Code
                    </>
                  )}
                </Button>
              </form>
              
              {/* Camera Preview */}
              {scanning && (
                <div className="mt-4">
                  <div 
                    id="qr-reader" 
                    ref={scannerContainerRef}
                    className="rounded-lg overflow-hidden"
                  />
                  <p className="text-center text-xs text-muted-foreground mt-2">
                    Position the QR code within the frame
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Error Message */}
          {error && (
            <Card className="mb-6 border-destructive/50 bg-destructive/5">
              <CardContent className="pt-6">
                <div className="flex items-center gap-3 text-destructive">
                  <XCircle className="h-5 w-5" />
                  <p>{error}</p>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Results */}
          {result && (
            <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4">
              {/* Status Card */}
              <Card className={`${getStatusConfig(result.overallStatus).border} border-2`}>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-12 h-12 rounded-full ${getStatusConfig(result.overallStatus).bg} flex items-center justify-center`}>
                        {(() => {
                          const StatusIcon = getStatusConfig(result.overallStatus).icon;
                          return <StatusIcon className="h-6 w-6" style={{ color: getStatusConfig(result.overallStatus).color }} />;
                        })()}
                      </div>
                      <div>
                        <h3 className="font-bold text-lg text-foreground">
                          {result.staff.first_name} {result.staff.last_name}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          {result.staff.position || "Staff Member"}
                        </p>
                      </div>
                    </div>
                    <Badge 
                      variant="outline"
                      style={{ 
                        borderColor: getStatusConfig(result.overallStatus).color,
                        color: getStatusConfig(result.overallStatus).color 
                      }}
                    >
                      {getStatusConfig(result.overallStatus).label}
                    </Badge>
                  </div>

                  {/* Compliance Meter */}
                  <div className="mb-4">
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-muted-foreground">Compliance Rate</span>
                      <span className="font-medium" style={{ color: getStatusConfig(result.overallStatus).color }}>
                        {result.complianceRate.toFixed(0)}%
                      </span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div 
                        className="h-full transition-all duration-500"
                        style={{ 
                          width: `${result.complianceRate}%`,
                          backgroundColor: getStatusConfig(result.overallStatus).color 
                        }}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <User className="h-4 w-4" />
                      <span>ID: {result.staff.id.slice(0, 8).toUpperCase()}</span>
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Award className="h-4 w-4" />
                      <span>{result.certifications.length} certifications</span>
                    </div>
                  </div>

                  {/* Shareable Links Section */}
                  <div className="mt-4 pt-4 border-t border-border">
                    <p className="text-sm font-medium text-foreground mb-2 flex items-center gap-2">
                      <Share2 className="h-4 w-4" />
                      Share Verification
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <VerificationReportPDF
                        staff={result.staff}
                        certifications={result.certifications}
                        overallStatus={result.overallStatus}
                        complianceRate={result.complianceRate}
                      />
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          const url = `${window.location.origin}/verify?id=${result.staff.id}`;
                          navigator.clipboard.writeText(url);
                          toast({ title: "Link copied!", description: "Verification link copied to clipboard" });
                        }}
                      >
                        <Copy className="h-3.5 w-3.5 mr-1.5" />
                        Copy Link
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          const url = `${window.location.origin}/verify?id=${result.staff.id}`;
                          const subject = `Staff Verification: ${result.staff.first_name} ${result.staff.last_name}`;
                          const body = `Verify staff compliance status:\n\n${result.staff.first_name} ${result.staff.last_name}\nStatus: ${getStatusConfig(result.overallStatus).label}\nCompliance Rate: ${result.complianceRate.toFixed(0)}%\n\nVerification Link: ${url}`;
                          window.open(`mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`);
                        }}
                      >
                        <Mail className="h-3.5 w-3.5 mr-1.5" />
                        Email
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          const url = `${window.location.origin}/verify?id=${result.staff.id}`;
                          const text = `Staff Verification: ${result.staff.first_name} ${result.staff.last_name} - ${getStatusConfig(result.overallStatus).label} (${result.complianceRate.toFixed(0)}% compliant)\n${url}`;
                          window.open(`sms:?body=${encodeURIComponent(text)}`);
                        }}
                      >
                        <MessageSquare className="h-3.5 w-3.5 mr-1.5" />
                        Text
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Certifications List */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Award className="h-5 w-5 text-accent" />
                    Certifications
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {result.certifications.length > 0 ? (
                    <div className="space-y-3">
                      {result.certifications.map((cert) => {
                        const status = getCertStatus(cert);
                        return (
                          <div 
                            key={cert.id} 
                            className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
                          >
                            <div>
                              <p className="font-medium text-foreground">
                                {cert.certification_type?.name || "Unknown"}
                              </p>
                              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                <Calendar className="h-3 w-3" />
                                <span>
                                  Expires: {format(new Date(cert.expiration_date), "MMM d, yyyy")}
                                </span>
                              </div>
                            </div>
                            <Badge 
                              variant="outline"
                              style={{ borderColor: status.color, color: status.color }}
                            >
                              {status.label}
                            </Badge>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-center text-muted-foreground py-4">
                      No certifications on record
                    </p>
                  )}
                </CardContent>
              </Card>

              {/* Verification Timestamp */}
              <p className="text-center text-xs text-muted-foreground">
                Verified on {format(new Date(), "MMMM d, yyyy 'at' h:mm a")}
              </p>
            </div>
          )}

          {/* Instructions */}
          {!result && !error && !loading && (
            <Card className="bg-muted/30">
              <CardContent className="pt-6">
                <h3 className="font-medium text-foreground mb-3 flex items-center gap-2">
                  <QrCode className="h-5 w-5 text-accent" />
                  How to Verify
                </h3>
                <ol className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex gap-2">
                    <span className="font-medium text-foreground">1.</span>
                    Scan the QR code on the staff member&apos;s ID badge
                  </li>
                  <li className="flex gap-2">
                    <span className="font-medium text-foreground">2.</span>
                    Or enter their Staff ID manually in the search field
                  </li>
                  <li className="flex gap-2">
                    <span className="font-medium text-foreground">3.</span>
                    View real-time certification status and compliance
                  </li>
                </ol>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
      
      <Footer />
    </div>
  );
}
