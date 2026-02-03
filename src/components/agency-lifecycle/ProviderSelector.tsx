import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Filter, ChevronDown, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  HoverCard, 
  HoverCardContent, 
  HoverCardTrigger 
} from "@/components/ui/hover-card";
import { 
  useProviderSelection, 
  PROVIDER_TYPES, 
  ProviderTypeId 
} from "@/contexts/ProviderSelectionContext";
import { cn } from "@/lib/utils";

interface ProviderSelectorProps {
  className?: string;
  compact?: boolean;
}

export function ProviderSelector({ className, compact = false }: ProviderSelectorProps) {
  const { 
    selectedProvider, 
    setSelectedProvider, 
    clearSelection,
    showAllContent,
    setShowAllContent 
  } = useProviderSelection();
  const [isExpanded, setIsExpanded] = useState(!compact || !!selectedProvider);

  const selectedInfo = selectedProvider 
    ? PROVIDER_TYPES.find(p => p.id === selectedProvider) 
    : null;

  const handleSelect = (id: ProviderTypeId) => {
    if (selectedProvider === id) {
      clearSelection();
    } else {
      setSelectedProvider(id);
    }
  };

  if (compact && !isExpanded) {
    return (
      <div className={cn("mb-6", className)}>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setIsExpanded(true)}
          className="gap-2"
        >
          <Filter className="w-4 h-4" />
          Filter by Provider Type
          <ChevronDown className="w-4 h-4" />
        </Button>
      </div>
    );
  }

  return (
    <div className={cn("mb-6 space-y-4", className)}>
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-muted-foreground" />
          <span className="text-sm font-medium">Filter by Provider Type:</span>
          {selectedInfo && (
            <Badge 
              className={cn(
                "font-semibold",
                selectedInfo.bgColor,
                selectedInfo.color,
                "border",
                selectedInfo.borderColor
              )}
            >
              {selectedInfo.shortLabel}
              <button 
                onClick={clearSelection}
                className="ml-1 hover:opacity-70"
              >
                <X className="w-3 h-3" />
              </button>
            </Badge>
          )}
        </div>
        
        {selectedProvider && (
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowAllContent(!showAllContent)}
              className="gap-1 text-xs"
            >
              {showAllContent ? (
                <>
                  <EyeOff className="w-3 h-3" />
                  Hide Other Content
                </>
              ) : (
                <>
                  <Eye className="w-3 h-3" />
                  Show All Content
                </>
              )}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={clearSelection}
              className="gap-1 text-xs text-muted-foreground"
            >
              Clear Filter
            </Button>
          </div>
        )}
      </div>

      <div className="inline-flex flex-wrap h-auto gap-1.5 items-center justify-start rounded-md bg-muted p-1">
        <AnimatePresence mode="popLayout">
          {PROVIDER_TYPES.map((provider) => {
            const isSelected = selectedProvider === provider.id;
            const isVisible = !selectedProvider || isSelected || showAllContent;
            const IconComponent = provider.icon;
            
            return (
              <motion.div
                key={provider.id}
                layout
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ 
                  opacity: isVisible ? 1 : 0.5, 
                  scale: 1 
                }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ duration: 0.2 }}
              >
                <HoverCard openDelay={100} closeDelay={100}>
                  <HoverCardTrigger asChild>
                    <button
                      onClick={() => handleSelect(provider.id)}
                      className={cn(
                        "text-[9px] sm:text-[10px] md:text-xs px-2 py-1.5 flex items-center gap-1 whitespace-nowrap",
                        "rounded-sm transition-all duration-200",
                        isSelected
                          ? "bg-background text-foreground shadow-sm"
                          : "text-muted-foreground hover:text-foreground hover:bg-muted"
                      )}
                    >
                      <IconComponent className={cn("h-3 w-3 shrink-0", provider.color)} />
                      <span className="truncate max-w-[60px] sm:max-w-none">{provider.shortLabel}</span>
                    </button>
                  </HoverCardTrigger>
                  <HoverCardContent side="bottom" align="center" className="w-80 p-0 overflow-hidden">
                    <div className={cn("p-3 border-b", provider.bgColor, provider.borderColor)}>
                      <div className="flex items-center gap-2">
                        <div className={cn("w-8 h-8 rounded-full flex items-center justify-center", provider.bgColor)}>
                          <IconComponent className={cn("w-4 h-4", provider.color)} />
                        </div>
                        <span className={cn("font-display font-semibold", provider.color)}>
                          {provider.label}
                        </span>
                      </div>
                    </div>
                    <div className="p-3">
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {provider.ttsDescription}
                      </p>
                      <p className="text-xs text-muted-foreground/70 mt-2 italic">
                        Click to filter content for this provider type
                      </p>
                    </div>
                  </HoverCardContent>
                </HoverCard>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {selectedProvider && (
        <motion.p
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-sm text-muted-foreground"
        >
          Showing content tailored for <span className={cn("font-semibold", selectedInfo?.color)}>{selectedInfo?.label}</span> providers.
          {!showAllContent && " Other content is collapsed below."}
        </motion.p>
      )}
    </div>
  );
}
