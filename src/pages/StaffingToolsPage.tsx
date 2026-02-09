import { Helmet } from "react-helmet-async";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Users, Calculator, Scale, ArrowLeft, Brain } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate, useSearchParams } from "react-router-dom";
import { PositionTemplateLibrary } from "@/components/agency-lifecycle/PositionTemplateLibrary";
import { SalaryBenchmarkCalculator } from "@/components/agency-lifecycle/SalaryBenchmarkCalculator";
import { CompetitorOfferComparison } from "@/components/agency-lifecycle/CompetitorOfferComparison";
import { KnowledgeLossCalculator } from "@/components/agency-lifecycle/KnowledgeLossCalculator";

export default function StaffingToolsPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get("tab") || "positions";

  const handleTabChange = (value: string) => {
    setSearchParams({ tab: value });
  };

  return (
    <>
      <Helmet>
        <title>Staffing Tools | FocusOS</title>
        <meta name="description" content="Position templates, salary benchmarks, knowledge loss calculator, and competitor offer comparison tools for Ohio I/DD agencies." />
      </Helmet>

      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <div className="flex items-center gap-4 mb-6">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold">Staffing Tools</h1>
            <p className="text-muted-foreground">
              Position templates, salary benchmarks, and competitive analysis
            </p>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={handleTabChange} className="space-y-6">
          <TabsList className="flex flex-wrap h-auto gap-1 p-1 w-full">
            <TabsTrigger value="positions" className="flex items-center gap-1.5 text-xs sm:text-sm flex-1 min-w-[80px]">
              <Users className="h-4 w-4" />
              <span className="hidden sm:inline">Position Templates</span>
              <span className="sm:hidden">Positions</span>
            </TabsTrigger>
            <TabsTrigger value="benchmark" className="flex items-center gap-1.5 text-xs sm:text-sm flex-1 min-w-[80px]">
              <Calculator className="h-4 w-4" />
              <span className="hidden sm:inline">Salary Benchmark</span>
              <span className="sm:hidden">Benchmark</span>
            </TabsTrigger>
            <TabsTrigger value="competitor" className="flex items-center gap-1.5 text-xs sm:text-sm flex-1 min-w-[80px]">
              <Scale className="h-4 w-4" />
              <span className="hidden sm:inline">Competitor Compare</span>
              <span className="sm:hidden">Compare</span>
            </TabsTrigger>
            <TabsTrigger value="knowledge" className="flex items-center gap-1.5 text-xs sm:text-sm flex-1 min-w-[80px]">
              <Brain className="h-4 w-4" />
              <span className="hidden sm:inline">Knowledge Loss</span>
              <span className="sm:hidden">Knowledge</span>
            </TabsTrigger>
          </TabsList>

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
      </div>
    </>
  );
}
