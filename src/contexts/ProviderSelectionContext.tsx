import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { 
  Building2, 
  Home, 
  Users, 
  User, 
  Briefcase, 
  Heart, 
  School, 
  Wallet, 
  Car, 
  Sun,
  LucideIcon 
} from "lucide-react";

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
  icon: LucideIcon;
  ttsDescription: string;
}

export const PROVIDER_TYPES: ProviderTypeOption[] = [
  {
    id: "icf",
    label: "Intermediate Care Facility (ICF)",
    shortLabel: "ICF",
    color: "text-green-600",
    bgColor: "bg-green-100",
    borderColor: "border-green-500",
    icon: Building2,
    ttsDescription: "Intermediate Care Facilities, or ICFs, provide 24-hour residential care for individuals with intellectual disabilities. These facilities require federal certification and state licensing, with strict staffing ratios and medical oversight requirements.",
  },
  {
    id: "group-home",
    label: "Group Home",
    shortLabel: "Group Home",
    color: "text-blue-600",
    bgColor: "bg-blue-100",
    borderColor: "border-blue-500",
    icon: Home,
    ttsDescription: "Group Homes provide residential services for up to 8 individuals in a home-like setting. They require DODD certification and focus on community integration, daily living skills, and person-centered supports.",
  },
  {
    id: "shared-living",
    label: "Shared Living",
    shortLabel: "Shared Living",
    color: "text-orange-600",
    bgColor: "bg-orange-100",
    borderColor: "border-orange-500",
    icon: Users,
    ttsDescription: "Shared Living, formerly called Adult Foster Care, involves individuals living with certified caregivers in their own homes. Caregivers receive a daily rate and provide supports as part of an extended family arrangement.",
  },
  {
    id: "independent",
    label: "Independent Provider",
    shortLabel: "Independent",
    color: "text-purple-600",
    bgColor: "bg-purple-100",
    borderColor: "border-purple-500",
    icon: User,
    ttsDescription: "Independent Providers deliver services directly to individuals without agency oversight. This model offers flexibility but requires self-management of billing, training, and compliance documentation.",
  },
  {
    id: "agency-nonmed",
    label: "Agency Provider (Non-Medical)",
    shortLabel: "Agency",
    color: "text-pink-600",
    bgColor: "bg-pink-100",
    borderColor: "border-pink-500",
    icon: Briefcase,
    ttsDescription: "Agency Providers employ staff to deliver non-medical services like homemaker personal care, supported employment, and community integration. This model requires employer responsibilities including payroll, benefits, and staff training.",
  },
  {
    id: "home-health",
    label: "Home Health & Home Care",
    shortLabel: "Home Health",
    color: "text-red-600",
    bgColor: "bg-red-100",
    borderColor: "border-red-500",
    icon: Heart,
    ttsDescription: "Home Health agencies provide skilled nursing and therapy services requiring Ohio Department of Health licensure. Home Care agencies focus on non-medical personal care services and may serve both DD and aging populations.",
  },
  {
    id: "youth-housing",
    label: "Youth Housing (QRTP)",
    shortLabel: "Youth Housing",
    color: "text-teal-600",
    bgColor: "bg-teal-100",
    borderColor: "border-teal-500",
    icon: School,
    ttsDescription: "Qualified Residential Treatment Programs, or QRTPs, serve youth in foster care who need intensive therapeutic support. These programs require trauma-informed care training, family integration services, and Joint Commission or CARF accreditation.",
  },
  {
    id: "money-manager",
    label: "Money Manager",
    shortLabel: "Money Manager",
    color: "text-amber-600",
    bgColor: "bg-amber-100",
    borderColor: "border-amber-500",
    icon: Wallet,
    ttsDescription: "Money Managers help individuals with disabilities manage their finances, including budgeting, bill paying, and protecting against financial exploitation. This service requires bonding, background checks, and specialized training in fiduciary responsibilities under Ohio Administrative Code 5123.",
  },
  {
    id: "medical-transport",
    label: "Medical Transportation (NEMT)",
    shortLabel: "NEMT",
    color: "text-slate-600",
    bgColor: "bg-slate-100",
    borderColor: "border-slate-500",
    icon: Car,
    ttsDescription: "Non-Emergency Medical Transportation, or NEMT, providers transport Medicaid members to appointments, day programs, and medical services. Requirements include vehicle inspections, driver background checks, appropriate insurance coverage, and contracts with Managed Care Organizations.",
  },
  {
    id: "adult-day",
    label: "Adult Day Services",
    shortLabel: "Adult Day",
    color: "text-yellow-600",
    bgColor: "bg-yellow-100",
    borderColor: "border-yellow-500",
    icon: Sun,
    ttsDescription: "Adult Day Services provide structured daytime programming including socialization, skill building, community integration, and therapeutic activities. Programs must meet DODD certification requirements including staffing ratios, activity documentation, and health and safety standards under Ohio Administrative Code 5123-2-14.",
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
