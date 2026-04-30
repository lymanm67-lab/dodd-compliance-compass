import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Loader2, Share2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { generateAuditorPackPdf, type BAARecord } from "@/lib/soc2/generateAuditorPackPdf";
import type { TestRunRow } from "@/lib/soc2/generateBinderPdf";

export function ShareWithAuditorButton() {
  const [generating, setGenerating] = useState(false);

  const handleShare = async () => {
    setGenerating(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast.error("Please sign in to generate an auditor pack.");
        return;
      }

      // Latest signed BAA (if any)
      const { data: baaRows } = await supabase
        .from("baa_agreements")
        .select(
          "id,agency_name,signer_name,signer_title,signer_email,signed_at,signature_method,ip_address,template_version,attestation_accepted,status"
        )
        .eq("user_id", user.id)
        .eq("status", "signed")
        .order("signed_at", { ascending: false })
        .limit(1);
      const baa: BAARecord | null = baaRows && baaRows.length > 0
        ? (baaRows[0] as unknown as BAARecord)
        : null;

      // Latest SOC 2 test run per control
      const { data: runs } = await supabase
        .from("soc2_test_runs")
        .select("*")
        .eq("user_id", user.id)
        .order("tested_at", { ascending: false });
      const byControl = new Map<string, TestRunRow>();
      for (const row of (runs ?? []) as unknown as TestRunRow[]) {
        if (!byControl.has(row.control_id)) byControl.set(row.control_id, row);
      }
      const testRuns = Array.from(byControl.values());

      // Inline up to 2 image evidence per control
      const evidenceImages: Record<string, string[]> = {};
      for (const run of testRuns) {
        const imgPaths = (run.evidence_paths ?? [])
          .filter(p => /\.(png|jpg|jpeg|gif|webp)$/i.test(p))
          .slice(0, 2);
        for (const path of imgPaths) {
          const { data, error } = await supabase.storage.from("soc2-evidence").download(path);
          if (error || !data) continue;
          const dataUrl = await new Promise<string>((resolve) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result as string);
            reader.readAsDataURL(data);
          });
          if (!evidenceImages[run.control_id]) evidenceImages[run.control_id] = [];
          evidenceImages[run.control_id].push(dataUrl);
        }
      }

      const blob = await generateAuditorPackPdf({
        agencyName: (user.user_metadata?.agency_name as string) || (user.user_metadata?.full_name as string) || "Your Agency",
        preparedBy: (user.user_metadata?.full_name as string) || user.email || "Account Owner",
        preparedAt: new Date(),
        baa,
        testRuns,
        evidenceImages,
      });

      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `FocusOS-Auditor-Pack-${new Date().toISOString().split("T")[0]}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      toast.success("Auditor pack downloaded — HIPAA, BAA, and SOC 2 evidence in one PDF.");
    } catch (e: any) {
      toast.error(`Failed to generate auditor pack: ${e.message}`);
    } finally {
      setGenerating(false);
    }
  };

  return (
    <Button
      onClick={handleShare}
      disabled={generating}
      className="bg-gradient-to-r from-blue-600 to-emerald-600 hover:from-blue-700 hover:to-emerald-700 text-white gap-2"
    >
      {generating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Share2 className="h-4 w-4" />}
      {generating ? "Building pack…" : "Share with auditor"}
    </Button>
  );
}
