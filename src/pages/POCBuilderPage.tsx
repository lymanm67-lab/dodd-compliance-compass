import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FileText, Plus, Trash2, FileDown, Edit3, ArrowLeft, ScrollText } from "lucide-react";
import { POCBuilderWizard } from "@/components/poc/POCBuilderWizard";
import { usePOCPlans } from "@/hooks/usePOCPlans";
import { emptyPOC, type POCPlan } from "@/types/poc";
import { exportPOCToPDF, exportPOCToDOCX } from "@/lib/pocExport";
import { InlineLoadingState } from "@/components/AuthLoadingState";
import { HIPAATrustBadge } from "@/components/shared/HIPAATrustBadge";
import { toast } from "sonner";

export default function POCBuilderPage() {
  const navigate = useNavigate();
  const { plans, loading, savePlan, deletePlan } = usePOCPlans();
  const [editing, setEditing] = useState<POCPlan | null>(null);

  if (editing) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <Button variant="ghost" size="sm" onClick={() => setEditing(null)} className="mb-4 -ml-2">
          <ArrowLeft className="h-4 w-4 mr-1" /> Back to my POCs
        </Button>
        <POCBuilderWizard
          initial={editing}
          onSave={async (plan) => {
            const saved = await savePlan(plan);
            if (saved) setEditing(saved);
            return saved;
          }}
          onCancel={() => setEditing(null)}
        />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      <div className="flex items-start justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-xl bg-gradient-to-br from-fuchsia-500 to-purple-600 text-white shadow-md">
            <ScrollText className="h-7 w-7" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-2xl md:text-3xl font-bold">POC Builder</h1>
              <Badge className="bg-accent text-accent-foreground">DRIVEN™ + Ohio DODD</Badge>
            </div>
            <p className="text-muted-foreground text-sm mt-1">
              Electronically complete, save, sign, and download your Plan of Correction.
            </p>
          </div>
        </div>
        <Button onClick={() => setEditing(emptyPOC())} className="gap-2">
          <Plus className="h-4 w-4" /> New POC
        </Button>
      </div>

      <div className="mb-6 flex justify-center sm:justify-start">
        <HIPAATrustBadge />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">My Plans of Correction</CardTitle>
          <CardDescription>Drafts and signed POCs are saved to your account.</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <InlineLoadingState message="Loading your POCs…" />
          ) : plans.length === 0 ? (
            <div className="text-center py-10 text-muted-foreground">
              <FileText className="h-10 w-10 mx-auto mb-3 opacity-40" />
              <p className="text-sm">No POCs yet. Click <strong>New POC</strong> to start.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {plans.map((p) => (
                <div
                  key={p.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-lg border hover:bg-muted/40 transition"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-medium truncate">{p.agency_name || "Untitled POC"}</p>
                      <Badge variant={p.status === "signed" ? "default" : "secondary"}>{p.status}</Badge>
                      <Badge variant="outline">{p.findings.length} finding{p.findings.length !== 1 ? "s" : ""}</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      Audit: {p.audit_date || "—"} • Updated{" "}
                      {p.updated_at ? new Date(p.updated_at).toLocaleDateString() : "—"}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Button variant="ghost" size="sm" onClick={() => exportPOCToPDF(p)}>
                      <FileDown className="h-4 w-4 mr-1" /> PDF
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => exportPOCToDOCX(p)}>
                      <FileDown className="h-4 w-4 mr-1" /> Word
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => setEditing(p)}>
                      <Edit3 className="h-4 w-4 mr-1" /> Edit
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-destructive hover:text-destructive"
                      onClick={async () => {
                        if (!p.id) return;
                        if (!confirm("Delete this POC? This cannot be undone.")) return;
                        await deletePlan(p.id);
                        toast.success("POC deleted");
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <p className="text-xs text-muted-foreground text-center mt-6">
        Looking for the AI-assisted version?{" "}
        <button onClick={() => navigate("/poc-helper")} className="text-primary hover:underline">
          Open POC Helper →
        </button>
      </p>
    </div>
  );
}
