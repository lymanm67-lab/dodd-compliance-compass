import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Check, X, Sparkles, Crown, Zap, Star, Building2, Info } from "lucide-react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

const featureTooltips: Record<string, string> = {
  "FocusOS Snapshot": "A quick compliance health-check that scores your agency across key DODD domains",
  "Traffic Light Dashboard": "Visual red/yellow/green status indicators showing compliance readiness at a glance",
  "MUI Reporting Guide": "MUI = Major Unusual Incident — guidance for reporting serious events as required by DODD",
  "Waiver Comparison Tool": "Compare Ohio's three DD waivers: Individual Options (IO), Level One, and SELF",
  "LifeCourse Framework": "A person-centered planning approach that helps individuals and families envision a good life",
  "DODD Changes Feed": "DODD = Ohio Department of Developmental Disabilities — real-time regulatory update tracker",
  "Idea Evaluator (AI)": "AI-powered tool that scores and evaluates new service expansion ideas for feasibility",
  "Certification Tracker": "Track staff certifications (CPR, First Aid, Med Admin) and get expiration alerts",
  "Site Prep Checklist": "Step-by-step preparation guide for upcoming DODD survey/audit visits",
  "POC Helper": "POC = Plan of Correction — guided tool using the DRIVEN Framework™ to respond to audit findings",
  "I WILL™ Tracker": "Goal-setting and accountability tool for tracking professional development commitments",
  "AI Compliance Assistant": "AI chatbot trained on Ohio DODD rules, OAC codes, and compliance best practices",
  "Document Vault": "Encrypted storage for sensitive compliance documents like policies, ISPs, and incident reports",
  "Command Dashboard": "Multi-agency oversight view for organizations managing several DD provider locations",
  "Live DODD Data Sync": "Automatic syncing with Ohio DODD regulatory databases for real-time rule changes",
  "MUI Investigation Tools": "MUI = Major Unusual Incident — full investigation workflow and documentation tools",
};

interface Feature {
  name: string;
  description?: string;
  free: boolean | string;
  growth: boolean | string;
  professional: boolean | string;
  agency: boolean | string;
  enterprise: boolean | string;
  category: "core" | "compliance" | "tools" | "advanced" | "team";
}

const FEATURES: Feature[] = [
  // Core Features
  { name: "FocusOS Snapshot", description: "Assess your compliance status", free: "2/year", growth: "5/year", professional: "Unlimited", agency: "Unlimited", enterprise: "Unlimited", category: "core" },
  { name: "Traffic Light Dashboard", description: "Visual compliance status", free: true, growth: true, professional: true, agency: true, enterprise: true, category: "core" },
  { name: "Basic Training Content", description: "Compliance training basics", free: true, growth: true, professional: true, agency: true, enterprise: true, category: "core" },
  
  // Compliance Resources (FREE)
  { name: "MUI Reporting Guide", description: "Basic incident reporting guidance", free: true, growth: true, professional: true, agency: true, enterprise: true, category: "compliance" },
  { name: "Waiver Comparison Tool", description: "Compare IO, Level One, SELF waivers", free: true, growth: true, professional: true, agency: true, enterprise: true, category: "compliance" },
  { name: "LifeCourse Framework", description: "Person-centered planning resources", free: true, growth: true, professional: true, agency: true, enterprise: true, category: "compliance" },
  { name: "DODD Changes Feed", description: "Stay updated on regulatory changes", free: "Basic", growth: "Basic", professional: "Full", agency: "Full", enterprise: "Full + Alerts", category: "compliance" },
  { name: "Billable Services Guide", description: "Revenue opportunity education", free: true, growth: true, professional: true, agency: true, enterprise: true, category: "compliance" },
  
  // Tools (PAID)
  { name: "Compliance Calendar", description: "Track deadlines and events", free: false, growth: true, professional: true, agency: true, enterprise: true, category: "tools" },
  { name: "Idea Evaluator (AI)", description: "Evaluate service expansion ideas", free: false, growth: "5/month", professional: "Unlimited", agency: "Unlimited", enterprise: "Unlimited", category: "tools" },
  { name: "Saved Ideas Dashboard", description: "Track and manage your ideas", free: false, growth: true, professional: true, agency: true, enterprise: true, category: "tools" },
  { name: "Certification Tracker", description: "Track staff certifications", free: false, growth: false, professional: true, agency: true, enterprise: true, category: "tools" },
  { name: "Site Prep Checklist", description: "Prepare for surveys", free: false, growth: false, professional: true, agency: true, enterprise: true, category: "tools" },
  { name: "PDF Exports", description: "Export reports and documents", free: false, growth: false, professional: true, agency: true, enterprise: true, category: "tools" },
  { name: "Live DODD Data Sync", description: "Real-time regulatory updates", free: false, growth: false, professional: true, agency: true, enterprise: true, category: "tools" },
  
  // Advanced Features (PAID - Agency+)
  { name: "Document Vault", description: "Secure document storage", free: false, growth: false, professional: false, agency: "10GB", enterprise: "Unlimited", category: "advanced" },
  { name: "POC Helper", description: "Plan of Correction assistance", free: false, growth: false, professional: false, agency: true, enterprise: true, category: "advanced" },
  { name: "I WILL™ Tracker", description: "Goal setting and accountability", free: false, growth: false, professional: false, agency: true, enterprise: true, category: "advanced" },
  { name: "AI Compliance Assistant", description: "Get answers to compliance questions", free: false, growth: false, professional: false, agency: true, enterprise: true, category: "advanced" },
  { name: "Agency Startup Guide", description: "Full agency launch guidance", free: false, growth: false, professional: false, agency: true, enterprise: true, category: "advanced" },
  { name: "MUI Investigation Tools", description: "Full incident management", free: false, growth: false, professional: true, agency: true, enterprise: true, category: "advanced" },
  
  // Team Features (Enterprise)
  { name: "Team Management", description: "Manage multiple users", free: false, growth: false, professional: false, agency: true, enterprise: true, category: "team" },
  { name: "Command Dashboard", description: "Multi-agency oversight", free: false, growth: false, professional: false, agency: false, enterprise: true, category: "team" },
  { name: "Progress Analytics", description: "Advanced reporting", free: false, growth: false, professional: false, agency: false, enterprise: true, category: "team" },
  { name: "Priority Support", description: "24/7 dedicated support", free: false, growth: false, professional: false, agency: false, enterprise: true, category: "team" },
];

const TIER_INFO = [
  { id: "free", name: "Free", price: "$0", icon: Zap, color: "text-muted-foreground" },
  { id: "growth", name: "Growth", price: "$627/quarter", icon: Star, color: "text-primary" },
  { id: "professional", name: "Professional", price: "$1,047/quarter", icon: Sparkles, color: "text-primary", popular: true },
  { id: "agency", name: "Agency", price: "$1,467/quarter", icon: Crown, color: "text-accent" },
  { id: "enterprise", name: "Enterprise", price: "Contact Sales", icon: Building2, color: "text-primary" },
];

const CATEGORY_LABELS: Record<string, string> = {
  core: "Core Features",
  compliance: "Compliance Resources",
  tools: "Productivity Tools",
  advanced: "Advanced Features",
  team: "Team & Enterprise",
};

function FeatureValue({ value }: { value: boolean | string }) {
  if (value === true) {
    return <Check className="h-5 w-5 text-primary mx-auto" />;
  }
  if (value === false) {
    return <X className="h-5 w-5 text-muted-foreground/30 mx-auto" />;
  }
  return <span className="text-xs font-medium text-center block">{value}</span>;
}

export function FeatureComparisonTable() {
  const categories = ["core", "compliance", "tools", "advanced", "team"] as const;
  
  return (
    <Card className="overflow-hidden">
      <CardHeader className="bg-muted/30">
        <CardTitle className="text-2xl font-display">Feature Comparison</CardTitle>
        <CardDescription>
          See exactly what's included in each plan. Free tier includes essential compliance resources.
        </CardDescription>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead className="w-[280px] font-semibold">Feature</TableHead>
                {TIER_INFO.map((tier) => {
                  const Icon = tier.icon;
                  return (
                    <TableHead key={tier.id} className="text-center min-w-[80px] sm:min-w-[100px]">
                      <div className="flex flex-col items-center gap-1">
                        <Icon className={cn("h-4 w-4 sm:h-5 sm:w-5", tier.color)} />
                        <span className="font-semibold text-[10px] sm:text-xs whitespace-nowrap">{tier.name}</span>
                        <span className="text-[10px] sm:text-xs text-muted-foreground whitespace-nowrap">{tier.price}</span>
                        {tier.popular && (
                          <Badge variant="default" className="text-[8px] sm:text-[10px] px-1 sm:px-1.5 py-0 whitespace-nowrap">
                            Popular
                          </Badge>
                        )}
                      </div>
                    </TableHead>
                  );
                })}
              </TableRow>
            </TableHeader>
            <TableBody>
              {categories.map((category) => {
                const categoryFeatures = FEATURES.filter(f => f.category === category);
                return (
                  <>
                    <TableRow key={category} className="bg-muted/20">
                      <TableCell colSpan={6} className="font-semibold text-sm py-2">
                        {CATEGORY_LABELS[category]}
                        {category === "compliance" && (
                          <Badge variant="secondary" className="ml-2 text-[10px]">
                            Mostly Free
                          </Badge>
                        )}
                        {category === "tools" && (
                          <Badge variant="outline" className="ml-2 text-[10px]">
                            Paid
                          </Badge>
                        )}
                      </TableCell>
                    </TableRow>
                    {categoryFeatures.map((feature) => (
                      <TableRow key={feature.name} className="hover:bg-muted/30">
                        <TableCell>
                          <div>
                            <span className="font-medium">
                              {featureTooltips[feature.name] ? (
                                <TooltipProvider>
                                  <Tooltip>
                                    <TooltipTrigger className="flex items-center gap-1.5 text-left">
                                      {feature.name}
                                      <Info className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                                    </TooltipTrigger>
                                    <TooltipContent side="right" className="max-w-[260px]">
                                      <p className="text-xs">{featureTooltips[feature.name]}</p>
                                    </TooltipContent>
                                  </Tooltip>
                                </TooltipProvider>
                              ) : (
                                feature.name
                              )}
                            </span>
                            {feature.description && (
                              <p className="text-xs text-muted-foreground">{feature.description}</p>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="text-center">
                          <FeatureValue value={feature.free} />
                        </TableCell>
                        <TableCell className="text-center">
                          <FeatureValue value={feature.growth} />
                        </TableCell>
                        <TableCell className="text-center bg-primary/5">
                          <FeatureValue value={feature.professional} />
                        </TableCell>
                        <TableCell className="text-center">
                          <FeatureValue value={feature.agency} />
                        </TableCell>
                        <TableCell className="text-center">
                          <FeatureValue value={feature.enterprise} />
                        </TableCell>
                      </TableRow>
                    ))}
                  </>
                );
              })}
            </TableBody>
          </Table>
        </div>
        
        {/* CTA Row */}
        <div className="p-6 bg-muted/30 border-t">
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Button asChild size="lg">
              <Link to="/auth">
                Start Free
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link to="/consultation">
                Talk to Sales
              </Link>
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
