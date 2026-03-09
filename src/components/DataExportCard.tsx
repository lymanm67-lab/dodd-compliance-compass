import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Download, Loader2, Shield } from "lucide-react";
import { toast } from "sonner";

const EXPORTABLE_TABLES = [
  "documents",
  "compliance_events",
  "digital_labor_tasks",
  "ehr_individuals",
  "ehr_care_plans",
  "evv_clients",
  "billing_claims",
] as const;

export function DataExportCard() {
  const { user } = useAuth();
  const [exporting, setExporting] = useState(false);

  const handleExport = async () => {
    if (!user) return;
    setExporting(true);

    try {
      const allData: Record<string, unknown[]> = {};

      for (const table of EXPORTABLE_TABLES) {
        const { data, error } = await supabase
          .from(table)
          .select("*")
          .eq("user_id", user.id)
          .limit(1000);

        if (!error && data) {
          allData[table] = data;
        }
      }

      const blob = new Blob([JSON.stringify(allData, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `focusos-data-export-${new Date().toISOString().split("T")[0]}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      toast.success("Your data has been exported successfully.");
    } catch {
      toast.error("Failed to export data. Please try again.");
    } finally {
      setExporting(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <Shield className="h-5 w-5 text-primary" />
          Export Your Data
        </CardTitle>
        <CardDescription>
          Download all your personal data stored in FocusOS. This includes
          documents, compliance events, care plans, billing, and more.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Button onClick={handleExport} disabled={exporting || !user}>
          {exporting ? (
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
          ) : (
            <Download className="h-4 w-4 mr-2" />
          )}
          {exporting ? "Exporting..." : "Download My Data"}
        </Button>
        <p className="text-xs text-muted-foreground mt-3">
          Your data will be exported as a JSON file. This may take a few moments
          depending on the amount of data.
        </p>
      </CardContent>
    </Card>
  );
}
