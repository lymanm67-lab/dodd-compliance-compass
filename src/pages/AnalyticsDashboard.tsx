import { Helmet } from "react-helmet-async";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  BarChart3, DollarSign, Activity, Trophy, 
  Calculator, Bell, ArrowLeft
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate, useSearchParams } from "react-router-dom";
import { 
  DSPCompensationSurvey, 
  ProviderHealthScore, 
  PeerBenchmarking, 
  ROICalculator,
  ChurnPredictionAlerts,
  AnalyticsDashboardOverview,
  AnalyticsDemoBanner,
  DSPSurveyTTSNavigation
} from "@/components/analytics";
import { useAuth } from "@/hooks/useAuth";
import { useDemo } from "@/contexts/DemoContext";

export default function AnalyticsDashboard() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { isAdmin } = useAuth();
  const { isDemoMode } = useDemo();
  
  const activeTab = searchParams.get("tab") || "survey";
  
  const handleTabChange = (value: string) => {
    setSearchParams({ tab: value });
  };

  return (
    <>
      <Helmet>
        <title>Industry Analytics | FocusOS</title>
        <meta name="description" content="DSP compensation benchmarks, provider health scores, peer rankings, and ROI calculator for Ohio I/DD agencies." />
      </Helmet>

      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <div className="flex items-center gap-4 mb-6">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold">DSP Survey</h1>
            <p className="text-muted-foreground">
              Industry benchmarks, health scores, and ROI insights
            </p>
          </div>
        </div>

        {/* TTS Overview Section */}
        <AnalyticsDashboardOverview />

        {/* Demo Banner */}
        <AnalyticsDemoBanner />

        <Tabs value={activeTab} onValueChange={handleTabChange} className="space-y-6">
          <TabsList className="flex flex-wrap h-auto gap-1 p-1 w-full">
            <TabsTrigger value="survey" className="flex items-center gap-1.5 text-xs sm:text-sm flex-1 min-w-[100px]">
              <DollarSign className="h-4 w-4" />
              <span className="hidden sm:inline">DSP Survey</span>
              <span className="sm:hidden">Survey</span>
            </TabsTrigger>
            <TabsTrigger value="health" className="flex items-center gap-1.5 text-xs sm:text-sm flex-1 min-w-[100px]">
              <Activity className="h-4 w-4" />
              <span className="hidden sm:inline">Health Score</span>
              <span className="sm:hidden">Health</span>
            </TabsTrigger>
            <TabsTrigger value="benchmark" className="flex items-center gap-1.5 text-xs sm:text-sm flex-1 min-w-[100px]">
              <Trophy className="h-4 w-4" />
              <span className="hidden sm:inline">Peer Rankings</span>
              <span className="sm:hidden">Rankings</span>
            </TabsTrigger>
            <TabsTrigger value="roi" className="flex items-center gap-1.5 text-xs sm:text-sm flex-1 min-w-[100px]">
              <Calculator className="h-4 w-4" />
              <span className="hidden sm:inline">ROI Calculator</span>
              <span className="sm:hidden">ROI</span>
            </TabsTrigger>
            {isAdmin && (
              <TabsTrigger value="churn" className="flex items-center gap-1.5 text-xs sm:text-sm flex-1 min-w-[100px]">
                <Bell className="h-4 w-4" />
                <span className="hidden sm:inline">Churn Alerts</span>
                <span className="sm:hidden">Alerts</span>
              </TabsTrigger>
            )}
          </TabsList>

          {/* Tab-specific TTS Navigation */}
          <DSPSurveyTTSNavigation activeTab={activeTab} />

          <TabsContent value="survey">
            <DSPCompensationSurvey />
          </TabsContent>

          <TabsContent value="health">
            <ProviderHealthScore />
          </TabsContent>

          <TabsContent value="benchmark">
            <PeerBenchmarking />
          </TabsContent>

          <TabsContent value="roi">
            <ROICalculator />
          </TabsContent>

          {isAdmin && (
            <TabsContent value="churn">
              <ChurnPredictionAlerts />
            </TabsContent>
          )}
        </Tabs>
      </div>
    </>
  );
}
