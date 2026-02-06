import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PROPOSAL_TEMPLATES, ProposalTemplate } from "@/lib/proposalTemplates";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { Check, Sparkles, ArrowRight } from "lucide-react";

interface Props {
  onSelect: (template: ProposalTemplate) => void;
  onSkip: () => void;
}

export function ProposalTemplateSelector({ onSelect, onSkip }: Props) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-bold flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-cyan-400" />
            Start with a Template
          </h3>
          <p className="text-sm text-muted-foreground mt-1">
            Select a pre-built proposal template, then customize every detail.
          </p>
        </div>
        <Button variant="ghost" size="sm" onClick={onSkip} className="text-muted-foreground">
          Start blank <ArrowRight className="h-3.5 w-3.5 ml-1" />
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <AnimatePresence>
          {PROPOSAL_TEMPLATES.map((template, i) => (
            <motion.div
              key={template.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08, type: "spring", stiffness: 200 }}
              onMouseEnter={() => setHoveredId(template.id)}
              onMouseLeave={() => setHoveredId(null)}
            >
              <Card
                className={cn(
                  "cursor-pointer transition-all hover:shadow-lg border-2 overflow-hidden group",
                  hoveredId === template.id ? "border-primary shadow-md" : "border-transparent"
                )}
                onClick={() => onSelect(template)}
              >
                {/* Gradient Header */}
                <div className={cn(
                  "h-2 w-full bg-gradient-to-r transition-all",
                  template.color,
                  hoveredId === template.id ? "h-3" : ""
                )} />
                <CardContent className="pt-5 pb-4 px-5">
                  <div className="flex items-start gap-3">
                    <span className="text-2xl">{template.icon}</span>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-semibold text-sm">{template.name}</h4>
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{template.description}</p>
                    </div>
                  </div>

                  {/* Quick stats */}
                  <div className="flex flex-wrap gap-1.5 mt-4">
                    <Badge variant="outline" className="text-[10px]">
                      {template.data.lineItems.length} services
                    </Badge>
                    <Badge variant="outline" className="text-[10px]">
                      {template.data.duration.replace("-", " ")}
                    </Badge>
                    <Badge variant="outline" className="text-[10px]">
                      ${template.data.lineItems
                        .filter(li => li.type === "fixed")
                        .reduce((s, li) => s + li.price, 0)
                        .toLocaleString()} fixed
                    </Badge>
                  </div>

                  {/* Hover CTA */}
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{
                      opacity: hoveredId === template.id ? 1 : 0,
                      height: hoveredId === template.id ? "auto" : 0,
                    }}
                    className="overflow-hidden"
                  >
                    <Button
                      size="sm"
                      className={cn(
                        "w-full mt-3 bg-gradient-to-r text-white",
                        template.color
                      )}
                    >
                      <Check className="h-3.5 w-3.5 mr-1" /> Use This Template
                    </Button>
                  </motion.div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
