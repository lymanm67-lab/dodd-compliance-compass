import { createContext, useContext, useEffect, useState, ReactNode } from "react";

export type ColorTheme = 
  | "navy" 
  | "ocean" 
  | "forest" 
  | "slate" 
  | "plum" 
  | "ember" 
  | "midnight";

interface ColorThemeConfig {
  id: ColorTheme;
  name: string;
  description: string;
  preview: {
    background: string;
    primary: string;
    accent: string;
  };
}

export const COLOR_THEMES: ColorThemeConfig[] = [
  {
    id: "navy",
    name: "Navy Blue",
    description: "Deep navy with royal blue accents (Default)",
    preview: {
      background: "#0a1628",
      primary: "#3b82f6",
      accent: "#60a5fa",
    },
  },
  {
    id: "ocean",
    name: "Ocean Teal",
    description: "Cool ocean depths with teal highlights",
    preview: {
      background: "#0a1a1f",
      primary: "#14b8a6",
      accent: "#2dd4bf",
    },
  },
  {
    id: "forest",
    name: "Forest Green",
    description: "Deep forest with emerald accents",
    preview: {
      background: "#0a1810",
      primary: "#22c55e",
      accent: "#4ade80",
    },
  },
  {
    id: "slate",
    name: "Slate Gray",
    description: "Modern slate with cool gray tones",
    preview: {
      background: "#0f1419",
      primary: "#64748b",
      accent: "#94a3b8",
    },
  },
  {
    id: "plum",
    name: "Plum Purple",
    description: "Rich plum with violet accents",
    preview: {
      background: "#150a1a",
      primary: "#a855f7",
      accent: "#c084fc",
    },
  },
  {
    id: "ember",
    name: "Ember Orange",
    description: "Warm ember with amber highlights",
    preview: {
      background: "#1a0f0a",
      primary: "#f97316",
      accent: "#fb923c",
    },
  },
  {
    id: "midnight",
    name: "Midnight Black",
    description: "Pure midnight with subtle blue accents",
    preview: {
      background: "#050508",
      primary: "#6366f1",
      accent: "#818cf8",
    },
  },
];

interface ColorThemeContextType {
  colorTheme: ColorTheme;
  setColorTheme: (theme: ColorTheme) => void;
  themeConfig: ColorThemeConfig;
}

const ColorThemeContext = createContext<ColorThemeContextType | undefined>(undefined);

const STORAGE_KEY = "fdc_color_theme";

export function ColorThemeProvider({ children }: { children: ReactNode }) {
  const [colorTheme, setColorThemeState] = useState<ColorTheme>(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    return (stored as ColorTheme) || "navy";
  });

  const themeConfig = COLOR_THEMES.find(t => t.id === colorTheme) || COLOR_THEMES[0];

  useEffect(() => {
    const root = document.documentElement;
    
    // Remove all theme classes
    COLOR_THEMES.forEach(t => {
      root.classList.remove(`theme-${t.id}`);
    });
    
    // Add current theme class
    root.classList.add(`theme-${colorTheme}`);
    
    // Save to localStorage
    localStorage.setItem(STORAGE_KEY, colorTheme);
  }, [colorTheme]);

  const setColorTheme = (theme: ColorTheme) => {
    setColorThemeState(theme);
  };

  return (
    <ColorThemeContext.Provider value={{ colorTheme, setColorTheme, themeConfig }}>
      {children}
    </ColorThemeContext.Provider>
  );
}

export function useColorTheme() {
  const context = useContext(ColorThemeContext);
  if (context === undefined) {
    throw new Error("useColorTheme must be used within a ColorThemeProvider");
  }
  return context;
}
