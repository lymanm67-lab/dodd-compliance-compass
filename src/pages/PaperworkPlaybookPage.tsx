import { useState } from "react";
import { motion } from "framer-motion";
import { 
  FileText, 
  CheckCircle2, 
  Clock, 
  AlertTriangle,
  ArrowRight,
  Filter,
  Volume2
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PaperworkWorkflow } from "@/components/paperwork-playbook/PaperworkWorkflow";
import { PaperworkTTSInstructions } from "@/components/paperwork-playbook/PaperworkTTSInstructions";
import { PaperworkPhaseChecklist } from "@/components/paperwork-playbook/PaperworkPhaseChecklist";
import { PaperworkDependencyMap } from "@/components/paperwork-playbook/PaperworkDependencyMap";
import { useDemo } from "@/contexts/DemoContext";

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
  const { isDemoMode } = useDemo();

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      <div className="container px-4 py-8 max-w-7xl mx-auto">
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
            <PaperworkPhaseChecklist 
              phase="pre-launch" 
              providerType={selectedProvider}
            />
          </TabsContent>

          <TabsContent value="day-1-30">
            <PaperworkPhaseChecklist 
              phase="day-1-30" 
              providerType={selectedProvider}
            />
          </TabsContent>

          <TabsContent value="ongoing">
            <PaperworkPhaseChecklist 
              phase="ongoing" 
              providerType={selectedProvider}
            />
          </TabsContent>

          <TabsContent value="audit-ready">
            <PaperworkPhaseChecklist 
              phase="audit-ready" 
              providerType={selectedProvider}
            />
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
      </div>
    </div>
  );
}
