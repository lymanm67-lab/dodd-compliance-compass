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

interface PayrollTTSNavigationProps {
  activeTab: string;
}

const TAB_SCRIPTS: Record<string, { title: string; script: string }> = {
  providers: {
    title: "Payroll Providers Overview",
    script: `Welcome to Payroll Integrations. This page lets you connect your payroll provider for automated E-V-V time sync and processing.

Currently, two providers are available for connection: QuickBooks Payroll and Gusto. A-D-P Workforce Now and Paychex Flex are coming in Q2 2026.

To connect QuickBooks Payroll:
Step 1: Make sure you have an active QuickBooks Online Payroll subscription, either Core, Premium, or Elite.
Step 2: Click the "Connect Now" button on the QuickBooks card.
Step 3: A popup window will open asking you to sign in to your Intuit account.
Step 4: Review the permissions and click "Allow" to authorize FocusOS to sync time data.
Step 5: Once connected, your E-V-V timesheets will automatically sync to QuickBooks for payroll processing.
Setup takes about 15 minutes.

To connect Gusto:
Step 1: Make sure you have an active Gusto account with payroll enabled.
Step 2: Click the "Connect Now" button on the Gusto card.
Step 3: A popup window will open asking you to sign in to your Gusto account.
Step 4: Select the company you want to connect and authorize the integration.
Step 5: Once connected, approved timesheets sync automatically to Gusto.
Setup takes about 20 minutes.

Both integrations save over 4 hours per week by eliminating manual time entry, reducing payroll errors, and creating a complete audit trail from clock-in to paycheck.`
  },
  corrections: {
    title: "Payroll Corrections",
    script: `You're on the Payroll Corrections tab. This is where you manage and review any time entry corrections before they sync to your payroll provider.

When a supervisor flags a discrepancy, such as a missed clock-out or incorrect service code, it appears here for review.

You can approve corrections, which will update the synced data in your payroll provider, or reject them with notes explaining why.

Common correction types include: missed clock-outs, GPS verification failures, service code mismatches, and overtime adjustments.

All corrections maintain a full audit trail showing who made the change, when it was made, and the original versus corrected values. This is critical for Ohio D-O-D-D compliance.`
  },
  workflow: {
    title: "EVV to Payroll Workflow",
    script: `You're on the How It Works tab. The E-V-V to Payroll Workflow consists of 5 simple steps.

Step 1: E-V-V Clock-In and Clock-Out. Your staff records their time using the G-P-S verified mobile app, ensuring accurate location and time data.

Step 2: Automatic Verification. The system validates the location data and service codes automatically, flagging any discrepancies.

Step 3: Time Approval. Supervisors review the timesheets and approve the hours, making any necessary corrections.

Step 4: Payroll Sync. Once approved, the hours are automatically sent to your connected payroll provider. No manual data entry required.

Step 5: Payment Processing. Your payroll provider processes direct deposits and generates pay stubs for your staff.

This integration saves over 4 hours per week, reduces errors, enables same-day payroll processing, and creates a complete audit trail.`
  },
  settings: {
    title: "Sync Settings",
    script: `You're on the Settings tab. Here you configure how data flows between FocusOS and your payroll provider.

Auto-sync approved timesheets: When enabled, approved hours are automatically sent to your payroll provider in real-time. No manual export needed.

Sync frequency: Currently set to real-time, meaning data flows instantly when timesheets are approved.

Include overtime calculations: When enabled, the system automatically calculates overtime based on Ohio labor laws, including daily and weekly thresholds.

The Connection Status section at the bottom shows which providers are currently connected, when the last sync occurred, and the associated company name. If no provider is connected, you'll see a prompt to connect one from the Providers tab.`
  }
};

export function PayrollTTSNavigation({ activeTab }: PayrollTTSNavigationProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [voicesReady, setVoicesReady] = useState(false);

  const currentScript = TAB_SCRIPTS[activeTab] || TAB_SCRIPTS.providers;

  useEffect(() => {
    waitForVoices().then((voices) => {
      setVoicesReady(voices.length > 0);
    });
    return () => { stopSpeaking(); };
  }, []);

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
              <><Pause className="h-4 w-4" />Pause</>
            ) : isPaused ? (
              <><Play className="h-4 w-4" />Resume</>
            ) : (
              <><Volume2 className="h-4 w-4" />Listen to {currentScript.title}</>
            )}
          </Button>

          {isSpeaking && (
            <Button variant="ghost" size="sm" onClick={handleStop} className="gap-2">
              <VolumeX className="h-4 w-4" />Stop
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
