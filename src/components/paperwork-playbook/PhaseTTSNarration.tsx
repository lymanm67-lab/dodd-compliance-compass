import { useState, useCallback, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Volume2, VolumeX, Pause, Play, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { createNaturalUtterance, waitForVoices } from "@/lib/speechUtils";

const PHASE_NARRATIONS: Record<string, string> = {
  "pre-launch": `
Phase One: Pre-Launch Requirements.

This is your foundation. Everything else depends on getting these items right before you serve your first individual.

Let's start with the Provider Agreement. This is your formal contract with DODD that authorizes you to deliver services. Without this signed agreement, nothing else matters. Expect this process to take two to four weeks, sometimes longer. Start it immediately.

Next is General Liability Insurance. You'll need at least one million dollars in coverage. Many new providers don't realize that professional liability is separate from general liability. You may need both depending on your services. Shop around for carriers experienced with HCBS agencies.

Background Checks are non-negotiable. Every single person who will have contact with individuals must clear a BCI/FBI check before they start. No exceptions. Use WebCheck for faster processing, but still plan for two to six weeks. And remember: these checks must be renewed every five years, and you'll need to enroll in Rapback for continuous monitoring.

Your Policies and Procedures Manual is your operational playbook. Surveyors will ask for it. Staff need to be trained on it. Include everything from incident reporting to medication administration protocols. Templates exist, but customize them to reflect how your specific agency operates.

If you're running a residential facility like a Group Home or ICF, you'll need Site Certification. Inspectors will check fire safety, accessibility, and physical environment. This cannot happen until you have your provider agreement and insurance in place.

For providers billing MCOs, MCO Credentialing is often the longest wait. Some managed care organizations take twelve weeks or more. Start this process the same day you start your provider agreement application.

Finally, if your services require Electronic Visit Verification, get your EVV system set up and tested during pre-launch. Don't wait until you're trying to document actual visits.

The dependency map on this page shows you which items must be completed before others. Use it to prioritize your work and avoid bottlenecks.
`,

  "day-1-30": `
Phase Two: Your First Thirty Days.

Congratulations. You're certified and ready to serve. Now the real work begins.

The first thing you need when an individual starts services is a thorough Intake Assessment. This isn't just a formality. This assessment documents baseline information, preferences, medical history, and support needs. Do this before or at the very start of service delivery. Document everything. Verbal agreements mean nothing if there's no paper trail.

You'll be invited to ISP Team Meetings. These are where the Individual Service Plan gets developed and reviewed. Your job is to participate actively, document your input, and keep copies of all ISP documents in your files. The ISP drives everything you do, so make sure your staff understand the goals they're working toward.

From the ISP, you'll create your Service Implementation Plan. This is your agency's specific approach to achieving those ISP goals. It's not enough to copy the ISP. You need to document how, when, and who will provide the services.

Every staff member needs completed orientation before they work independently. This isn't a quick overview. It's comprehensive training on your policies, the individuals they'll serve, emergency procedures, and their specific job duties. Document every training hour.

Emergency Contact Forms seem simple but they're critical. Make sure you have current information for guardians, family members, physicians, and anyone else who might need to be contacted in a crisis. Update these annually or whenever circumstances change.

If you're providing residential or home health services, Medication Administration Setup must be in place from day one. This means MAR sheets, secure medication storage, and delegated nursing if your staff aren't licensed to administer medications.

For transportation providers, your Vehicle and Driver Documentation must be current. Driver credentials, vehicle inspections, insurance certificates, and daily pre-trip inspection logs are all required before you transport anyone.

The first thirty days set the tone for your agency. Document thoroughly, train your staff well, and build good habits now.
`,

  "ongoing": `
Phase Three: Ongoing Documentation.

This is where most agencies get in trouble. Not because the work is hard, but because it's relentless. Every day, every week, every month, there's documentation due. Miss it, and you'll face audit findings, billing denials, and potentially losing your certification.

Daily Service Documentation is exactly what it sounds like. Every day you provide services, you document what was done, how the individual responded, and any observations. Do this during or immediately after service delivery. Waiting until the end of the week means you'll forget details and your notes will be generic.

Monthly Progress Summaries pull together what happened over the past thirty days. How is the individual progressing toward ISP goals? What's working? What needs adjustment? These summaries take thirty to sixty minutes per individual, but they're essential for quarterly reviews and annual ISP meetings.

Quarterly Plan Reviews happen every ninety days. This is a formal review of whether your service approach is effective. If something isn't working, this is where you document changes. These reviews build on your monthly summaries, so if those are weak, your quarterly reviews will be weak too.

Incident and MUI Reporting have strict timelines. Most incidents must be reported within twenty-four hours. Major Unusual Incidents have their own reporting requirements under OAC 5123-17. Don't wait. Don't assume something isn't reportable. When in doubt, report it and document your reasoning.

Staff Supervision Logs prove that you're overseeing your employees. Regular supervision meetings, documented with dates, topics discussed, and any corrective action, protect both you and your staff.

Training Records must show that every employee completes required annual training. First Aid, CPR, Rights and Dignity, medication administration recertification. Track expiration dates and schedule renewals before they lapse.

Finally, your Billing Documentation must support every single unit you bill. If you bill for four hours of service on Tuesday, your documentation for Tuesday better show four hours of service. Auditors compare billing records to service documentation. Discrepancies mean recoupments and penalties.

Set reminders. Build systems. Make documentation part of your daily workflow, not something you catch up on later.
`,

  "audit-ready": `
Phase Four: Audit-Ready Status.

Surveyors will arrive eventually. The question is whether you'll be ready or scrambling.

Personnel Files are often the first thing surveyors request. Each staff member needs a complete file containing their application, background check clearances, credentials, training records, orientation documentation, and supervision logs. Organize these consistently so you can pull any file and find everything in the same order.

Individual Records need the same level of organization. For each person you serve, you should have intake assessments, ISP documents, service plans, progress notes, incident reports, and communication logs all organized and accessible. When a surveyor asks for John Smith's quarterly review from six months ago, you should be able to produce it in under a minute.

Your Policies and Procedures need annual review. Regulations change. Your operations change. Make sure your written policies reflect current practice and current rules. If your policy says one thing but you do something different, that's a finding.

The Pre-Survey Compliance Checklist on our Site Prep page walks you through exactly what surveyors look for. Use it monthly, not just before announced surveys. Problems are easier to fix when you find them early.

A Mock Audit takes half a day, but it reveals gaps you didn't know existed. Bring in someone who doesn't work at your agency every day. Fresh eyes spot problems that you've become blind to.

Finally, create a Quick Reference Binder. This should contain your most requested documents: licenses, insurance certificates, provider agreement, emergency protocols, key policies. When a surveyor asks, you hand them the binder instead of digging through filing cabinets.

The goal isn't just to pass the survey. The goal is to run an agency where audit-readiness is the normal state of operations. When documentation is current and organized, surveys become confirmation that you're doing things right, not a crisis to survive.

That completes the four phases of the Paperwork Playbook. Use the dependency map and tool frequency guides below to build systems that keep you compliant without overwhelming your team.
`
};

interface PhaseTTSNarrationProps {
  phase: string;
}

export function PhaseTTSNarration({ phase }: PhaseTTSNarrationProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const narrationText = PHASE_NARRATIONS[phase] || "";

  const speak = useCallback(async () => {
    if (!("speechSynthesis" in window)) {
      toast.error("Text-to-speech is not supported in your browser");
      return;
    }

    if (!narrationText) {
      toast.error("No narration available for this phase");
      return;
    }

    if (isPlaying && !isPaused) {
      window.speechSynthesis.pause();
      setIsPaused(true);
      return;
    }

    if (isPaused) {
      window.speechSynthesis.resume();
      setIsPaused(false);
      return;
    }

    setIsLoading(true);

    try {
      await waitForVoices();
      window.speechSynthesis.cancel();

      const utterance = createNaturalUtterance(narrationText);
      utteranceRef.current = utterance;

      utterance.onstart = () => {
        setIsLoading(false);
        setIsPlaying(true);
      };

      utterance.onend = () => {
        setIsPlaying(false);
        setIsPaused(false);
      };

      utterance.onerror = (event) => {
        console.error("Speech synthesis error:", event);
        setIsLoading(false);
        setIsPlaying(false);
        setIsPaused(false);
        if (event.error !== "canceled") {
          toast.error("Failed to play audio guide");
        }
      };

      window.speechSynthesis.speak(utterance);
    } catch (error) {
      console.error("TTS error:", error);
      setIsLoading(false);
      toast.error("Failed to initialize audio");
    }
  }, [isPlaying, isPaused, narrationText]);

  const stop = useCallback(() => {
    window.speechSynthesis.cancel();
    setIsPlaying(false);
    setIsPaused(false);
  }, []);

  // Cleanup on unmount or phase change
  useEffect(() => {
    return () => {
      window.speechSynthesis.cancel();
    };
  }, []);

  // Stop when phase changes
  useEffect(() => {
    stop();
  }, [phase, stop]);

  return (
    <div className="flex items-center gap-2">
      {isPlaying && (
        <Button
          variant="ghost"
          size="sm"
          onClick={stop}
          className="h-8 w-8 p-0"
        >
          <VolumeX className="h-4 w-4" />
        </Button>
      )}
      <Button
        onClick={speak}
        disabled={isLoading}
        variant="outline"
        size="sm"
        className="gap-2"
      >
        {isLoading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : isPlaying ? (
          isPaused ? (
            <Play className="h-4 w-4" />
          ) : (
            <Pause className="h-4 w-4" />
          )
        ) : (
          <Volume2 className="h-4 w-4" />
        )}
        {isLoading ? "Loading..." : isPlaying ? (isPaused ? "Resume" : "Pause") : "Listen"}
      </Button>
    </div>
  );
}
