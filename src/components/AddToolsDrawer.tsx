import { useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Check, Sparkles, ExternalLink } from "lucide-react";
import { toast } from "sonner";

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetFooter,
} from "@/components/ui/sheet";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";

import {
  TOGGLEABLE_FEATURES,
  TIER_LABELS,
  TIER_DESCRIPTIONS,
  type FeatureTier,
  type ToggleableFeature,
} from "@/config/toggleableFeatures";
import { useFeaturePreferences } from "@/hooks/useFeaturePreferences";

// Order packs appear in the drawer
const PACK_ORDER: FeatureTier[] = [
  "pack-hiring",
  "pack-clients",
  "pack-audit",
  "pack-scaling",
  "pack-growth",
  "power",
];

const PACK_GRADIENTS: Record<FeatureTier, string> = {
  essential: "from-emerald-500 to-teal-500",
  "pack-hiring": "from-violet-500 to-purple-500",
  "pack-clients": "from-sky-500 to-blue-500",
  "pack-audit": "from-amber-500 to-orange-500",
  "pack-scaling": "from-rose-500 to-pink-500",
  "pack-growth": "from-lime-500 to-emerald-500",
  power: "from-slate-500 to-slate-700",
};

interface AddToolsDrawerProps {
  trigger?: React.ReactNode;
  defaultOpen?: boolean;
}

export function AddToolsDrawer({ trigger, defaultOpen }: AddToolsDrawerProps) {
  const [open, setOpen] = useState(defaultOpen ?? false);
  const { userOverrides, teamDefaults, toggleFeature } = useFeaturePreferences();

  const isPinned = (feature: ToggleableFeature): boolean => {
    if (userOverrides.has(feature.key)) return userOverrides.get(feature.key)!;
    if (teamDefaults.has(feature.key)) return teamDefaults.get(feature.key)!;
    return feature.tier === "essential";
  };

  const handleToggle = (feature: ToggleableFeature) => {
    const next = !isPinned(feature);
    toggleFeature({ key: feature.key, enabled: next });
    toast.success(
      next
        ? `Added “${feature.label}” to your workspace`
        : `Removed “${feature.label}” from your workspace`
    );
  };

  // Group non-essential features by tier
  const grouped = PACK_ORDER.map((tier) => ({
    tier,
    features: TOGGLEABLE_FEATURES.filter((f) => f.tier === tier),
  })).filter((g) => g.features.length > 0);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        {trigger ?? (
          <Button variant="outline" size="sm" className="gap-2">
            <Plus className="h-4 w-4" />
            Add Tools
          </Button>
        )}
      </SheetTrigger>

      <SheetContent side="right" className="w-full sm:max-w-[480px] p-0 flex flex-col">
        <SheetHeader className="px-6 pt-6 pb-4 border-b">
          <div className="flex items-center gap-2">
            <div className="rounded-lg bg-gradient-to-br from-primary to-primary/60 p-2">
              <Sparkles className="h-4 w-4 text-primary-foreground" />
            </div>
            <SheetTitle>Customize your workspace</SheetTitle>
          </div>
          <SheetDescription>
            Add tools as your agency grows. Remove anytime in Profile → Features.
          </SheetDescription>
        </SheetHeader>

        <ScrollArea className="flex-1 px-6 py-4">
          <Accordion
            type="multiple"
            defaultValue={["pack-hiring"]}
            className="space-y-2"
          >
            {grouped.map(({ tier, features }) => {
              const pinnedCount = features.filter(isPinned).length;
              return (
                <AccordionItem
                  key={tier}
                  value={tier}
                  className="border rounded-lg px-3 bg-card"
                >
                  <AccordionTrigger className="hover:no-underline py-3">
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <div
                        className={`h-8 w-8 rounded-md bg-gradient-to-br ${PACK_GRADIENTS[tier]} flex-shrink-0`}
                      />
                      <div className="flex-1 min-w-0 text-left">
                        <div className="font-medium text-sm">
                          {TIER_LABELS[tier]}
                        </div>
                        <div className="text-xs text-muted-foreground truncate">
                          {TIER_DESCRIPTIONS[tier]}
                        </div>
                      </div>
                      {pinnedCount > 0 && (
                        <Badge variant="secondary" className="ml-2">
                          {pinnedCount}/{features.length}
                        </Badge>
                      )}
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="pb-3">
                    <div className="space-y-1 pt-1">
                      <AnimatePresence initial={false}>
                        {features.map((feature) => {
                          const pinned = isPinned(feature);
                          return (
                            <motion.div
                              key={feature.key}
                              layout
                              initial={{ opacity: 0, y: -4 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0 }}
                              transition={{ duration: 0.15 }}
                              className="flex items-start gap-3 p-2 rounded-md hover:bg-muted/50 transition-colors"
                            >
                              <div className="flex-1 min-w-0">
                                <div className="text-sm font-medium leading-tight">
                                  {feature.label}
                                </div>
                                <div className="text-xs text-muted-foreground mt-0.5">
                                  {feature.description}
                                </div>
                              </div>
                              <Button
                                size="sm"
                                variant={pinned ? "secondary" : "outline"}
                                className="h-7 gap-1 flex-shrink-0"
                                onClick={() => handleToggle(feature)}
                              >
                                {pinned ? (
                                  <>
                                    <Check className="h-3 w-3" />
                                    Added
                                  </>
                                ) : (
                                  <>
                                    <Plus className="h-3 w-3" />
                                    Add
                                  </>
                                )}
                              </Button>
                            </motion.div>
                          );
                        })}
                      </AnimatePresence>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              );
            })}
          </Accordion>
        </ScrollArea>

        <SheetFooter className="px-6 py-4 border-t">
          <Button variant="ghost" size="sm" asChild className="w-full justify-between">
            <Link to="/profile?tab=features" onClick={() => setOpen(false)}>
              Advanced feature management
              <ExternalLink className="h-3 w-3" />
            </Link>
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
