import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Sparkles, Settings2, ArrowRight, Check, ExternalLink, Layers } from "lucide-react";
import { ServiceLinesDrawer } from "@/components/ServiceLinesDrawer";
import { useServiceLines } from "@/hooks/useServiceLines";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useQueryClient } from "@tanstack/react-query";
import {
  ROLE_PRESETS,
  buildPresetPayload,
  type RolePreset,
} from "@/config/featureRolePresets";
import {
  TOGGLEABLE_FEATURES,
  groupFeaturesByCategory,
  CATEGORY_LABELS,
  type FeatureCategory,
} from "@/config/toggleableFeatures";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Called after a preset is successfully applied */
  onComplete?: () => void;
}

const CATEGORY_COLORS: Record<FeatureCategory, string> = {
  START: "text-pink-600 dark:text-pink-400",
  LEARN: "text-blue-600 dark:text-blue-400",
  SUSTAIN: "text-emerald-600 dark:text-emerald-400",
  EXIT: "text-amber-600 dark:text-amber-400",
  ADMIN: "text-violet-600 dark:text-violet-400",
};

export function WorkspaceSetupStep({ open, onOpenChange, onComplete }: Props) {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Default to "owner" — full suite, safest pre-selection
  const [selectedPresetId, setSelectedPresetId] = useState<string>("owner");
  const [mode, setMode] = useState<"preset" | "manual">("preset");
  const [manualEnabled, setManualEnabled] = useState<Set<string>>(
    () => new Set(TOGGLEABLE_FEATURES.map((f) => f.key))
  );
  const [saving, setSaving] = useState(false);
  const [serviceDrawerOpen, setServiceDrawerOpen] = useState(false);
  const { enabledServices } = useServiceLines();

  const grouped = useMemo(() => groupFeaturesByCategory(), []);

  const selectedPreset = ROLE_PRESETS.find((p) => p.id === selectedPresetId);

  const previewKeys = useMemo(() => {
    if (mode === "manual") return Array.from(manualEnabled);
    if (!selectedPreset) return [];
    return selectedPreset.enabledKeys ?? TOGGLEABLE_FEATURES.map((f) => f.key);
  }, [mode, manualEnabled, selectedPreset]);

  const handleSelectPreset = (preset: RolePreset) => {
    setSelectedPresetId(preset.id);
    // Sync manual state to preset selection so switching modes feels coherent
    const enabled = preset.enabledKeys
      ? new Set(preset.enabledKeys)
      : new Set(TOGGLEABLE_FEATURES.map((f) => f.key));
    setManualEnabled(enabled);
  };

  const toggleManual = (key: string) => {
    setManualEnabled((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const handleApply = async () => {
    if (!user) {
      toast.error("Please sign in to save preferences");
      return;
    }
    setSaving(true);
    try {
      let payload;
      if (mode === "preset") {
        payload = buildPresetPayload(selectedPresetId, user.id);
      } else {
        payload = TOGGLEABLE_FEATURES.map((f) => ({
          user_id: user.id,
          feature_key: f.key,
          enabled: manualEnabled.has(f.key),
        }));
      }

      const { error } = await supabase
        .from("user_feature_preferences")
        .upsert(payload, { onConflict: "user_id,feature_key" });

      if (error) throw error;

      // Mark step as done so the dashboard checklist updates
      localStorage.setItem("workspace-setup-complete", "true");
      queryClient.invalidateQueries({ queryKey: ["user-feature-prefs", user.id] });

      toast.success(
        mode === "preset"
          ? `Workspace set up for ${selectedPreset?.label}`
          : "Workspace customized"
      );
      onComplete?.();
      onOpenChange(false);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to save preferences");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-foreground">
            <Sparkles className="h-5 w-5 text-primary" />
            Customize Your Workspace
          </DialogTitle>
          <DialogDescription>
            Pick the role that best matches how you'll use FocusOS — we'll show
            you the tools you need and hide the rest. You can change this anytime
            in <strong>Profile → Features</strong>.
          </DialogDescription>
        </DialogHeader>

        {/* Mode toggle */}
        <div className="flex gap-2 border-b pb-3">
          <Button
            variant={mode === "preset" ? "default" : "ghost"}
            size="sm"
            onClick={() => setMode("preset")}
            className="gap-1.5"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Choose a role
          </Button>
          <Button
            variant={mode === "manual" ? "default" : "ghost"}
            size="sm"
            onClick={() => setMode("manual")}
            className="gap-1.5"
          >
            <Settings2 className="h-3.5 w-3.5" />
            Customize manually
          </Button>
        </div>

        {mode === "preset" && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid gap-3 sm:grid-cols-2"
          >
            {ROLE_PRESETS.map((preset) => {
              const Icon = preset.icon;
              const isSelected = selectedPresetId === preset.id;
              const featureCount = preset.enabledKeys?.length ?? TOGGLEABLE_FEATURES.length;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleSelectPreset(preset)}
                  className={`text-left p-4 rounded-xl border-2 transition-all ${
                    isSelected
                      ? "border-primary bg-primary/5 shadow-sm"
                      : "border-border bg-card hover:border-primary/40"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`p-2 rounded-lg bg-gradient-to-br ${preset.gradient} text-white flex-shrink-0`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-semibold text-sm text-foreground">
                          {preset.label}
                        </p>
                        {isSelected && (
                          <Check className="h-4 w-4 text-primary flex-shrink-0" />
                        )}
                      </div>
                      <p className="text-xs italic text-muted-foreground mt-0.5">
                        "{preset.tagline}"
                      </p>
                      <p className="text-xs text-muted-foreground mt-2 leading-snug">
                        {preset.description}
                      </p>
                      <Badge variant="secondary" className="mt-2 text-[10px]">
                        {featureCount} feature{featureCount === 1 ? "" : "s"} enabled
                      </Badge>
                    </div>
                  </div>
                </button>
              );
            })}
          </motion.div>
        )}

        {mode === "manual" && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <p className="text-xs text-muted-foreground mb-3">
              Toggle individual features. {manualEnabled.size} of {TOGGLEABLE_FEATURES.length} enabled.
            </p>
            <Accordion type="multiple" defaultValue={["START", "LEARN", "SUSTAIN"]}>
              {(Object.keys(grouped) as FeatureCategory[]).map((cat) => (
                <AccordionItem key={cat} value={cat}>
                  <AccordionTrigger className="hover:no-underline py-3">
                    <span className={`text-sm font-medium ${CATEGORY_COLORS[cat]}`}>
                      {CATEGORY_LABELS[cat]}{" "}
                      <span className="text-muted-foreground font-normal">
                        ({grouped[cat].filter((f) => manualEnabled.has(f.key)).length}/{grouped[cat].length})
                      </span>
                    </span>
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="space-y-2">
                      {grouped[cat].map((f) => (
                        <div
                          key={f.key}
                          className="flex items-start gap-3 py-2 px-2 rounded hover:bg-muted/50"
                        >
                          <Switch
                            checked={manualEnabled.has(f.key)}
                            onCheckedChange={() => toggleManual(f.key)}
                            className="mt-0.5"
                          />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-foreground">
                              {f.label}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {f.description}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </motion.div>
        )}

        {/* Preview strip */}
        <Card className="bg-muted/40 p-3">
          <p className="text-xs font-medium text-foreground mb-1">
            You'll see {previewKeys.length} of {TOGGLEABLE_FEATURES.length} features in your sidebar
          </p>
          <p className="text-xs text-muted-foreground">
            Hidden tools stay accessible via direct URL. Required pages (auth,
            profile, compliance) are always visible.
          </p>
        </Card>

        {/* DODD Service Lines */}
        <Card className="border-primary/30 bg-primary/5 p-3">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-500 text-white">
              <Layers className="h-4 w-4" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-foreground">
                DODD Service Lines
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                {enabledServices.length > 0
                  ? `${enabledServices.length} service${enabledServices.length === 1 ? "" : "s"} configured: ${enabledServices.slice(0, 3).map((s) => s.shortLabel).join(", ")}${enabledServices.length > 3 ? "…" : ""}`
                  : "Tell us which DODD services you provide (HPC, NMT, ADS, VocHab…) — or add a custom one."}
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setServiceDrawerOpen(true)}
              className="flex-shrink-0"
            >
              Configure
            </Button>
          </div>
        </Card>

        <ServiceLinesDrawer
          open={serviceDrawerOpen}
          onOpenChange={setServiceDrawerOpen}
        />

        <DialogFooter className="flex-col sm:flex-row gap-2 sm:gap-3">
          <Link
            to="/profile?tab=features"
            className="text-xs text-muted-foreground hover:text-foreground inline-flex items-center gap-1 mr-auto"
            onClick={() => onOpenChange(false)}
          >
            Manage all features <ExternalLink className="h-3 w-3" />
          </Link>
          <Button
            variant="ghost"
            onClick={() => onOpenChange(false)}
            disabled={saving}
          >
            Skip for now
          </Button>
          <Button onClick={handleApply} disabled={saving} className="gap-2">
            {saving ? "Saving…" : "Apply & continue"}
            {!saving && <ArrowRight className="h-4 w-4" />}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
