import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Search,
  FileCheck,
  Settings,
  GraduationCap,
  Shield,
  BarChart3,
  DollarSign,
  ChevronDown,
  ChevronRight,
  Lightbulb,
  Download,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import type { ToolkitCategory, ToolkitItem } from "@/data/consultantToolkitData";

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Search,
  FileCheck,
  Settings,
  GraduationCap,
  Shield,
  BarChart3,
  DollarSign,
};

function ToolItem({ tool, color }: { tool: ToolkitItem; color: string }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div
      className={cn(
        "border rounded-lg p-3 transition-all hover:shadow-sm cursor-pointer",
        expanded ? "bg-muted/40 border-border" : "border-border/50 hover:border-border"
      )}
      onClick={() => setExpanded(!expanded)}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <ChevronRight
              className={cn(
                "h-3.5 w-3.5 shrink-0 transition-transform text-muted-foreground",
                expanded && "rotate-90"
              )}
            />
            <p className="font-medium text-sm break-words">{tool.name}</p>
          </div>
          <p className="text-xs text-muted-foreground mt-1 ml-5.5 break-words">
            {tool.description}
          </p>
        </div>
      </div>
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="mt-2 ml-5.5 space-y-1.5">
              {tool.details.map((detail, i) => (
                <div key={i} className="flex items-start gap-2">
                  <div className={cn("w-1.5 h-1.5 rounded-full mt-1.5 shrink-0", color.replace("text-", "bg-"))} />
                  <span className="text-xs break-words">{detail}</span>
                </div>
              ))}
              <Button
                variant="outline"
                size="sm"
                className="mt-2 text-xs h-7"
                onClick={(e) => {
                  e.stopPropagation();
                  toast.info("Template download coming soon!");
                }}
              >
                <Download className="h-3 w-3 mr-1" />
                Download Template
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function ConsultantToolkitCategory({ category }: { category: ToolkitCategory }) {
  const [isOpen, setIsOpen] = useState(false);
  const Icon = iconMap[category.icon] || Search;

  return (
    <Card className={cn("overflow-hidden transition-all", isOpen && category.borderColor)}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full text-left p-4 sm:p-5 flex items-start gap-3 hover:bg-muted/30 transition-colors"
      >
        <div className={cn("p-2.5 rounded-xl shrink-0", category.bgColor)}>
          <Icon className={cn("h-5 w-5", category.color)} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-semibold text-sm sm:text-base break-words">{category.title}</h3>
            <Badge variant="outline" className="text-[10px] shrink-0">
              {category.tools.length} tools
            </Badge>
          </div>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 break-words">
            {category.subtitle}
          </p>
        </div>
        <motion.div
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.2 }}
          className="shrink-0 mt-1"
        >
          <ChevronDown className="h-4 w-4 text-muted-foreground" />
        </motion.div>
      </button>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <CardContent className="pt-0 pb-4 px-4 sm:px-5 space-y-3">
              <div className="space-y-2">
                {category.tools.map((tool) => (
                  <ToolItem key={tool.id} tool={tool} color={category.color} />
                ))}
              </div>

              {/* Profit insight */}
              <div className={cn("rounded-lg p-3 border", category.bgColor, category.borderColor)}>
                <div className="flex items-start gap-2">
                  <Lightbulb className={cn("h-4 w-4 shrink-0 mt-0.5", category.color)} />
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground mb-0.5">
                      Why This Matters for Profit
                    </p>
                    <p className="text-xs leading-relaxed break-words">{category.profitInsight}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  );
}
