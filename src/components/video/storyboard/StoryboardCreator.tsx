import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Sparkles, RotateCcw } from "lucide-react";

interface StoryboardCreatorProps {
  onGenerate: (prompt: string, sceneCount?: number) => Promise<any>;
  generating: boolean;
  hasStoryboard: boolean;
  onReset: () => void;
}

const PROMPT_TEMPLATES = [
  { value: "", label: "Start from scratch..." },
  { value: "training", label: "📚 Staff Training Video" },
  { value: "policy", label: "📋 Policy Update Announcement" },
  { value: "onboarding", label: "🤝 New Hire Onboarding" },
  { value: "compliance", label: "✅ Compliance Walkthrough" },
  { value: "marketing", label: "📢 Marketing / Promo" },
];

const TEMPLATE_PROMPTS: Record<string, string> = {
  training: "Create a staff training video about proper documentation procedures for Direct Support Professionals. Include best practices, common mistakes, and a quiz recap.",
  policy: "Create a policy update announcement video explaining new medication administration requirements. Cover what changed, why, and action steps for staff.",
  onboarding: "Create a new hire onboarding video welcoming new DSPs to the agency. Cover mission, values, first-week expectations, and key contacts.",
  compliance: "Create a compliance walkthrough video covering the top 5 areas surveyors check during an audit. Include evidence examples and common findings.",
  marketing: "Create a promotional video showcasing our agency's services, team culture, and commitment to quality care for individuals with developmental disabilities.",
};

export function StoryboardCreator({ onGenerate, generating, hasStoryboard, onReset }: StoryboardCreatorProps) {
  const [prompt, setPrompt] = useState("");
  const [sceneCount, setSceneCount] = useState("6");
  const [selectedTemplate, setSelectedTemplate] = useState("");

  const handleTemplateChange = (value: string) => {
    setSelectedTemplate(value);
    if (value && TEMPLATE_PROMPTS[value]) {
      setPrompt(TEMPLATE_PROMPTS[value]);
    }
  };

  const handleGenerate = () => {
    if (!prompt.trim()) return;
    onGenerate(prompt.trim(), parseInt(sceneCount));
  };

  if (hasStoryboard) {
    return (
      <div className="flex items-center justify-between p-4 rounded-lg border border-dashed border-primary/30 bg-primary/5">
        <p className="text-sm text-muted-foreground">Storyboard active — edit scenes below or start fresh.</p>
        <Button variant="outline" size="sm" onClick={onReset}>
          <RotateCcw className="h-4 w-4 mr-1" /> New Storyboard
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4 p-6 rounded-xl border-2 border-dashed border-primary/20 bg-gradient-to-br from-primary/5 to-transparent">
      <div className="text-center space-y-1">
        <h3 className="text-lg font-semibold flex items-center justify-center gap-2">
          <Sparkles className="h-5 w-5 text-primary" />
          Create Your Video
        </h3>
        <p className="text-sm text-muted-foreground">Describe your video idea and AI will generate a full multi-scene storyboard.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        <div className="md:col-span-3 space-y-2">
          <Label>Quick Start Template</Label>
          <Select value={selectedTemplate} onValueChange={handleTemplateChange}>
            <SelectTrigger><SelectValue placeholder="Choose a template or start from scratch..." /></SelectTrigger>
            <SelectContent>
              {PROMPT_TEMPLATES.map((t) => (
                <SelectItem key={t.value || "blank"} value={t.value || "blank"}>{t.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Scenes</Label>
          <Select value={sceneCount} onValueChange={setSceneCount}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {[3, 4, 5, 6, 8, 10, 12].map((n) => (
                <SelectItem key={n} value={String(n)}>{n} scenes ({n * 5}-{n * 10}s)</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-2">
        <Label>Video Description</Label>
        <Textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Describe your video: topic, audience, key points, tone, and any specific visuals you want..."
          rows={4}
          className="resize-none"
        />
      </div>

      <Button onClick={handleGenerate} disabled={!prompt.trim() || generating} className="w-full" size="lg">
        {generating ? (
          <>
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            Generating Storyboard...
          </>
        ) : (
          <>
            <Sparkles className="h-4 w-4 mr-2" />
            Generate Storyboard
          </>
        )}
      </Button>
    </div>
  );
}
