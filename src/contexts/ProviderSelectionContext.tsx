import { createContext, useContext, useState, useEffect, ReactNode } from "react";

export type ProviderTypeId = 
  | "icf" 
  | "group-home" 
  | "shared-living" 
  | "independent" 
  | "agency-nonmed"
  | "home-health"
  | "youth-housing"
  | "money-manager"
  | "medical-transport"
  | "adult-day";

export interface ProviderTypeOption {
  id: ProviderTypeId;
  label: string;
  shortLabel: string;
  color: string;
  bgColor: string;
  borderColor: string;
}

export const PROVIDER_TYPES: ProviderTypeOption[] = [
  {
    id: "icf",
    label: "Intermediate Care Facility (ICF)",
    shortLabel: "ICF",
    color: "text-green-600",
    bgColor: "bg-green-100",
    borderColor: "border-green-500",
  },
  {
    id: "group-home",
    label: "Group Home",
    shortLabel: "Group Home",
    color: "text-blue-600",
    bgColor: "bg-blue-100",
    borderColor: "border-blue-500",
  },
  {
    id: "shared-living",
    label: "Shared Living",
    shortLabel: "Shared Living",
    color: "text-orange-600",
    bgColor: "bg-orange-100",
    borderColor: "border-orange-500",
  },
  {
    id: "independent",
    label: "Independent Provider",
    shortLabel: "Independent",
    color: "text-purple-600",
    bgColor: "bg-purple-100",
    borderColor: "border-purple-500",
  },
  {
    id: "agency-nonmed",
    label: "Agency Provider (Non-Medical)",
    shortLabel: "Agency",
    color: "text-pink-600",
    bgColor: "bg-pink-100",
    borderColor: "border-pink-500",
  },
  {
    id: "home-health",
    label: "Home Health & Home Care",
    shortLabel: "Home Health",
    color: "text-red-600",
    bgColor: "bg-red-100",
    borderColor: "border-red-500",
  },
  {
    id: "youth-housing",
    label: "Youth Housing (QRTP)",
    shortLabel: "Youth Housing",
    color: "text-teal-600",
    bgColor: "bg-teal-100",
    borderColor: "border-teal-500",
  },
  {
    id: "money-manager",
    label: "Money Manager",
    shortLabel: "Money Manager",
    color: "text-amber-600",
    bgColor: "bg-amber-100",
    borderColor: "border-amber-500",
  },
  {
    id: "medical-transport",
    label: "Medical Transportation (NEMT)",
    shortLabel: "NEMT",
    color: "text-slate-600",
    bgColor: "bg-slate-100",
    borderColor: "border-slate-500",
  },
  {
    id: "adult-day",
    label: "Adult Day Services",
    shortLabel: "Adult Day",
    color: "text-yellow-600",
    bgColor: "bg-yellow-100",
    borderColor: "border-yellow-500",
  },
];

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
