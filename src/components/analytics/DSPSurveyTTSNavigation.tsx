import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Volume2, VolumeX, Pause, Play, ChevronDown, Navigation } from "lucide-react";
import { speakText, stopSpeaking, pauseSpeaking, resumeSpeaking, waitForVoices } from "@/lib/speechUtils";

interface DSPSurveyTTSNavigationProps {
  activeTab: string;
}

const TAB_SCRIPTS: Record<string, { title: string; script: string }> = {
  survey: {
    title: "DSP Compensation Survey",
    script: `You're on the D-S-P Compensation Survey tab. This free, anonymous survey helps build accurate Ohio compensation data.

To participate: Enter your agency's hourly wage range for Direct Support Professionals, including minimum, average, and maximum wages. Select your Ohio region and county. Indicate which benefits you offer, such as health insurance, paid time off, and retirement plans.

After submitting, you'll receive a benchmark report comparing your compensation to regional averages. The survey takes about 2 minutes to complete. Your data is anonymized and helps all Ohio providers access better compensation insights.

Use the regional filter to view benchmarks for your specific area. The data visualization shows wage distributions, percentiles, and benefit offerings across participating agencies.`
  },
  health: {
    title: "Provider Health Score",
    script: `You're on the Provider Health Score tab. This provides weekly compliance pulse checks across five key operational areas.

The five scoring areas are: Compliance status, covering certifications and regulatory requirements. Training completion rates for your staff. Documentation quality and timeliness. Billing accuracy and submission rates. And staffing levels including turnover metrics.

Each area is scored from 0 to 100, and your overall health score is a weighted average. Scores above 80 are excellent, 60 to 80 need attention, and below 60 require immediate action.

Compare your scores to Ohio provider averages and track trends over time. The system highlights your strongest areas and provides actionable recommendations for improvement.`
  },
  benchmark: {
    title: "Peer Benchmarking",
    script: `You're on the Peer Benchmarking tab. This ranks your agency against Ohio state medians across key performance metrics.

The benchmarking categories include: Staff retention rate compared to industry average. Billing accuracy and claim acceptance rates. Training compliance percentages. Documentation timeliness. And overall operational efficiency.

Your percentile ranking shows where you stand. The 75th percentile or higher means you're outperforming most providers. The 25th to 75th percentile is average. Below the 25th percentile indicates areas needing significant improvement.

Use these insights to prioritize improvement efforts. Click any metric for detailed breakdowns and specific recommendations to move up in the rankings.`
  },
  roi: {
    title: "ROI Calculator",
    script: `You're on the R-O-I Calculator tab. This quantifies your platform savings across three key areas.

First, Time Savings: Calculate hours saved on compliance tasks, documentation, and training administration. The calculator estimates your hourly labor cost to show dollar value saved.

Second, Turnover Reduction: Enter your current turnover rate and staff count. The calculator shows potential savings from reduced recruitment, training, and onboarding costs.

Third, Revenue Recovery: Estimate recovered billing revenue from reduced claim denials, faster submissions, and improved documentation.

Adjust the sliders to match your agency's situation. The total annual R-O-I estimate helps justify platform investment and measure ongoing value. Many agencies see R-O-I within the first 3 to 6 months.`
  },
  churn: {
    title: "Churn Prediction Alerts",
    script: `You're on the Churn Prediction Alerts tab. This Enterprise feature provides A-I powered early warnings for at-risk accounts.

The system analyzes engagement patterns including: Login frequency and feature usage. Support ticket history. Billing and payment patterns. And satisfaction survey responses.

Risk levels are categorized as High, Medium, or Low. High-risk accounts need immediate intervention. Each alert includes recommended actions and talking points for outreach.

The dashboard shows risk trends over time and intervention success rates. Use this to proactively retain at-risk accounts before they cancel. Early intervention increases retention by up to 40 percent.`
  }
};

export function DSPSurveyTTSNavigation({ activeTab }: DSPSurveyTTSNavigationProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [voicesReady, setVoicesReady] = useState(false);

  const currentScript = TAB_SCRIPTS[activeTab] || TAB_SCRIPTS.survey;

  useEffect(() => {
    waitForVoices().then((voices) => {
      setVoicesReady(voices.length > 0);
    });

    return () => {
      stopSpeaking();
    };
  }, []);

  // Stop speaking when tab changes
  useEffect(() => {
    if (isSpeaking) {
      stopSpeaking();
      setIsSpeaking(false);
      setIsPaused(false);
    }
  }, [activeTab]);

  const handleSpeak = useCallback(() => {
    if (isSpeaking && !isPaused) {
      pauseSpeaking();
      setIsPaused(true);
    } else if (isPaused) {
      resumeSpeaking();
      setIsPaused(false);
    } else {
      speakText(currentScript.script);
      setIsSpeaking(true);
      setIsPaused(false);
      
      if (window.speechSynthesis) {
        const checkSpeaking = setInterval(() => {
          if (!window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
            setIsSpeaking(false);
            setIsPaused(false);
            clearInterval(checkSpeaking);
          }
        }, 500);
      }
    }
  }, [isSpeaking, isPaused, currentScript.script]);

  const handleStop = useCallback(() => {
    stopSpeaking();
    setIsSpeaking(false);
    setIsPaused(false);
  }, []);

  if (!voicesReady) return null;

  return (
    <div className="mb-4">
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <div className="flex items-center gap-2 flex-wrap">
          <Button
            variant={isSpeaking ? "default" : "outline"}
            size="sm"
            onClick={handleSpeak}
            className="gap-2"
          >
            {isSpeaking && !isPaused ? (
              <>
                <Pause className="h-4 w-4" />
                Pause
              </>
            ) : isPaused ? (
              <>
                <Play className="h-4 w-4" />
                Resume
              </>
            ) : (
              <>
                <Volume2 className="h-4 w-4" />
                Listen to {currentScript.title}
              </>
            )}
          </Button>

          {isSpeaking && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleStop}
              className="gap-2"
            >
              <VolumeX className="h-4 w-4" />
              Stop
            </Button>
          )}

          <CollapsibleTrigger asChild>
            <Button variant="ghost" size="sm" className="gap-1">
              <Navigation className="h-4 w-4" />
              <span className="hidden sm:inline">Transcript</span>
              <ChevronDown className={`h-4 w-4 transition-transform ${isOpen ? "rotate-180" : ""}`} />
            </Button>
          </CollapsibleTrigger>

          <Badge variant="outline" className="text-xs">
            {currentScript.title}
          </Badge>
        </div>

        <CollapsibleContent>
          <div className="mt-3 p-4 rounded-lg bg-muted/50 border">
            <h4 className="font-medium text-sm mb-2 flex items-center gap-2">
              <Volume2 className="h-4 w-4 text-primary" />
              Audio Transcript
            </h4>
            <p className="text-sm text-muted-foreground whitespace-pre-line leading-relaxed">
              {currentScript.script}
            </p>
          </div>
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
}
