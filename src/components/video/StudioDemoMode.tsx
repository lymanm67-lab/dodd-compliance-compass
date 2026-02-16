import { useState, useCallback, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { FlaskConical, X, Play, Volume2 } from "lucide-react";
import { speakText, stopSpeaking } from "@/lib/speechUtils";
import type { Storyboard, StoryboardScene, ChatMessage, SceneClipStatus } from "@/components/video/storyboard/types";
import type { VideoRequest } from "@/hooks/useVideoWorker";

// ── Demo Data Sets ──────────────────────────────────────────────────────

const DEMO_SCENES: StoryboardScene[] = [
  {
    id: "demo-scene-1",
    sceneNumber: 1,
    title: "Introduction — Why Documentation Matters",
    narration: "Every interaction with an individual you support tells a story. Proper documentation ensures that story is captured accurately, creating a record that protects both the individual and the provider.",
    visualDescription: "Professional D-S-P at a desk writing notes, warm office lighting, compliance binder visible in background",
    durationSeconds: 8,
    mediaUrl: null,
    mediaType: null,
    transition: "fade",
    textOverlay: "Documentation: Your Professional Foundation",
    clipStatus: "completed" as SceneClipStatus,
    clipUrl: "https://shotstack-api-stage-output.s3-ap-southeast-2.amazonaws.com/demo/demo-clip-1.mp4",
    clipJobId: "demo-job-1",
    clipProvider: "replicate",
    clipError: null,
  },
  {
    id: "demo-scene-2",
    sceneNumber: 2,
    title: "The 5 W's of Service Documentation",
    narration: "Every service note should answer the five W's: Who was present, What happened, When it occurred, Where it took place, and Why it matters for the individual's goals.",
    visualDescription: "Animated infographic showing 5 W's with icons, clean modern design, each W highlighted in sequence",
    durationSeconds: 10,
    mediaUrl: null,
    mediaType: null,
    transition: "dissolve",
    textOverlay: "Who • What • When • Where • Why",
    clipStatus: "completed" as SceneClipStatus,
    clipUrl: "https://shotstack-api-stage-output.s3-ap-southeast-2.amazonaws.com/demo/demo-clip-2.mp4",
    clipJobId: "demo-job-2",
    clipProvider: "replicate",
    clipError: null,
  },
  {
    id: "demo-scene-3",
    sceneNumber: 3,
    title: "Common Documentation Mistakes",
    narration: "Avoid vague language like 'had a good day.' Instead, describe observable behaviors and measurable outcomes. For example: 'John initiated a greeting with two peers during lunch, demonstrating progress on social goal number 3.'",
    visualDescription: "Split screen showing bad example crossed out vs good example with checkmark, red to green transition",
    durationSeconds: 12,
    mediaUrl: null,
    mediaType: null,
    transition: "slide",
    textOverlay: null,
    clipStatus: "generating" as SceneClipStatus,
    clipUrl: null,
    clipJobId: "demo-job-3",
    clipProvider: "replicate",
    clipError: null,
  },
  {
    id: "demo-scene-4",
    sceneNumber: 4,
    title: "Timeliness and Compliance",
    narration: "Ohio Administrative Code requires documentation within the same calendar day of service delivery. Late notes risk audit findings and can jeopardize reimbursement for the entire service.",
    visualDescription: "Calendar with clock overlay, compliance deadline highlighted, OAC reference shown as caption",
    durationSeconds: 8,
    mediaUrl: null,
    mediaType: null,
    transition: "fade",
    textOverlay: "OAC 5123-2-02: Same-Day Documentation",
    clipStatus: "idle" as SceneClipStatus,
    clipUrl: null,
    clipJobId: null,
    clipProvider: null,
    clipError: null,
  },
  {
    id: "demo-scene-5",
    sceneNumber: 5,
    title: "Call to Action",
    narration: "Start today by reviewing your most recent service note. Does it answer all five W's? Is it specific and measurable? Great documentation is a skill that gets better with practice.",
    visualDescription: "Motivational closing slide with checklist graphic, provider logo, and call to action text",
    durationSeconds: 7,
    mediaUrl: null,
    mediaType: null,
    transition: "fade",
    textOverlay: "Review. Improve. Document with Confidence.",
    clipStatus: "idle" as SceneClipStatus,
    clipUrl: null,
    clipJobId: null,
    clipProvider: null,
    clipError: null,
  },
];

const DEMO_STORYBOARD: Storyboard = {
  id: "demo-storyboard-1",
  title: "DSP Documentation Best Practices",
  description: "A 45-second micro-training video covering proper service documentation techniques for Direct Support Professionals in I-DD settings.",
  scenes: DEMO_SCENES,
  totalDuration: DEMO_SCENES.reduce((sum, s) => sum + s.durationSeconds, 0),
  status: "generating",
  createdAt: new Date().toISOString(),
  finalVideoUrl: null,
  stitchJobId: null,
};

const DEMO_CHAT_MESSAGES: ChatMessage[] = [
  {
    id: "demo-chat-1",
    role: "user",
    content: "Create a DSP training video about proper documentation practices",
    timestamp: new Date(Date.now() - 300000).toISOString(),
  },
  {
    id: "demo-chat-2",
    role: "assistant",
    content: "I've created a 5-scene storyboard covering documentation fundamentals! The video starts with why documentation matters, walks through the 5 W's framework, highlights common mistakes, covers compliance timelines, and ends with a motivating call to action. Each scene has narration and visual descriptions ready for clip generation.",
    timestamp: new Date(Date.now() - 290000).toISOString(),
  },
  {
    id: "demo-chat-3",
    role: "user",
    content: "Make scene 3 more detailed with a specific example",
    timestamp: new Date(Date.now() - 200000).toISOString(),
  },
  {
    id: "demo-chat-4",
    role: "assistant",
    content: "Done! I've updated Scene 3 with a concrete before-and-after example. The narration now contrasts vague language ('had a good day') with a specific, measurable observation about John's social goal progress. I also extended the duration to 12 seconds to accommodate the additional detail.",
    timestamp: new Date(Date.now() - 195000).toISOString(),
  },
];

const DEMO_LIBRARY_REQUESTS: VideoRequest[] = [
  {
    id: "demo-req-1",
    user_id: "demo-user",
    app: "compass",
    template: "micro_training",
    title: "Incident Reporting: When and How",
    script: "Every unusual event needs documentation. An incident report protects the individual, protects you, and creates a paper trail that demonstrates your agency takes safety seriously...",
    status: "completed",
    version: 1,
    created_at: new Date(Date.now() - 86400000).toISOString(),
    output_url: null,
    transcript: "00:00:00,000 --> 00:00:03,500\nEvery unusual event needs documentation.\n\n00:00:03,500 --> 00:00:08,000\nAn incident report protects the individual,\nprotects you, and creates a paper trail.",
    captions_url: null,
    scene_plan: null,
    duration_seconds: 60,
    aspect_ratio: "16:9",
    tone: "professional",
    audience: "New DSPs",
    cta: "Review your agency's incident report form today",
    notes: null,
    parent_request_id: null,
  },
  {
    id: "demo-req-2",
    user_id: "demo-user",
    app: "focusos",
    template: "sop_walkthrough",
    title: "Medication Administration SOP Walkthrough",
    script: "Before administering any medication, always verify the six rights: right person, right medication, right dose, right route, right time, and right documentation...",
    status: "completed",
    version: 2,
    created_at: new Date(Date.now() - 172800000).toISOString(),
    output_url: null,
    transcript: null,
    captions_url: null,
    scene_plan: null,
    duration_seconds: 90,
    aspect_ratio: "16:9",
    tone: "professional",
    audience: "All staff",
    cta: "Complete the medication administration checklist",
    notes: null,
    parent_request_id: null,
  },
  {
    id: "demo-req-3",
    user_id: "demo-user",
    app: "compass",
    template: "evidence_walkthrough",
    title: "Building Your Evidence Binder",
    script: "Your evidence binder is your agency's best friend during a D-O-D-D survey. It should contain organized sections for policies, training records, individual plans, and incident reports...",
    status: "processing",
    version: 1,
    created_at: new Date(Date.now() - 3600000).toISOString(),
    output_url: null,
    transcript: null,
    captions_url: null,
    scene_plan: null,
    duration_seconds: 120,
    aspect_ratio: "16:9",
    tone: "encouraging",
    audience: "Agency administrators",
    cta: null,
    notes: null,
    parent_request_id: null,
  },
];

const DEMO_WALKTHROUGH_SCRIPT = `Welcome to the FocusOS Studio Agent demo. Let me walk you through the complete video production pipeline.

You're looking at a sample storyboard for a D-S-P Documentation Best Practices training video. Notice the 5 scenes in the timeline. Two scenes show green, meaning their clips are generated. One is yellow, actively generating. Two are still idle, waiting to be processed.

The chat panel on the right shows the conversation history. You can see how the original prompt was refined through natural language. The user asked to make scene 3 more detailed, and the A-I updated the narration with a specific example.

Once all clips are generated, the Stitch Final Video button combines them using Shotstack into a single downloadable M-P-4. Transitions between scenes can be set to fade, dissolve, or slide.

In the Library tab, you'll find sample completed videos including an Incident Reporting training and a Medication Administration S-O-P walkthrough. Each video tracks its version history and can generate captions automatically.

This demo gives you a complete picture of the Studio Agent pipeline: from prompt, to storyboard, to individual scene clips, to final stitched production.`;

// ── Hook ────────────────────────────────────────────────────────────────

export function useStudioDemo() {
  const [isDemoActive, setIsDemoActive] = useState(false);

  const toggleDemo = useCallback(() => {
    setIsDemoActive((prev) => {
      if (prev) stopSpeaking();
      return !prev;
    });
  }, []);

  const getDemoStoryboard = useCallback((): Storyboard | null => {
    return isDemoActive ? { ...DEMO_STORYBOARD } : null;
  }, [isDemoActive]);

  const getDemoChatMessages = useCallback((): ChatMessage[] => {
    return isDemoActive ? [...DEMO_CHAT_MESSAGES] : [];
  }, [isDemoActive]);

  const getDemoLibraryRequests = useCallback((): VideoRequest[] => {
    return isDemoActive ? [...DEMO_LIBRARY_REQUESTS] : [];
  }, [isDemoActive]);

  const playWalkthrough = useCallback(() => {
    speakText(DEMO_WALKTHROUGH_SCRIPT);
  }, []);

  return {
    isDemoActive,
    toggleDemo,
    getDemoStoryboard,
    getDemoChatMessages,
    getDemoLibraryRequests,
    playWalkthrough,
  };
}

// ── Banner Component ────────────────────────────────────────────────────

interface StudioDemoBannerProps {
  isDemoActive: boolean;
  onToggle: () => void;
  onPlayWalkthrough: () => void;
}

export function StudioDemoBanner({ isDemoActive, onToggle, onPlayWalkthrough }: StudioDemoBannerProps) {
  if (!isDemoActive) return null;

  return (
    <Card className="border-destructive/30 bg-destructive/5">
      <CardContent className="py-3 px-4 flex items-center gap-3 flex-wrap">
        <Badge variant="destructive" className="gap-1">
          <FlaskConical className="h-3 w-3" />
          Demo Mode
        </Badge>
        <span className="text-sm text-muted-foreground">
          Viewing sample storyboard, chat history, and video library with pre-populated data
        </span>
        <div className="flex items-center gap-1.5 ml-auto">
          <Button variant="outline" size="sm" className="h-7 gap-1 text-xs" onClick={onPlayWalkthrough}>
            <Volume2 className="h-3 w-3" /> Narrated Walkthrough
          </Button>
          <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={onToggle}>
            <X className="h-3.5 w-3.5" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

// ── Toggle Button ───────────────────────────────────────────────────────

interface StudioDemoToggleProps {
  isDemoActive: boolean;
  onToggle: () => void;
}

export function StudioDemoToggle({ isDemoActive, onToggle }: StudioDemoToggleProps) {
  return (
    <Button
      variant={isDemoActive ? "destructive" : "outline"}
      size="sm"
      className="gap-1.5"
      onClick={onToggle}
    >
      <FlaskConical className="h-3.5 w-3.5" />
      {isDemoActive ? "Exit Demo" : "Demo Mode"}
    </Button>
  );
}
