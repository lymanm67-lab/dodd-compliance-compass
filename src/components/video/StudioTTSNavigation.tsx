import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Volume2, VolumeX, SkipForward, SkipBack, Pause, Play, X } from "lucide-react";
import { speakText, stopSpeaking, isSpeaking, pauseSpeaking, resumeSpeaking } from "@/lib/speechUtils";

const TAB_SCRIPTS: Record<string, { title: string; steps: { label: string; text: string }[] }> = {
  storyboard: {
    title: "Storyboard Production Suite",
    steps: [
      {
        label: "Overview",
        text: "Welcome to the Storyboard Production Suite. This is where you create multi-scene training videos from a single prompt. The A-I breaks your idea into individual scenes with narration, visual descriptions, and text overlays."
      },
      {
        label: "Creating a Storyboard",
        text: "Start by entering a topic or prompt in the Storyboard Creator. For example, enter: Create a D-S-P onboarding video about proper documentation. The A-I will generate 4 to 8 scenes with narration and visual descriptions for each."
      },
      {
        label: "Scene Editing",
        text: "Each scene card shows the title, narration script, visual description, and duration. You can edit any field directly, adjust timing, and set transitions between scenes like fade, dissolve, or slide."
      },
      {
        label: "Clip Generation",
        text: "Generate video clips for each scene using Replicate models like MiniMax or Luma Ray. You can generate clips one at a time or use Generate All Clips to process the entire storyboard."
      },
      {
        label: "Final Stitching",
        text: "Once two or more clips are ready, click Stitch Final Video. This uses Shotstack to concatenate all clips with your chosen transitions into a single downloadable M-P-4 file. The final video typically renders in 30 to 60 seconds."
      },
      {
        label: "Storyboard Chat",
        text: "Use the chat panel on the right to make natural language modifications. Say things like: make scene 3 longer, or change the tone to be more encouraging. The A-I will update the affected scenes automatically."
      },
    ],
  },
  create: {
    title: "Single Video Creation",
    steps: [
      {
        label: "Overview",
        text: "The Create Video tab lets you generate individual training clips. Choose between Compliance Compass for regulatory content, or FocusOS for operational S-O-Ps and checklists."
      },
      {
        label: "Templates",
        text: "Select a template to set the format and duration. Micro Training creates 60 to 90 second clips. Policy Update creates 60 second briefs. Evidence Walkthrough creates 2 minute detailed walkthroughs."
      },
      {
        label: "Script Generation",
        text: "Enter your topic and optional audience and tone preferences. Click Generate Script with A-I to create a narration script with scene plan. You can edit the script before generating the video."
      },
      {
        label: "P-H-I Guardrail",
        text: "When using Compliance Compass, all content is scanned for Protected Health Information. Names, dates of birth, Medicaid I-Ds, Social Security numbers, and addresses will be automatically blocked to ensure HIPAA compliance."
      },
    ],
  },
  image: {
    title: "Image to Video",
    steps: [
      {
        label: "Overview",
        text: "The Image to Video tab lets you animate a still image into a video clip. Upload a training photo, diagram, or A-I generated image, and the system will create a short animated video from it."
      },
      {
        label: "Workflow",
        text: "Upload your image or paste a U-R-L. Add an optional motion prompt describing the desired animation. Select your provider and model, then click generate. The clip typically renders in 30 to 90 seconds."
      },
    ],
  },
  upload: {
    title: "Upload & Edit",
    steps: [
      {
        label: "Overview",
        text: "Upload existing video files to your library. Supported formats include M-P-4 and WebM. Uploaded videos are stored securely in your private assets bucket with role-based access controls."
      },
    ],
  },
  images: {
    title: "A-I Image Generator",
    steps: [
      {
        label: "Overview",
        text: "Generate photorealistic images from text descriptions. The A-I Image Generator supports presets for YouTube thumbnails, social media posts, and story formats. Generated images can be refined or sent directly to the Image to Video tab for animation."
      },
      {
        label: "Send to Video",
        text: "After generating an image you like, click Send to Video to automatically load it into the Image to Video workflow. This creates a seamless pipeline from text to image to animated video."
      },
    ],
  },
  library: {
    title: "Video Library",
    steps: [
      {
        label: "Overview",
        text: "The Library tab shows all your generated and uploaded videos. Each entry displays the title, status, app type, and version number. Completed videos can be played, downloaded, captioned, or regenerated with script changes."
      },
      {
        label: "Versioning",
        text: "When you regenerate a video with an updated script, it creates a new version linked to the original. This lets you iterate on content while maintaining a history of all versions."
      },
    ],
  },
  admin: {
    title: "Admin Settings",
    steps: [
      {
        label: "Overview",
        text: "The Admin tab provides Brand Presets and Content Cards management. Brand Presets let you set logos, colors, and fonts for consistent video branding. Content Cards store S-O-Ps, checklists, and policy references used as source material for A-I script generation."
      },
    ],
  },
};

interface StudioTTSNavigationProps {
  activeTab: string;
}

export function StudioTTSNavigation({ activeTab }: StudioTTSNavigationProps) {
  const [playing, setPlaying] = useState(false);
  const [paused, setPaused] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [expanded, setExpanded] = useState(false);

  const tabScript = TAB_SCRIPTS[activeTab];
  const steps = tabScript?.steps || [];

  // Reset when tab changes
  useEffect(() => {
    stopSpeaking();
    setPlaying(false);
    setPaused(false);
    setCurrentStep(0);
  }, [activeTab]);

  // Clean up on unmount
  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  const playStep = useCallback((stepIndex: number) => {
    if (stepIndex >= steps.length) {
      setPlaying(false);
      setPaused(false);
      return;
    }

    stopSpeaking();
    setCurrentStep(stepIndex);
    setPlaying(true);
    setPaused(false);

    const step = steps[stepIndex];
    const utterance = new SpeechSynthesisUtterance(step.text);
    
    // Try to get a natural voice
    const voices = window.speechSynthesis?.getVoices() || [];
    const naturalVoice = voices.find(v => v.name.includes("Microsoft Aria")) 
      || voices.find(v => v.name.includes("Samantha"))
      || voices.find(v => v.name.includes("Google US English"))
      || voices.find(v => v.lang.startsWith("en"));
    if (naturalVoice) utterance.voice = naturalVoice;
    
    utterance.rate = 0.92;
    utterance.pitch = 1.02;
    utterance.volume = 1;

    utterance.onend = () => {
      // Auto-advance to next step
      if (stepIndex < steps.length - 1) {
        setTimeout(() => playStep(stepIndex + 1), 600);
      } else {
        setPlaying(false);
        setPaused(false);
      }
    };

    window.speechSynthesis.speak(utterance);
  }, [steps]);

  const handlePlayPause = () => {
    if (playing && !paused) {
      pauseSpeaking();
      setPaused(true);
    } else if (paused) {
      resumeSpeaking();
      setPaused(false);
    } else {
      playStep(currentStep);
    }
  };

  const handleStop = () => {
    stopSpeaking();
    setPlaying(false);
    setPaused(false);
  };

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      playStep(currentStep + 1);
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      playStep(currentStep - 1);
    }
  };

  if (!tabScript) return null;

  return (
    <Card className="border-primary/20 bg-primary/5">
      <CardContent className="py-3 px-4">
        <div className="flex items-center gap-2 flex-wrap">
          <Badge variant="outline" className="gap-1 text-xs bg-background">
            <Volume2 className="h-3 w-3" />
            {tabScript.title}
          </Badge>

          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              className="h-7 w-7 p-0"
              onClick={handlePrev}
              disabled={currentStep === 0 || !playing}
            >
              <SkipBack className="h-3.5 w-3.5" />
            </Button>
            <Button
              variant={playing ? "default" : "outline"}
              size="sm"
              className="h-7 gap-1 text-xs"
              onClick={handlePlayPause}
            >
              {playing && !paused ? (
                <><Pause className="h-3 w-3" /> Pause</>
              ) : (
                <><Play className="h-3 w-3" /> {paused ? "Resume" : "Listen"}</>
              )}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="h-7 w-7 p-0"
              onClick={handleNext}
              disabled={currentStep >= steps.length - 1 || !playing}
            >
              <SkipForward className="h-3.5 w-3.5" />
            </Button>
            {playing && (
              <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={handleStop}>
                <VolumeX className="h-3.5 w-3.5" />
              </Button>
            )}
          </div>

          {playing && (
            <span className="text-xs text-muted-foreground">
              Step {currentStep + 1}/{steps.length}: {steps[currentStep]?.label}
            </span>
          )}

          <Button
            variant="ghost"
            size="sm"
            className="h-7 text-xs ml-auto"
            onClick={() => setExpanded(!expanded)}
          >
            {expanded ? "Hide Steps" : "Show Steps"}
          </Button>
        </div>

        {expanded && (
          <div className="mt-3 space-y-1.5">
            {steps.map((step, i) => (
              <button
                key={i}
                className={`w-full text-left p-2 rounded text-xs transition-colors ${
                  i === currentStep && playing
                    ? "bg-primary/10 border border-primary/30"
                    : "hover:bg-muted/50"
                }`}
                onClick={() => playStep(i)}
              >
                <span className="font-medium">{i + 1}. {step.label}</span>
                <p className="text-muted-foreground mt-0.5 line-clamp-2">{step.text}</p>
              </button>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
