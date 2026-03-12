import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Building2, CheckCircle2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { TabTTSGuidance } from "./TabTTSGuidance";
import { businessCreditTTS } from "@/data/capitalTabTTSScripts";

const ROADMAP_STEPS = [
  {
    category: "Entity Formation",
    steps: [
      { id: "llc_formation", label: "Form LLC or Corporation" },
      { id: "operating_agreement", label: "Create Operating Agreement" },
      { id: "articles_filed", label: "File Articles of Organization" },
      { id: "registered_agent", label: "Designate Registered Agent" },
    ],
  },
  {
    category: "EIN & Tax Setup",
    steps: [
      { id: "ein_obtained", label: "Obtain EIN from IRS" },
      { id: "state_tax_id", label: "Register for State Tax ID" },
      { id: "tax_classification", label: "Choose Tax Classification" },
    ],
  },
  {
    category: "Banking",
    steps: [
      { id: "business_bank", label: "Open Business Bank Account" },
      { id: "business_credit_card", label: "Get Business Credit Card" },
      { id: "merchant_account", label: "Set Up Merchant Processing (if needed)" },
    ],
  },
  {
    category: "Vendor Tradelines",
    steps: [
      { id: "duns_number", label: "Get D-U-N-S Number (Dun & Bradstreet)" },
      { id: "vendor_1", label: "Establish Net-30 with Vendor 1 (e.g., Uline)" },
      { id: "vendor_2", label: "Establish Net-30 with Vendor 2 (e.g., Grainger)" },
      { id: "vendor_3", label: "Establish Net-30 with Vendor 3 (e.g., Quill)" },
    ],
  },
  {
    category: "Credit Bureau Registration",
    steps: [
      { id: "dnb_register", label: "Register with Dun & Bradstreet" },
      { id: "experian_biz", label: "Register with Experian Business" },
      { id: "equifax_biz", label: "Register with Equifax Business" },
      { id: "nav_monitor", label: "Set up business credit monitoring" },
    ],
  },
];

export function BusinessCreditBuilder() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: progress = [] } = useQuery({
    queryKey: ["biz-credit-progress", user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      const { data, error } = await supabase
        .from("business_credit_progress")
        .select("*")
        .eq("user_id", user.id);
      if (error) throw error;
      return data || [];
    },
    enabled: !!user?.id,
  });

  const toggleStep = useMutation({
    mutationFn: async ({ stepId, category, completed }: { stepId: string; category: string; completed: boolean }) => {
      if (!user?.id) throw new Error("Not authenticated");
      if (completed) {
        const { error } = await supabase
          .from("business_credit_progress")
          .upsert({ user_id: user.id, step_id: stepId, step_category: category, completed: true }, { onConflict: "user_id,step_id" });
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("business_credit_progress")
          .update({ completed: false })
          .eq("user_id", user.id)
          .eq("step_id", stepId);
        if (error) throw error;
      }
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["biz-credit-progress"] }),
  });

  const completedIds = new Set(progress.filter((p: any) => p.completed).map((p: any) => p.step_id));
  const totalSteps = ROADMAP_STEPS.reduce((acc, cat) => acc + cat.steps.length, 0);
  const completedCount = completedIds.size;
  const progressPct = totalSteps > 0 ? Math.round((completedCount / totalSteps) * 100) : 0;

  return (
    <div className="space-y-6">
      <TabTTSGuidance config={businessCreditTTS} accentColor="indigo" />

      <Card className="border-indigo-500/20 bg-gradient-to-br from-indigo-500/10 to-violet-500/10">
        <CardContent className="pt-6">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-500/20">
              <Building2 className="h-6 w-6 text-indigo-400" />
            </div>
            <div className="flex-1">
              <div className="flex justify-between items-center mb-1">
                <span className="text-sm font-medium">Capital Preparation Roadmap</span>
                <Badge variant="outline">{completedCount}/{totalSteps} completed</Badge>
              </div>
              <Progress value={progressPct} />
            </div>
          </div>
        </CardContent>
      </Card>

      {ROADMAP_STEPS.map((cat) => (
        <Card key={cat.category}>
          <CardHeader>
            <CardTitle className="text-sm">{cat.category}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {cat.steps.map((step) => (
              <label key={step.id} className="flex items-center gap-3 cursor-pointer group">
                <Checkbox
                  checked={completedIds.has(step.id)}
                  onCheckedChange={(checked) =>
                    toggleStep.mutate({ stepId: step.id, category: cat.category, completed: !!checked })
                  }
                />
                <span className={`text-sm ${completedIds.has(step.id) ? "line-through text-muted-foreground" : ""}`}>
                  {step.label}
                </span>
                {completedIds.has(step.id) && <CheckCircle2 className="h-4 w-4 text-green-400 ml-auto" />}
              </label>
            ))}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
