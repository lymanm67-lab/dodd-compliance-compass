import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

interface RiskArea {
  area: string;
  source: string;
  severity: string;
  finding: string;
  ruleReference: string;
  confidence: number;
  draftFix: string;
  dueDate: string | null;
  escalate: boolean;
}

interface MissingEvidence {
  item: string;
  source: string;
  ruleReference: string;
  priority: string;
}

interface DigestResult {
  readyScore: number;
  summary: string;
  riskAreas: RiskArea[];
  missingEvidence: MissingEvidence[];
  recommendations: string[];
}

interface ScanResult {
  digest: any;
  analysis: DigestResult;
  tasksCreated: number;
  dataSourceInfo?: {
    liveModules: string[];
    demoModules: string[];
  };
}

export function useAuditReadiness() {
  const { user } = useAuth();
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);

  const runScan = async () => {
    if (!user) {
      toast.error("Please sign in to run an audit scan.");
      return null;
    }

    setIsScanning(true);
    try {
      const { data, error } = await supabase.functions.invoke("audit-readiness", {
        body: { action: "scan" },
      });

      if (error) throw error;
      
      if (data?.error) {
        toast.error(data.error);
        return null;
      }

      setScanResult(data);
      toast.success(`Scan complete! Ready Score: ${data.analysis?.readyScore || 0}%`);
      return data;
    } catch (err: any) {
      console.error("Scan error:", err);
      toast.error(err.message || "Failed to run audit scan");
      return null;
    } finally {
      setIsScanning(false);
    }
  };

  const checkRecord = async (source: string, recordId: string) => {
    if (!user) return null;

    try {
      const { data, error } = await supabase.functions.invoke("audit-readiness", {
        body: { action: "check_record", source, recordId },
      });

      if (error) throw error;
      return data;
    } catch (err: any) {
      console.error("Check record error:", err);
      toast.error("Failed to check record completeness");
      return null;
    }
  };

  return {
    isScanning,
    scanResult,
    runScan,
    checkRecord,
  };
}
