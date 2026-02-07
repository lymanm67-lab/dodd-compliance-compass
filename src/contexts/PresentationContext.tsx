import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from "react";

// Pre-defined pages to show during presentations (curated demo flow)
export const PRESENTATION_PAGES = [
  "/command-center",        // Dashboard overview
  "/snapshot",              // Compliance Snapshot
  "/start-agency",          // Agency startup journey
  "/game-plan",             // Strategic planning
  "/evv",                   // EVV System demo
  "/billing",               // Billing demo
  "/hr-hub",                // HR features
  "/dsp-analytics",         // Analytics showcase
  "/achievements",          // Gamification
  "/live-polls",            // Live Polls (Present tools)
  "#presentation-mode",     // Presentation Mode toggle
  "#sales-deck",            // Slide Deck
  "/custom-slides",          // Slide Library
];

interface PresentationContextType {
  isPresentationMode: boolean;
  togglePresentationMode: () => void;
  enablePresentationMode: () => void;
  disablePresentationMode: () => void;
  maskSensitiveData: (text: string, type?: 'name' | 'email' | 'phone' | 'id') => string;
  getMaskedName: (originalName: string) => string;
  getMaskedEmail: (originalEmail: string) => string;
  isPageVisibleInPresentation: (path: string) => boolean;
  presentationPages: string[];
}

const PresentationContext = createContext<PresentationContextType | undefined>(undefined);

// Pool of fake names for consistent masking
const FAKE_FIRST_NAMES = [
  "Alex", "Jordan", "Taylor", "Morgan", "Casey", "Riley", "Quinn", "Avery",
  "Parker", "Charlie", "Sam", "Jamie", "Drew", "Cameron", "Bailey", "Skyler"
];

const FAKE_LAST_NAMES = [
  "Smith", "Johnson", "Williams", "Brown", "Jones", "Davis", "Miller", "Wilson",
  "Moore", "Taylor", "Anderson", "Thomas", "Jackson", "White", "Harris", "Martin"
];

// Create a deterministic but randomized mapping for consistency during session
const createNameMapping = (): Map<string, string> => new Map();
const createEmailMapping = (): Map<string, string> => new Map();

export function PresentationProvider({ children }: { children: ReactNode }) {
  const [isPresentationMode, setIsPresentationMode] = useState(() => {
    try {
      const stored = localStorage.getItem("presentation-mode");
      return stored === "true";
    } catch {
      return false;
    }
  });

  const [nameMapping] = useState(() => createNameMapping());
  const [emailMapping] = useState(() => createEmailMapping());
  const [nameIndex, setNameIndex] = useState(0);

  // Persist mode to localStorage
  useEffect(() => {
    localStorage.setItem("presentation-mode", String(isPresentationMode));
  }, [isPresentationMode]);

  const togglePresentationMode = useCallback(() => {
    setIsPresentationMode(prev => !prev);
  }, []);

  const enablePresentationMode = useCallback(() => {
    setIsPresentationMode(true);
  }, []);

  const disablePresentationMode = useCallback(() => {
    setIsPresentationMode(false);
    // Clear mappings on disable to reset for next session
    nameMapping.clear();
    emailMapping.clear();
    setNameIndex(0);
  }, [nameMapping, emailMapping]);

  // Get a consistent fake name for an original name
  const getMaskedName = useCallback((originalName: string): string => {
    if (!isPresentationMode || !originalName) return originalName;
    
    const normalizedName = originalName.trim().toLowerCase();
    
    if (nameMapping.has(normalizedName)) {
      return nameMapping.get(normalizedName)!;
    }

    // Generate a new fake name
    const firstIndex = nameIndex % FAKE_FIRST_NAMES.length;
    const lastIndex = Math.floor(nameIndex / FAKE_FIRST_NAMES.length) % FAKE_LAST_NAMES.length;
    const fakeName = `${FAKE_FIRST_NAMES[firstIndex]} ${FAKE_LAST_NAMES[lastIndex]}`;
    
    nameMapping.set(normalizedName, fakeName);
    setNameIndex(prev => prev + 1);
    
    return fakeName;
  }, [isPresentationMode, nameMapping, nameIndex]);

  // Get a consistent fake email for an original email
  const getMaskedEmail = useCallback((originalEmail: string): string => {
    if (!isPresentationMode || !originalEmail) return originalEmail;
    
    const normalizedEmail = originalEmail.trim().toLowerCase();
    
    if (emailMapping.has(normalizedEmail)) {
      return emailMapping.get(normalizedEmail)!;
    }

    // Extract domain pattern and create fake email
    const fakeName = getMaskedName(normalizedEmail.split('@')[0]);
    const fakeEmail = `${fakeName.toLowerCase().replace(' ', '.')}@example.com`;
    
    emailMapping.set(normalizedEmail, fakeEmail);
    
    return fakeEmail;
  }, [isPresentationMode, emailMapping, getMaskedName]);

  // Generic masking function
  const maskSensitiveData = useCallback((text: string, type?: 'name' | 'email' | 'phone' | 'id'): string => {
    if (!isPresentationMode || !text) return text;

    switch (type) {
      case 'name':
        return getMaskedName(text);
      case 'email':
        return getMaskedEmail(text);
      case 'phone':
        return '(555) 555-' + String(Math.floor(1000 + Math.random() * 9000));
      case 'id':
        return 'DEMO-' + text.slice(-4);
      default:
        return text;
    }
  }, [isPresentationMode, getMaskedName, getMaskedEmail]);

  // Check if a page should be visible in presentation mode
  const isPageVisibleInPresentation = useCallback((path: string): boolean => {
    if (!isPresentationMode) return true;
    // Check full path first (handles hash-only routes like #sales-deck)
    if (PRESENTATION_PAGES.includes(path)) return true;
    // Handle hash routes (e.g., /provider-types#home-health)
    const basePath = path.split('#')[0];
    return basePath ? PRESENTATION_PAGES.includes(basePath) : false;
  }, [isPresentationMode]);

  return (
    <PresentationContext.Provider
      value={{
        isPresentationMode,
        togglePresentationMode,
        enablePresentationMode,
        disablePresentationMode,
        maskSensitiveData,
        getMaskedName,
        getMaskedEmail,
        isPageVisibleInPresentation,
        presentationPages: PRESENTATION_PAGES,
      }}
    >
      {children}
    </PresentationContext.Provider>
  );
}

export function usePresentation() {
  const context = useContext(PresentationContext);
  if (context === undefined) {
    throw new Error("usePresentation must be used within a PresentationProvider");
  }
  return context;
}
