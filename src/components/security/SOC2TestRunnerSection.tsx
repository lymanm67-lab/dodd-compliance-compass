import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Sparkles, Download, History, CheckCircle2, XCircle, MinusCircle, Loader2, FileDown } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { SOC2Wizard } from "./SOC2Wizard";
import { generateSOC2BinderPdf, type TestRunRow } from "@/lib/soc2/generateBinderPdf";
import { SOC2_CONTROLS } from "@/lib/soc2/controls";

export function SOC2TestRunnerSection() {
  const [wizardOpen, setWizardOpen] = useState(false);
  const [latestPerControl, setLatestPerControl] = useState<TestRunRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  const load = async () => {
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setLoading(false);
      return;
    }
    const { data, error } = await supabase
      .from("soc2_test_runs")
      .select("*")
      .eq("user_id", user.id)
      .order("tested_at", { ascending: false });
    if (error) {
      toast.error(`Could not load test history: ${error.message}`);
    } else {
      // Keep only latest run per control
      const byControl = new Map<string, TestRunRow>();
      for (const row of (data ?? []) as unknown as TestRunRow[]) {
        if (!byControl.has(row.control_id)) byControl.set(row.control_id, row);
      }
      setLatestPerControl(Array.from(byControl.values()));
    }
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleGenerateBinder = async () => {
    setGenerating(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast.error("Please sign in to generate a binder.");
        return;
      }

      // Convert image evidence to base64 dataURLs (cap at 2 per control to keep PDF manageable)
      const evidenceImages: Record<string, string[]> = {};
      for (const run of latestPerControl) {
        const imgPaths = (run.evidence_paths ?? []).filter(p => /\.(png|jpg|jpeg|gif|webp)$/i.test(p)).slice(0, 2);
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

      const blob = await generateSOC2BinderPdf({
        agencyName: user.user_metadata?.agency_name || user.user_metadata?.full_name || "Your Agency",
        preparedBy: user.user_metadata?.full_name || user.email || "Account Owner",
        preparedAt: new Date(),
        testRuns: latestPerControl,
        evidenceImages,
      });

      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `SOC2-Evidence-Binder-${new Date().toISOString().split("T")[0]}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast.success("Evidence binder downloaded.");
    } catch (e: any) {
      toast.error(`Binder generation failed: ${e.message}`);
    } finally {
      setGenerating(false);
    }
  };

  const tested = latestPerControl.length;
  const total = SOC2_CONTROLS.length;
  const passed = latestPerControl.filter(r => r.status === "pass").length;

  const statusIcon = (s: string) => {
    if (s === "pass") return <CheckCircle2 className="h-4 w-4 text-green-600" />;
    if (s === "fail") return <XCircle className="h-4 w-4 text-red-600" />;
    return <MinusCircle className="h-4 w-4 text-muted-foreground" />;
  };

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between flex-wrap gap-3">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-primary" />
                SOC 2 Self-Test Wizard
              </CardTitle>
              <CardDescription>
                Walk through {total} controls, capture evidence, and download an auditor-ready PDF binder.
              </CardDescription>
            </div>
            <div className="flex gap-2 flex-wrap">
              <Button onClick={() => setWizardOpen(true)} size="sm">
                <Sparkles className="h-4 w-4 mr-1" />
                {tested === 0 ? "Start wizard" : "Continue testing"}
              </Button>
              <Button
                onClick={handleGenerateBinder}
                size="sm"
                variant="outline"
                disabled={generating || tested === 0}
              >
                {generating ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <FileDown className="h-4 w-4 mr-1" />}
                Generate binder
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-lg border p-3 text-center">
              <p className="text-2xl font-bold">{tested}/{total}</p>
              <p className="text-xs text-muted-foreground">Controls tested</p>
            </div>
            <div className="rounded-lg border p-3 text-center">
              <p className="text-2xl font-bold text-green-600">{passed}</p>
              <p className="text-xs text-muted-foreground">Passing</p>
            </div>
            <div className="rounded-lg border p-3 text-center">
              <p className="text-2xl font-bold text-red-600">{latestPerControl.filter(r => r.status === "fail").length}</p>
              <p className="text-xs text-muted-foreground">Failing</p>
            </div>
          </div>

          <div className="space-y-2">
            <p className="font-semibold text-sm flex items-center gap-1">
              <History className="h-4 w-4" /> Latest test results
            </p>
            {loading ? (
              <p className="text-sm text-muted-foreground">Loading history…</p>
            ) : latestPerControl.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No tests recorded yet. Start the wizard to capture your first results.
              </p>
            ) : (
              <ScrollArea className="h-64 rounded border">
                <div className="divide-y">
                  {latestPerControl.map(run => (
                    <div key={run.control_id} className="flex items-center justify-between p-2 px-3 text-sm">
                      <div className="flex items-center gap-2 min-w-0">
                        {statusIcon(run.status)}
                        <span className="font-mono text-xs text-muted-foreground">{run.control_id}</span>
                        <span className="truncate">{run.control_name}</span>
                      </div>
                      <span className="text-xs text-muted-foreground whitespace-nowrap ml-2">
                        {new Date(run.tested_at).toLocaleDateString()}
                      </span>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            )}
          </div>
        </CardContent>
      </Card>

      <SOC2Wizard open={wizardOpen} onOpenChange={setWizardOpen} onComplete={load} />
    </>
  );
}
