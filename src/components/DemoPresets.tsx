import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  BookmarkPlus,
  Bookmark,
  Trash2,
  Check,
  Save,
  FolderOpen,
} from "lucide-react";
import { toast } from "sonner";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { DemoSettings, useDemoSettings } from "./DemoSettingsPanel";
import { DemoScenario } from "./DemoScenarios";
import { cn } from "@/lib/utils";

export interface DemoPreset {
  id: string;
  name: string;
  description?: string;
  settings: DemoSettings;
  scenario: DemoScenario;
  createdAt: string;
}

const DEFAULT_PRESETS: DemoPreset[] = [
  {
    id: "full-demo",
    name: "Full Demo",
    description: "All demo data enabled",
    settings: {
      showCommitments: true,
      showCalendarEvents: true,
      showCertifications: true,
      showDocuments: true,
      showTraining: true,
      showPOCs: true,
      showAgencyStartup: true,
      showSnapshot: true,
      showLogs: true,
      showAnalytics: true,
      showSitePrep: true,
    },
    scenario: "established-agency",
    createdAt: new Date().toISOString(),
  },
  {
    id: "minimal-demo",
    name: "Minimal Demo",
    description: "Core features only",
    settings: {
      showCommitments: false,
      showCalendarEvents: true,
      showCertifications: true,
      showDocuments: false,
      showTraining: false,
      showPOCs: false,
      showAgencyStartup: false,
      showSnapshot: true,
      showLogs: false,
      showAnalytics: false,
      showSitePrep: true,
    },
    scenario: "new-agency",
    createdAt: new Date().toISOString(),
  },
  {
    id: "pre-survey-focus",
    name: "Pre-Survey Focus",
    description: "Site prep and compliance focused",
    settings: {
      showCommitments: true,
      showCalendarEvents: true,
      showCertifications: true,
      showDocuments: true,
      showTraining: true,
      showPOCs: true,
      showAgencyStartup: false,
      showSnapshot: true,
      showLogs: false,
      showAnalytics: true,
      showSitePrep: true,
    },
    scenario: "pre-survey",
    createdAt: new Date().toISOString(),
  },
];

interface DemoPresetsProps {
  className?: string;
  currentScenario: DemoScenario;
  onApplyPreset: (scenario: DemoScenario) => void;
}

export function DemoPresets({ className, currentScenario, onApplyPreset }: DemoPresetsProps) {
  const [open, setOpen] = useState(false);
  const [presets, setPresets] = useLocalStorage<DemoPreset[]>("demo-presets", DEFAULT_PRESETS);
  const [newPresetName, setNewPresetName] = useState("");
  const [newPresetDescription, setNewPresetDescription] = useState("");
  const [showSaveForm, setShowSaveForm] = useState(false);
  const { settings, setSettings } = useDemoSettings();

  const handleSavePreset = () => {
    if (!newPresetName.trim()) {
      toast.error("Please enter a preset name");
      return;
    }

    const newPreset: DemoPreset = {
      id: `custom-${Date.now()}`,
      name: newPresetName.trim(),
      description: newPresetDescription.trim() || undefined,
      settings: { ...settings },
      scenario: currentScenario,
      createdAt: new Date().toISOString(),
    };

    setPresets([...presets, newPreset]);
    setNewPresetName("");
    setNewPresetDescription("");
    setShowSaveForm(false);
    toast.success(`Preset "${newPreset.name}" saved!`);
  };

  const handleApplyPreset = (preset: DemoPreset) => {
    setSettings(preset.settings);
    onApplyPreset(preset.scenario);
    toast.success(`Applied preset: ${preset.name}`);
  };

  const handleDeletePreset = (presetId: string) => {
    const preset = presets.find((p) => p.id === presetId);
    if (preset && !presetId.startsWith("custom-")) {
      toast.error("Cannot delete default presets");
      return;
    }
    setPresets(presets.filter((p) => p.id !== presetId));
    toast.success("Preset deleted");
  };

  const isCustomPreset = (id: string) => id.startsWith("custom-");

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className={className}>
          <FolderOpen className="h-4 w-4 mr-2" />
          Presets
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Bookmark className="h-5 w-5 text-primary" />
            Demo Presets
          </DialogTitle>
          <DialogDescription>
            Save and load demo configurations quickly
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Save Current Configuration */}
          {!showSaveForm ? (
            <Button
              variant="outline"
              className="w-full gap-2"
              onClick={() => setShowSaveForm(true)}
            >
              <BookmarkPlus className="h-4 w-4" />
              Save Current Configuration
            </Button>
          ) : (
            <div className="space-y-3 p-3 rounded-lg border bg-muted/30">
              <div className="space-y-2">
                <Label htmlFor="preset-name">Preset Name</Label>
                <Input
                  id="preset-name"
                  placeholder="My Custom Preset"
                  value={newPresetName}
                  onChange={(e) => setNewPresetName(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="preset-description">Description (optional)</Label>
                <Input
                  id="preset-description"
                  placeholder="Brief description..."
                  value={newPresetDescription}
                  onChange={(e) => setNewPresetDescription(e.target.value)}
                />
              </div>
              <div className="flex gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  className="flex-1"
                  onClick={() => {
                    setShowSaveForm(false);
                    setNewPresetName("");
                    setNewPresetDescription("");
                  }}
                >
                  Cancel
                </Button>
                <Button size="sm" className="flex-1 gap-2" onClick={handleSavePreset}>
                  <Save className="h-4 w-4" />
                  Save Preset
                </Button>
              </div>
            </div>
          )}

          <Separator />

          {/* Preset List */}
          <div className="space-y-2">
            <Label className="text-sm font-medium">Available Presets</Label>
            <ScrollArea className="h-[240px] pr-2">
              <div className="space-y-2">
                {presets.map((preset) => (
                  <div
                    key={preset.id}
                    className={cn(
                      "group flex items-center justify-between p-3 rounded-lg border transition-colors",
                      "hover:bg-muted/50"
                    )}
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-sm truncate">
                          {preset.name}
                        </span>
                        {isCustomPreset(preset.id) && (
                          <Badge variant="outline" className="text-xs">
                            Custom
                          </Badge>
                        )}
                      </div>
                      {preset.description && (
                        <p className="text-xs text-muted-foreground truncate mt-0.5">
                          {preset.description}
                        </p>
                      )}
                      <div className="flex items-center gap-2 mt-1">
                        <Badge variant="secondary" className="text-xs">
                          {preset.scenario || "Default"}
                        </Badge>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 ml-2">
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-8 w-8"
                        onClick={() => handleApplyPreset(preset)}
                      >
                        <Check className="h-4 w-4" />
                      </Button>
                      {isCustomPreset(preset.id) && (
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-8 w-8 text-destructive opacity-0 group-hover:opacity-100"
                          onClick={() => handleDeletePreset(preset.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
