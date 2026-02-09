import { PROVIDER_TYPE_CONFIG, type ServiceProviderTypeId } from "@/constants/providerTypes";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const SERVICE_PROVIDER_IDS: ServiceProviderTypeId[] = [
  "icf", "group-home", "shared-living", "independent", "agency-nonmed",
  "home-health", "youth-housing", "money-manager", "medical-transport", "adult-day",
];

interface ProviderTypeSelectorProps {
  selectedProvider: ServiceProviderTypeId | null;
  onSelect: (id: ServiceProviderTypeId) => void;
}

export function ProviderTypeSelector({ selectedProvider, onSelect }: ProviderTypeSelectorProps) {
  const selectedCfg = selectedProvider ? PROVIDER_TYPE_CONFIG[selectedProvider] : null;
  const SelectedIcon = selectedCfg?.icon;

  return (
    <div className="mb-3">
      <Select
        value={selectedProvider ?? ""}
        onValueChange={(val) => onSelect(val as ServiceProviderTypeId)}
      >
        <SelectTrigger className="w-full sm:w-[280px] h-9 text-xs">
          <SelectValue placeholder="Select provider type">
            {selectedCfg && SelectedIcon && (
              <span className="flex items-center gap-2">
                <SelectedIcon className="h-4 w-4 shrink-0" />
                {selectedCfg.shortLabel}
              </span>
            )}
          </SelectValue>
        </SelectTrigger>
        <SelectContent className="z-50 bg-popover">
          {SERVICE_PROVIDER_IDS.map((id) => {
            const cfg = PROVIDER_TYPE_CONFIG[id];
            const Icon = cfg.icon;
            return (
              <SelectItem key={id} value={id} className="text-xs">
                <span className="flex items-center gap-2">
                  <Icon className="h-4 w-4 shrink-0" />
                  {cfg.shortLabel}
                </span>
              </SelectItem>
            );
          })}
        </SelectContent>
      </Select>
    </div>
  );
}

export { SERVICE_PROVIDER_IDS };
