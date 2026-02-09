import { PROVIDER_TYPE_CONFIG, type ServiceProviderTypeId } from "@/constants/providerTypes";

const SERVICE_PROVIDER_IDS: ServiceProviderTypeId[] = [
  "icf", "group-home", "shared-living", "independent", "agency-nonmed",
  "home-health", "youth-housing", "money-manager", "medical-transport", "adult-day",
];

interface ProviderTypeSelectorProps {
  selectedProvider: ServiceProviderTypeId | null;
  onSelect: (id: ServiceProviderTypeId) => void;
}

export function ProviderTypeSelector({ selectedProvider, onSelect }: ProviderTypeSelectorProps) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {SERVICE_PROVIDER_IDS.map((id) => {
        const cfg = PROVIDER_TYPE_CONFIG[id];
        const Icon = cfg.icon;
        const isSelected = selectedProvider === id;
        return (
          <button
            key={id}
            onClick={() => onSelect(id)}
            className={`text-xs px-2 py-1.5 rounded-lg border transition-all flex items-center gap-1.5 ${
              isSelected
                ? `${cfg.bgColor} ${cfg.borderColor} ${cfg.color} font-semibold shadow-sm`
                : "bg-muted/50 border-transparent text-muted-foreground hover:bg-muted"
            }`}
          >
            <Icon className="h-3.5 w-3.5 shrink-0" />
            <span>{cfg.shortLabel}</span>
          </button>
        );
      })}
    </div>
  );
}

export { SERVICE_PROVIDER_IDS };
