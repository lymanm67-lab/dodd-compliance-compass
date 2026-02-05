import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { 
  Volume2, VolumeX, ChevronDown, Info,
  DollarSign, Activity, Trophy, Calculator, Bell,
  BarChart3, Sparkles
} from "lucide-react";
import { speakText, stopSpeaking, waitForVoices } from "@/lib/speechUtils";
import { useDemo } from "@/contexts/DemoContext";

const TTS_SCRIPT = `Welcome to the Industry Analytics Dashboard. This powerful tool helps Ohio I/D/D providers make data-driven decisions.

The D-S-P Compensation Survey tab lets you submit anonymous wage data and receive benchmark reports comparing your compensation to regional averages. This free survey helps build accurate Ohio compensation data.

The Provider Health Score tab provides weekly compliance pulse checks across five key areas: compliance, training, documentation, billing, and staffing. Your score shows how you compare to other Ohio providers.

The Peer Benchmarking tab ranks your agency against state medians across metrics like staff retention, billing accuracy, and training compliance. See exactly where you excel and where to improve.

The R-O-I Calculator quantifies your platform savings by analyzing time saved on compliance tasks, reduced turnover costs, and recovered billing revenue.

For Enterprise users, Churn Prediction Alerts provide A-I powered early warnings for at-risk accounts with recommended intervention actions.

All data is anonymized and aggregated to provide accurate industry benchmarks while protecting provider confidentiality.`;

export function AnalyticsDashboardOverview() {
  const [isOpen, setIsOpen] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voicesReady, setVoicesReady] = useState(false);
  const { isDemoMode } = useDemo();

  useEffect(() => {
    waitForVoices().then((voices) => {
      setVoicesReady(voices.length > 0);
    });

    return () => {
      stopSpeaking();
    };
  }, []);

  const handleSpeak = () => {
    if (isSpeaking) {
      stopSpeaking();
      setIsSpeaking(false);
    } else {
      speakText(TTS_SCRIPT);
      setIsSpeaking(true);
      
      // Listen for speech end
      if (window.speechSynthesis) {
        const checkSpeaking = setInterval(() => {
          if (!window.speechSynthesis.speaking) {
            setIsSpeaking(false);
            clearInterval(checkSpeaking);
          }
        }, 500);
      }
    }
  };

  const features = [
    {
      icon: DollarSign,
      title: "DSP Compensation Survey",
      description: "Submit anonymous wage data and get regional benchmark reports",
      color: "text-blue-600",
      access: "Free",
    },
    {
      icon: Activity,
      title: "Provider Health Score",
      description: "Weekly compliance pulse checks across 5 operational areas",
      color: "text-green-600",
      access: "Growth+",
    },
    {
      icon: Trophy,
      title: "Peer Benchmarking",
      description: "Rank against Ohio providers on key performance metrics",
      color: "text-amber-600",
      access: "Growth+",
    },
    {
      icon: Calculator,
      title: "ROI Calculator",
      description: "Quantify time savings, reduced turnover, and revenue recovery",
      color: "text-emerald-600",
      access: "Growth+",
    },
    {
      icon: Bell,
      title: "Churn Prediction",
      description: "AI-powered early warnings with intervention recommendations",
      color: "text-red-600",
      access: "Enterprise",
    },
  ];

  return (
    <Card className="border-indigo-500/20 bg-gradient-to-r from-indigo-500/5 to-purple-500/5 mb-6">
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <CollapsibleTrigger asChild>
          <CardContent className="p-4 cursor-pointer hover:bg-muted/50 transition-colors">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-indigo-500/10">
                  <BarChart3 className="h-5 w-5 text-indigo-600" />
                </div>
                <div>
                  <h3 className="font-semibold flex items-center gap-2">
                    About DSP Survey Analytics
                    <Info className="h-4 w-4 text-muted-foreground" />
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Data-driven insights for Ohio I/DD providers
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {voicesReady && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSpeak();
                    }}
                    className={isSpeaking ? "text-primary" : ""}
                  >
                    {isSpeaking ? (
                      <VolumeX className="h-4 w-4" />
                    ) : (
                      <Volume2 className="h-4 w-4" />
                    )}
                  </Button>
                )}
                <ChevronDown className={`h-5 w-5 transition-transform ${isOpen ? "rotate-180" : ""}`} />
              </div>
            </div>
          </CardContent>
        </CollapsibleTrigger>
        
        <CollapsibleContent>
          <CardContent className="pt-0 pb-4 px-4">
            <div className="border-t pt-4 space-y-4">
              {/* Demo Mode Notice */}
              {isDemoMode && (
                <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-emerald-500" />
                  <span className="text-sm text-emerald-700 dark:text-emerald-300">
                    Demo Mode Active — Sample data loaded to explore all analytics features
                  </span>
                </div>
              )}

              {/* Feature Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {features.map((feature) => (
                  <div
                    key={feature.title}
                    className="p-3 rounded-lg border bg-card hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-start gap-3">
                      <feature.icon className={`h-5 w-5 ${feature.color} mt-0.5`} />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-medium text-sm">{feature.title}</span>
                          <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                            {feature.access}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground">{feature.description}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* How It Works */}
              <div className="bg-muted/50 rounded-lg p-4">
                <h4 className="font-medium text-sm mb-2">How It Works</h4>
                <ul className="text-xs text-muted-foreground space-y-1">
                  <li>• <strong>Submit Data:</strong> Anonymous compensation surveys build accurate regional benchmarks</li>
                  <li>• <strong>Get Insights:</strong> Compare your metrics against Ohio providers</li>
                  <li>• <strong>Take Action:</strong> Prioritized recommendations help you improve</li>
                  <li>• <strong>Track Progress:</strong> Monitor your health score trends over time</li>
                </ul>
              </div>

              <p className="text-xs text-muted-foreground text-center">
                All provider data is anonymized and aggregated to protect confidentiality while providing accurate industry benchmarks.
              </p>
            </div>
          </CardContent>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  );
}
