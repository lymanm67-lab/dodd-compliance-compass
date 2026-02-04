import { PROVIDER_TYPE_CONFIG, PROVIDER_CATEGORIES, ProviderTypeId, ProviderTypeConfig } from "@/constants/providerTypes";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { speakText } from "@/lib/speechUtils";
import { toast } from "sonner";

interface ProviderTypeStepProps {
  selectedType: ProviderTypeId | null;
  onSelect: (type: ProviderTypeId) => void;
}

export function ProviderTypeStep({ selectedType, onSelect }: ProviderTypeStepProps) {
  const handleTTS = () => {
    const explanation = `Welcome to FocusOS! Let's personalize your experience. 
    Please select your provider type from the options below. 
    This determines which compliance tools, checklists, and guidance you'll see throughout the app.
    
    Core DD Residential includes Group Homes, ICFs, and Shared Living.
    DD Support Services includes Independent Providers, Agency Providers, and Youth Housing.
    Complementary HCBS includes Home Health, Medical Transportation, Adult Day Services, and Money Managers.`;
    speakText(explanation);
    toast.info("Explaining provider types...");
  };

  return (
    <div className="space-y-4">
      <div className="text-center mb-6">
        <div className="flex items-center justify-center gap-2">
          <h3 className="text-lg font-semibold text-foreground">Select Your Provider Type</h3>
          <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={handleTTS}>
            <Volume2 className="h-4 w-4" />
          </Button>
        </div>
        <p className="text-sm text-muted-foreground">
          This personalizes your onboarding experience and compliance tools
        </p>
      </div>

      <div className="space-y-6">
        {Object.entries(PROVIDER_CATEGORIES).map(([categoryId, category]) => (
          <div key={categoryId} className="space-y-2">
            <div className="flex items-center gap-2 mb-2">
              <h4 className="text-sm font-medium text-muted-foreground">{category.label}</h4>
              <span className="text-xs text-muted-foreground/70">— {category.description}</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {category.providers.map((providerId) => {
                const config = PROVIDER_TYPE_CONFIG[providerId];
                const Icon = config.icon;
                const isSelected = selectedType === providerId;
                
                return (
                  <button
                    key={providerId}
                    onClick={() => onSelect(providerId)}
                    className={cn(
                      "flex items-center gap-3 p-3 rounded-lg border-2 transition-all text-left",
                      "hover:shadow-md hover:scale-[1.02]",
                      isSelected
                        ? `${config.borderColor} ${config.bgColor}`
                        : "border-border hover:border-muted-foreground/30"
                    )}
                  >
                    <div className={cn(
                      "w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0",
                      isSelected ? config.bgColor : "bg-muted"
                    )}>
                      <Icon className={cn("w-5 h-5", isSelected ? config.color : "text-muted-foreground")} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className={cn(
                        "font-medium text-sm truncate",
                        isSelected ? "text-foreground" : "text-foreground/80"
                      )}>
                        {config.shortLabel}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">
                        {config.label !== config.shortLabel ? config.label : config.ttsDescription.slice(0, 50) + "..."}
                      </p>
                    </div>
                    {isSelected && (
                      <Badge variant="secondary" className={cn("flex-shrink-0", config.bgColor, config.color)}>
                        Selected
                      </Badge>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {selectedType && (
        <div className={cn(
          "mt-4 p-3 rounded-lg border",
          PROVIDER_TYPE_CONFIG[selectedType].bgColor,
          PROVIDER_TYPE_CONFIG[selectedType].borderColor
        )}>
          <p className="text-sm">
            <span className="font-medium">Great choice!</span>{" "}
            {PROVIDER_TYPE_CONFIG[selectedType].ttsDescription}
          </p>
        </div>
      )}
    </div>
  );
}
