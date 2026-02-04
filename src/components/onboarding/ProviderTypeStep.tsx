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
          <div key={categoryId} className="space-y-3">
            <div className="flex items-center gap-2 mb-2 pb-2 border-b border-primary/10">
              <div className={cn(
                "w-2 h-2 rounded-full",
                categoryId === 'residential' ? 'bg-blue-500' : 
                categoryId === 'support' ? 'bg-emerald-500' : 'bg-amber-500'
              )} />
              <h4 className={cn(
                "text-sm font-semibold",
                categoryId === 'residential' ? 'text-blue-600' : 
                categoryId === 'support' ? 'text-emerald-600' : 'text-amber-600'
              )}>
                {category.label}
              </h4>
              <span className="text-xs text-muted-foreground">— {category.description}</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {category.providers.map((providerId) => {
                const config = PROVIDER_TYPE_CONFIG[providerId];
                const Icon = config.icon;
                const isSelected = selectedType === providerId;
                
                return (
                  <button
                    key={providerId}
                    onClick={() => onSelect(providerId)}
                    className={cn(
                      "flex items-center gap-3 p-3 rounded-xl border-2 transition-all text-left group",
                      "hover:shadow-lg hover:scale-[1.02]",
                      isSelected
                        ? `${config.borderColor} ${config.bgColor} shadow-md`
                        : `${config.borderColor.replace('border-', 'border-').replace('-500', '-300').replace('-400', '-200')} hover:${config.borderColor} bg-card`
                    )}
                  >
                    <div className={cn(
                      "w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 transition-all",
                      isSelected 
                        ? `${config.bgColor} shadow-inner` 
                        : `${config.bgColor.replace('/20', '/10').replace('/30', '/15')} group-hover:${config.bgColor}`
                    )}>
                      <Icon className={cn(
                        "w-6 h-6 transition-transform group-hover:scale-110",
                        config.color
                      )} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className={cn(
                        "font-semibold text-sm truncate",
                        isSelected ? config.color : "text-foreground"
                      )}>
                        {config.shortLabel}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">
                        {config.label !== config.shortLabel ? config.label : config.ttsDescription.slice(0, 40) + "..."}
                      </p>
                    </div>
                    {isSelected && (
                      <Badge className={cn(
                        "flex-shrink-0 font-medium",
                        config.bgColor, 
                        config.color,
                        "border",
                        config.borderColor
                      )}>
                        ✓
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
