import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { 
  FileText, 
  CheckCircle2, 
  Clock, 
  AlertTriangle,
  ArrowRight,
  Filter
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  PaperworkWorkflow,
  PaperworkTTSInstructions,
  PaperworkPhaseChecklist,
  PaperworkDependencyMap,
  PhaseTTSNarration,
  PlaybookDemoBanner,
  PlaybookPitfalls,
  PlaybookToolFrequency,
  GroupCoachingSignup,
  type DemoScenarioData,
  DEMO_SCENARIOS
} from "@/components/paperwork-playbook";
import { useDemo } from "@/contexts/DemoContext";
import { DemoModeActivationTip } from "@/components/DemoModeActivationTip";
import { GroupCoachingSessionManager } from "@/components/group-coaching/GroupCoachingSessionManager";
import { useAuth } from "@/hooks/useAuth";

const PROVIDER_TYPES = [
  { value: "all", label: "All Provider Types" },
  { value: "group-home", label: "Group Home (Residential)" },
  { value: "shared-living", label: "Shared Living" },
  { value: "independent", label: "Independent Provider" },
  { value: "agency", label: "Agency Provider (Non-Medical)" },
  { value: "icf", label: "ICF/IID" },
  { value: "home-health", label: "Home Health" },
  { value: "nemt", label: "Medical Transportation (NEMT)" },
  { value: "adult-day", label: "Adult Day Services" },
  { value: "money-manager", label: "Money Manager/Rep Payee" },
  { value: "youth-housing", label: "Youth Housing" },
];

export default function PaperworkPlaybookPage() {
  const [selectedProvider, setSelectedProvider] = useState("all");
  const [activePhase, setActivePhase] = useState("pre-launch");
  const [demoScenario, setDemoScenario] = useState<DemoScenarioData | null>(null);
  const { isDemoMode } = useDemo();
  const { isAdmin } = useAuth();

  // Auto-load demo scenario when global demo mode is enabled
  useEffect(() => {
    if (isDemoMode && !demoScenario) {
      // Load the first demo scenario by default
      const defaultScenario = DEMO_SCENARIOS[0];
      setDemoScenario(defaultScenario);
      setSelectedProvider(defaultScenario.providerType);
      setActivePhase(defaultScenario.phase);
    } else if (!isDemoMode && demoScenario) {
      // Clear demo scenario when demo mode is disabled
      setDemoScenario(null);
      setSelectedProvider("all");
      setActivePhase("pre-launch");
    }
  }, [isDemoMode, demoScenario]);

  // When demo scenario changes, update filters to match
  const handleScenarioChange = (scenario: DemoScenarioData | null) => {
    setDemoScenario(scenario);
    if (scenario) {
      setSelectedProvider(scenario.providerType);
      setActivePhase(scenario.phase);
    }
  };

  // Handle demo refresh
  const handleDemoRefresh = () => {
    if (demoScenario) {
      // Reset to the same scenario (triggers re-render of checklist)
      setDemoScenario({ ...demoScenario });
    } else if (isDemoMode) {
      const defaultScenario = DEMO_SCENARIOS[0];
      setDemoScenario(defaultScenario);
      setSelectedProvider(defaultScenario.providerType);
      setActivePhase(defaultScenario.phase);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      <div className="container px-4 py-8 max-w-7xl mx-auto">
        {/* Demo Mode Banner - handled globally in AppLayout */}

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 rounded-xl bg-primary/10">
              <FileText className="h-8 w-8 text-primary" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-foreground">Paperwork Playbook</h1>
              <p className="text-muted-foreground">
                Your guided roadmap through HCBS documentation requirements
              </p>
            </div>
          </div>

          {/* TTS Instructions */}
          <PaperworkTTSInstructions />
        </motion.div>

        {/* Demo Mode Activation Tip */}
        <DemoModeActivationTip
          description="sample paperwork scenarios and documentation checklists"
          className="mb-6"
        />

        {/* Demo Scenario Selector (only show when NOT in global demo mode - it uses DemoModeBanner instead) */}
        {!isDemoMode && (
          <PlaybookDemoBanner 
            onScenarioChange={handleScenarioChange}
            selectedScenario={demoScenario}
          />
        )}
        
        {/* Scenario Switcher when in demo mode */}
        {isDemoMode && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6"
          >
            <Card className="border-gold/30 bg-gold/5">
              <CardContent className="py-4">
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                  <div className="flex items-center gap-2 text-sm font-medium text-gold">
                    <FileText className="h-4 w-4" />
                    Demo Scenario:
                  </div>
                  <Select 
                    value={demoScenario?.id || ""} 
                    onValueChange={(id) => {
                      const scenario = DEMO_SCENARIOS.find(s => s.id === id);
                      if (scenario) handleScenarioChange(scenario);
                    }}
                  >
                    <SelectTrigger className="w-full sm:w-[300px] border-gold/30">
                      <SelectValue placeholder="Select a scenario..." />
                    </SelectTrigger>
                    <SelectContent>
                      {DEMO_SCENARIOS.map((scenario) => (
                        <SelectItem key={scenario.id} value={scenario.id}>
                          {scenario.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Provider Filter */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-6"
        >
          <Card className="border-primary/20">
            <CardContent className="py-4">
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                  <Filter className="h-4 w-4" />
                  Filter by Provider Type:
                </div>
                <Select value={selectedProvider} onValueChange={setSelectedProvider}>
                  <SelectTrigger className="w-full sm:w-[280px]">
                    <SelectValue placeholder="Select provider type" />
                  </SelectTrigger>
                  <SelectContent>
                    {PROVIDER_TYPES.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {isDemoMode && demoScenario && (
                  <span className="text-xs text-muted-foreground">
                    Demo: {demoScenario.county} County scenario
                  </span>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Visual Workflow */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="mb-8"
        >
          <PaperworkWorkflow 
            activePhase={activePhase} 
            onPhaseSelect={setActivePhase} 
          />
        </motion.div>

        {/* Phase Tabs */}
        <Tabs value={activePhase} onValueChange={setActivePhase} className="space-y-6">
          <TabsList className="grid grid-cols-2 lg:grid-cols-4 gap-2 h-auto p-1">
            <TabsTrigger value="pre-launch" className="data-[state=active]:bg-amber-500/20 data-[state=active]:text-amber-700 py-3">
              <Clock className="h-4 w-4 mr-2" />
              Pre-Launch
            </TabsTrigger>
            <TabsTrigger value="day-1-30" className="data-[state=active]:bg-blue-500/20 data-[state=active]:text-blue-700 py-3">
              <ArrowRight className="h-4 w-4 mr-2" />
              Day 1-30
            </TabsTrigger>
            <TabsTrigger value="ongoing" className="data-[state=active]:bg-emerald-500/20 data-[state=active]:text-emerald-700 py-3">
              <CheckCircle2 className="h-4 w-4 mr-2" />
              Ongoing
            </TabsTrigger>
            <TabsTrigger value="audit-ready" className="data-[state=active]:bg-purple-500/20 data-[state=active]:text-purple-700 py-3">
              <AlertTriangle className="h-4 w-4 mr-2" />
              Audit-Ready
            </TabsTrigger>
          </TabsList>

          <TabsContent value="pre-launch">
            <div className="space-y-4">
              <div className="flex justify-end">
                <PhaseTTSNarration phase="pre-launch" />
              </div>
              <PaperworkPhaseChecklist 
                phase="pre-launch" 
                providerType={selectedProvider}
                demoScenario={demoScenario}
              />
            </div>
          </TabsContent>

          <TabsContent value="day-1-30">
            <div className="space-y-4">
              <div className="flex justify-end">
                <PhaseTTSNarration phase="day-1-30" />
              </div>
              <PaperworkPhaseChecklist 
                phase="day-1-30" 
                providerType={selectedProvider}
                demoScenario={demoScenario}
              />
            </div>
          </TabsContent>

          <TabsContent value="ongoing">
            <div className="space-y-4">
              <div className="flex justify-end">
                <PhaseTTSNarration phase="ongoing" />
              </div>
              <PaperworkPhaseChecklist 
                phase="ongoing" 
                providerType={selectedProvider}
                demoScenario={demoScenario}
              />
            </div>
          </TabsContent>

          <TabsContent value="audit-ready">
            <div className="space-y-4">
              <div className="flex justify-end">
                <PhaseTTSNarration phase="audit-ready" />
              </div>
              <PaperworkPhaseChecklist 
                phase="audit-ready" 
                providerType={selectedProvider}
                demoScenario={demoScenario}
              />
            </div>
          </TabsContent>
        </Tabs>

        {/* Dependency Map */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mt-8"
        >
          <PaperworkDependencyMap providerType={selectedProvider} />
        </motion.div>

        {/* Common Pitfalls Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mt-8"
        >
          <PlaybookPitfalls />
        </motion.div>

        {/* Tool Frequency Guide */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="mt-8"
        >
          <PlaybookToolFrequency />
        </motion.div>

        {/* Group Coaching Signup */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="mt-8"
        >
          <GroupCoachingSignup />
        </motion.div>

        {/* Group Coaching Session Manager — admin only */}
        {isAdmin && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            className="mt-8"
          >
            <GroupCoachingSessionManager />
          </motion.div>
        )}
      </div>
    </div>
  );
}
