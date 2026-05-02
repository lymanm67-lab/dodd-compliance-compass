import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Search, RotateCcw, Users, User, Sliders } from "lucide-react";
import { toast } from "sonner";
import {
  TOGGLEABLE_FEATURES,
  groupFeaturesByCategory,
  CATEGORY_LABELS,
  type FeatureCategory,
} from "@/config/toggleableFeatures";
import { useFeaturePreferences } from "@/hooks/useFeaturePreferences";

const CATEGORY_COLORS: Record<FeatureCategory, string> = {
  START: "bg-pink-500/10 text-pink-700 dark:text-pink-300 border-pink-500/30",
  LEARN: "bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-500/30",
  SUSTAIN: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30",
  EXIT: "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/30",
  ADMIN: "bg-violet-500/10 text-violet-700 dark:text-violet-300 border-violet-500/30",
};

export function FeatureTogglesTab() {
  const [search, setSearch] = useState("");
  const {
    userOverrides,
    teamDefaults,
    toggleFeature,
    resetUserPrefs,
    setTeamDefault,
    isTeamAdmin,
    hasTeam,
    teamName,
    isLoading,
  } = useFeaturePreferences();

  const grouped = useMemo(() => groupFeaturesByCategory(), []);

  const filteredGrouped = useMemo(() => {
    if (!search.trim()) return grouped;
    const q = search.toLowerCase();
    const out: Partial<Record<FeatureCategory, typeof TOGGLEABLE_FEATURES>> = {};
    (Object.keys(grouped) as FeatureCategory[]).forEach((cat) => {
      const matches = grouped[cat].filter(
        (f) => f.label.toLowerCase().includes(q) || f.description.toLowerCase().includes(q)
      );
      if (matches.length) out[cat] = matches;
    });
    return out as Record<FeatureCategory, typeof TOGGLEABLE_FEATURES>;
  }, [grouped, search]);

  const enabledFor = (key: string): boolean => {
    if (userOverrides.has(key)) return userOverrides.get(key)!;
    if (teamDefaults.has(key)) return teamDefaults.get(key)!;
    return true;
  };

  const teamEnabledFor = (key: string): boolean => {
    return teamDefaults.has(key) ? teamDefaults.get(key)! : true;
  };

  const handleUserToggle = (key: string, current: boolean) => {
    toggleFeature(
      { key, enabled: !current },
      {
        onSuccess: () => toast.success(!current ? "Feature shown" : "Feature hidden"),
        onError: (e: Error) => toast.error(e.message),
      }
    );
  };

  const handleTeamToggle = (key: string, current: boolean) => {
    setTeamDefault(
      { key, enabled: !current },
      {
        onSuccess: () => toast.success("Team default updated"),
        onError: (e: Error) => toast.error(e.message),
      }
    );
  };

  const handleReset = () => {
    if (!confirm("Reset all your personal feature toggles to defaults?")) return;
    resetUserPrefs(undefined, {
      onSuccess: () => toast.success("Personal preferences reset"),
      onError: (e: Error) => toast.error(e.message),
    });
  };

  const overrideCount = userOverrides.size;
  const categoriesToRender = Object.keys(filteredGrouped) as FeatureCategory[];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-6"
    >
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sliders className="h-5 w-5 text-primary" />
            Customize Your Workspace
          </CardTitle>
          <CardDescription>
            Show or hide features to keep FocusOS focused on what you actually use.
            Hidden features are removed from navigation but routes still work via direct
            link. Required tools (auth, profile, compliance gates) are always visible.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search features…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
            <Button
              variant="outline"
              onClick={handleReset}
              disabled={overrideCount === 0}
              className="gap-2"
            >
              <RotateCcw className="h-4 w-4" />
              Reset ({overrideCount})
            </Button>
          </div>

          {hasTeam && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground bg-muted/40 rounded-lg p-3">
              <Users className="h-4 w-4 flex-shrink-0" />
              <span>
                You're in team <strong className="text-foreground">{teamName}</strong>.
                {isTeamAdmin
                  ? " As an admin, you can set team-wide defaults that apply to all members."
                  : " Team defaults are set by your admin; your personal toggles always win."}
              </span>
            </div>
          )}

          {!isLoading && (
            <div className="grid grid-cols-3 gap-2 text-xs">
              <div className="flex items-center gap-1.5 text-muted-foreground">
                <User className="h-3 w-3" /> Personal
              </div>
              {isTeamAdmin && hasTeam && (
                <div className="flex items-center gap-1.5 text-muted-foreground">
                  <Users className="h-3 w-3" /> Team default
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      <Accordion type="multiple" defaultValue={categoriesToRender} className="space-y-3">
        {categoriesToRender.map((cat) => (
          <AccordionItem
            key={cat}
            value={cat}
            className="border rounded-lg bg-card overflow-hidden"
          >
            <AccordionTrigger className="px-4 hover:no-underline">
              <div className="flex items-center gap-3">
                <Badge variant="outline" className={CATEGORY_COLORS[cat]}>
                  {cat}
                </Badge>
                <span className="text-sm font-medium text-foreground">
                  {CATEGORY_LABELS[cat]}
                </span>
                <span className="text-xs text-muted-foreground">
                  ({filteredGrouped[cat].length})
                </span>
              </div>
            </AccordionTrigger>
            <AccordionContent className="px-4 pb-4">
              <div className="divide-y divide-border">
                {filteredGrouped[cat].map((f) => {
                  const personalEnabled = enabledFor(f.key);
                  const teamEnabled = teamEnabledFor(f.key);
                  const hasUserOverride = userOverrides.has(f.key);
                  return (
                    <div
                      key={f.key}
                      className="py-3 flex items-start gap-4"
                    >
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="text-sm font-medium text-foreground">{f.label}</p>
                          {hasUserOverride && (
                            <Badge variant="secondary" className="text-[10px]">
                              Custom
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {f.description}
                        </p>
                        <p className="text-[10px] text-muted-foreground/70 mt-0.5 font-mono">
                          {f.key}
                        </p>
                      </div>
                      <div className="flex items-center gap-4 pt-0.5">
                        <div className="flex flex-col items-center gap-1">
                          <Switch
                            checked={personalEnabled}
                            onCheckedChange={() => handleUserToggle(f.key, personalEnabled)}
                          />
                          <span className="text-[10px] text-muted-foreground">You</span>
                        </div>
                        {isTeamAdmin && hasTeam && (
                          <div className="flex flex-col items-center gap-1">
                            <Switch
                              checked={teamEnabled}
                              onCheckedChange={() => handleTeamToggle(f.key, teamEnabled)}
                            />
                            <span className="text-[10px] text-muted-foreground">Team</span>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>

      {categoriesToRender.length === 0 && (
        <Card>
          <CardContent className="py-10 text-center text-sm text-muted-foreground">
            No features match "{search}"
          </CardContent>
        </Card>
      )}
    </motion.div>
  );
}
