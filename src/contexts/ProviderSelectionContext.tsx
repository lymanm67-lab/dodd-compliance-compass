import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { LucideIcon } from "lucide-react";
import { 
  ProviderTypeId, 
  PROVIDER_TYPE_CONFIG, 
  PROVIDER_TYPES_LIST,
  ProviderTypeConfig 
} from "@/constants/providerTypes";

// Re-export for backward compatibility
export type { ProviderTypeId, ServiceProviderTypeId } from "@/constants/providerTypes";

export interface ProviderTypeOption {
  id: ProviderTypeId;
  label: string;
  shortLabel: string;
  color: string;
  bgColor: string;
  borderColor: string;
  icon: LucideIcon;
  ttsDescription: string;
}

// Build PROVIDER_TYPES from centralized config for backward compatibility
export const PROVIDER_TYPES: ProviderTypeOption[] = PROVIDER_TYPES_LIST.map(config => ({
  id: config.id,
  label: config.label,
  shortLabel: config.shortLabel,
  color: config.color,
  bgColor: config.bgColor,
  borderColor: config.borderColor,
  icon: config.icon,
  ttsDescription: config.ttsDescription,
}));

interface ProviderSelectionContextType {
  selectedProvider: ProviderTypeId | null;
  setSelectedProvider: (id: ProviderTypeId | null) => void;
  clearSelection: () => void;
  showAllContent: boolean;
  setShowAllContent: (show: boolean) => void;
  isProviderSelected: (id: string) => boolean;
  getProviderInfo: (id: ProviderTypeId) => ProviderTypeOption | undefined;
}

const ProviderSelectionContext = createContext<ProviderSelectionContextType | undefined>(undefined);

const STORAGE_KEY = "fdc_selectedProvider";

export function ProviderSelectionProvider({ children }: { children: ReactNode }) {
  const [selectedProvider, setSelectedProviderState] = useState<ProviderTypeId | null>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored && PROVIDER_TYPES.find(p => p.id === stored)) {
        return stored as ProviderTypeId;
      }
      return null;
    } catch {
      return null;
    }
  });
  
  const [showAllContent, setShowAllContent] = useState(false);

  useEffect(() => {
    try {
      if (selectedProvider) {
        localStorage.setItem(STORAGE_KEY, selectedProvider);
      } else {
        localStorage.removeItem(STORAGE_KEY);
      }
    } catch (error) {
      console.error("Error saving provider selection:", error);
    }
  }, [selectedProvider]);

  const setSelectedProvider = (id: ProviderTypeId | null) => {
    setSelectedProviderState(id);
    setShowAllContent(false); // Reset show all when selection changes
  };

  const clearSelection = () => {
    setSelectedProviderState(null);
    setShowAllContent(false);
  };

  const isProviderSelected = (id: string): boolean => {
    if (!selectedProvider) return true; // No filter = all visible
    if (showAllContent) return true; // Show all override
    return selectedProvider === id;
  };

  const getProviderInfo = (id: ProviderTypeId): ProviderTypeOption | undefined => {
    return PROVIDER_TYPES.find(p => p.id === id);
  };

  return (
    <ProviderSelectionContext.Provider
      value={{
        selectedProvider,
        setSelectedProvider,
        clearSelection,
        showAllContent,
        setShowAllContent,
        isProviderSelected,
        getProviderInfo,
      }}
    >
      {children}
    </ProviderSelectionContext.Provider>
  );
}

export function useProviderSelection() {
  const context = useContext(ProviderSelectionContext);
  if (context === undefined) {
    throw new Error("useProviderSelection must be used within a ProviderSelectionProvider");
  }
  return context;
}
