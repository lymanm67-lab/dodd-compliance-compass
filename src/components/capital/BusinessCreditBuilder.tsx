import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Building2, CheckCircle2, ExternalLink, Globe, CreditCard, FileText, Users } from "lucide-react";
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

const TRADELINE_VENDORS = [
  {
    name: "Tradeline Supply Company",
    url: "https://tradelinesupply.com",
    desc: "Authorized user tradelines to boost credit score. Established marketplace with seasoned accounts.",
    color: "from-emerald-500/10 to-green-500/10",
    border: "border-emerald-500/20",
    iconColor: "text-emerald-400",
    bgColor: "bg-emerald-500/20",
  },
  {
    name: "BoostCredit101",
    url: "https://boostcredit101.com",
    desc: "Authorized user tradelines with guaranteed posting. Choose specific banks, ages, and limits.",
    color: "from-blue-500/10 to-indigo-500/10",
    border: "border-blue-500/20",
    iconColor: "text-blue-400",
    bgColor: "bg-blue-500/20",
  },
  {
    name: "Tradelines.club",
    url: "https://tradelines.club",
    desc: "Curated tradeline marketplace with competitive pricing and credit education resources.",
    color: "from-violet-500/10 to-purple-500/10",
    border: "border-violet-500/20",
    iconColor: "text-violet-400",
    bgColor: "bg-violet-500/20",
  },
  {
    name: "Improve My Credit Fitness",
    url: "https://improvemycreditfitness.com",
    desc: "Credit repair and tradeline services with personalized strategies and ongoing support.",
    color: "from-cyan-500/10 to-teal-500/10",
    border: "border-cyan-500/20",
    iconColor: "text-cyan-400",
    bgColor: "bg-cyan-500/20",
  },
  {
    name: "Tradeline Genie",
    url: "https://tradelinegenie.com",
    desc: "Authorized user tradelines with fast posting times and a wide selection of seasoned accounts.",
    color: "from-amber-500/10 to-yellow-500/10",
    border: "border-amber-500/20",
    iconColor: "text-amber-400",
    bgColor: "bg-amber-500/20",
  },
];

const ESSENTIAL_LINKS = [
  {
    category: "EIN & Tax Registration",
    links: [
      {
        name: "IRS EIN Application",
        url: "https://www.irs.gov/businesses/small-businesses-self-employed/apply-for-an-employer-identification-number-ein-online",
        desc: "Apply for your Employer Identification Number (EIN) — free, instant online application",
        iconColor: "text-blue-400",
        bgColor: "bg-blue-500/20",
      },
    ],
  },
  {
    category: "D-U-N-S Number",
    links: [
      {
        name: "Dun & Bradstreet — Get D-U-N-S",
        url: "https://www.dnb.com/duns-number/get-a-duns.html",
        desc: "Request your free D-U-N-S Number to establish a business credit profile",
        iconColor: "text-orange-400",
        bgColor: "bg-orange-500/20",
      },
    ],
  },
  {
    category: "Bureau Registration",
    links: [
      {
        name: "Experian Business Credit",
        url: "https://www.experian.com/small-business/",
        desc: "Register and monitor your Experian business credit report and Intelliscore",
        iconColor: "text-purple-400",
        bgColor: "bg-purple-500/20",
      },
      {
        name: "Equifax Small Business",
        url: "https://www.equifax.com/business/",
        desc: "Access your Equifax business credit profile and monitor changes",
        iconColor: "text-red-400",
        bgColor: "bg-red-500/20",
      },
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

      {/* Essential Registration Links */}
      <Card className="border-blue-500/20 bg-gradient-to-br from-blue-500/5 to-indigo-500/5">
        <CardHeader>
          <CardTitle className="text-sm flex items-center gap-2">
            <Globe className="h-4 w-4 text-blue-400" />
            Essential Registration Links
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          {ESSENTIAL_LINKS.map((cat) => (
            <div key={cat.category} className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{cat.category}</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {cat.links.map((link) => (
                  <a
                    key={link.name}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 p-3 rounded-lg border border-border/50 bg-background/50 hover:bg-accent/50 transition-colors group"
                  >
                    <div className={`w-9 h-9 rounded-lg ${link.bgColor} flex items-center justify-center flex-shrink-0`}>
                      <FileText className={`h-4 w-4 ${link.iconColor}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm group-hover:text-primary transition-colors">{link.name}</p>
                      <p className="text-xs text-muted-foreground line-clamp-1">{link.desc}</p>
                    </div>
                    <ExternalLink className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </a>
                ))}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Vendor Tradeline Providers */}
      <Card className="border-emerald-500/20 bg-gradient-to-br from-emerald-500/5 to-teal-500/5">
        <CardHeader>
          <CardTitle className="text-sm flex items-center gap-2">
            <CreditCard className="h-4 w-4 text-emerald-400" />
            Vendor Tradeline Providers
          </CardTitle>
          <p className="text-xs text-muted-foreground mt-1">
            Authorized user tradeline services to help build and boost your credit profile. Research each provider carefully before purchasing.
          </p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {TRADELINE_VENDORS.map((vendor) => (
              <a
                key={vendor.name}
                href={vendor.url}
                target="_blank"
                rel="noopener noreferrer"
                className={`flex flex-col gap-2 p-4 rounded-lg border ${vendor.border} bg-gradient-to-br ${vendor.color} hover:shadow-md transition-all group hover:scale-[1.02]`}
              >
                <div className="flex items-center justify-between">
                  <div className={`w-8 h-8 rounded-lg ${vendor.bgColor} flex items-center justify-center`}>
                    <Users className={`h-4 w-4 ${vendor.iconColor}`} />
                  </div>
                  <ExternalLink className="h-3.5 w-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                <p className="font-medium text-sm group-hover:text-primary transition-colors">{vendor.name}</p>
                <p className="text-xs text-muted-foreground leading-relaxed">{vendor.desc}</p>
              </a>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Roadmap Checklist */}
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
