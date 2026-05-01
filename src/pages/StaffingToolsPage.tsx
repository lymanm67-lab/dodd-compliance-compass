import { PageSEOConfig } from "@/components/seo/PageSEO";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Users, Calculator, Scale, ArrowLeft, Brain, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate, useSearchParams } from "react-router-dom";
import { PositionTemplateLibrary } from "@/components/agency-lifecycle/PositionTemplateLibrary";
import { SalaryBenchmarkCalculator } from "@/components/agency-lifecycle/SalaryBenchmarkCalculator";
import { CompetitorOfferComparison } from "@/components/agency-lifecycle/CompetitorOfferComparison";
import { KnowledgeLossCalculator } from "@/components/agency-lifecycle/KnowledgeLossCalculator";
import { StaffingToolsTTS } from "@/components/staffing-tools/StaffingToolsTTS";
import { StaffingToolsDemoContent } from "@/components/staffing-tools/StaffingToolsDemoContent";
import { DemoModeActivationTip } from "@/components/DemoModeActivationTip";
import { useDemo } from "@/contexts/DemoContext";
import { Badge } from "@/components/ui/badge";
import { FlaskConical } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

const TABS = [
  { value: "positions", label: "Position Templates", shortLabel: "Positions", icon: Users },
  { value: "benchmark", label: "Salary Benchmark", shortLabel: "Benchmark", icon: Calculator },
  { value: "competitor", label: "Competitor Compare", shortLabel: "Compare", icon: Scale },
  { value: "knowledge", label: "Knowledge Loss", shortLabel: "Knowledge", icon: Brain },
] as const;

export default function StaffingToolsPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get("tab") || "positions";
  const { isDemoMode } = useDemo();

  const handleTabChange = (value: string) => {
    setSearchParams({ tab: value });
  };

  return (
    <>
      <PageSEOConfig page="staffingTools" />

      <div className="container mx-auto px-3 sm:px-4 py-4 sm:py-8 max-w-6xl">
        <div className="flex items-center gap-2 sm:gap-4 mb-4 sm:mb-6">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)} className="h-8 w-8 sm:h-10 sm:w-10 shrink-0">
            <ArrowLeft className="h-4 w-4 sm:h-5 sm:w-5" />
          </Button>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-lg sm:text-2xl font-bold truncate">Staffing Tools</h1>
              {isDemoMode && (
                <Badge variant="outline" className="text-[10px] bg-orange-100 text-orange-700 border-orange-300 shrink-0">
                  <FlaskConical className="h-2.5 w-2.5 mr-1" />
                  Demo
                </Badge>
              )}
            </div>
            <p className="text-xs sm:text-sm text-muted-foreground truncate">
              <span className="hidden sm:inline">Position templates, salary benchmarks, and competitive analysis</span>
              <span className="sm:hidden">Templates, benchmarks & analysis</span>
            </p>
          </div>
        </div>

        {/* Demo activation tip - only when demo mode is OFF */}
        <DemoModeActivationTip
          description="staffing scenarios, salary benchmarks, TTS narration, and common pitfalls"
          className="mb-4 sm:mb-6"
        />

        {/* Applicant Sourcing CTA - admin-only outbound module */}
        <Card className="mb-4 sm:mb-6 border-violet-200 bg-gradient-to-r from-violet-50 to-fuchsia-50 cursor-pointer hover:shadow-md transition-shadow" onClick={() => navigate("/staffing-tools/applicant-sourcing")}>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center shrink-0">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-sm">AI Applicant Sourcing <Badge variant="outline" className="ml-1 text-[10px] bg-amber-100 text-amber-700 border-amber-300">Admin · Beta</Badge></h3>
              <p className="text-xs text-muted-foreground truncate">Pull DSP & caregiver leads from Indeed, ZipRecruiter & SimplyHired, scored by AI</p>
            </div>
            <Button size="sm" variant="outline" className="shrink-0">Open →</Button>
          </CardContent>
        </Card>

        {/* TTS Audio Guide - only in demo mode */}
        <StaffingToolsTTS />

        <Tabs value={activeTab} onValueChange={handleTabChange} className="space-y-4 sm:space-y-6">
          <TooltipProvider delayDuration={0}>
            <TabsList className="flex h-auto gap-1 p-1 w-full">
              {TABS.map((tab) => (
                <Tooltip key={tab.value}>
                  <TooltipTrigger asChild>
                    <TabsTrigger
                      value={tab.value}
                      className="flex items-center gap-1.5 text-xs sm:text-sm flex-1 min-w-0 px-2 sm:px-3"
                    >
                      <tab.icon className="h-4 w-4 shrink-0" />
                      <span className="hidden md:inline truncate">{tab.label}</span>
                      <span className="hidden sm:inline md:hidden truncate">{tab.shortLabel}</span>
                    </TabsTrigger>
                  </TooltipTrigger>
                  <TooltipContent side="bottom" className="text-xs px-2 py-1 sm:hidden">
                    {tab.label}
                  </TooltipContent>
                </Tooltip>
              ))}
            </TabsList>
          </TooltipProvider>

          <TabsContent value="positions">
            <PositionTemplateLibrary />
          </TabsContent>

          <TabsContent value="benchmark">
            <SalaryBenchmarkCalculator />
          </TabsContent>

          <TabsContent value="competitor">
            <CompetitorOfferComparison />
          </TabsContent>

          <TabsContent value="knowledge">
            <KnowledgeLossCalculator />
          </TabsContent>
        </Tabs>

        {/* Scenarios & Pitfalls - only in demo mode */}
        <div className="mt-4 sm:mt-6">
          <StaffingToolsDemoContent />
        </div>
      </div>
    </>
  );
}
