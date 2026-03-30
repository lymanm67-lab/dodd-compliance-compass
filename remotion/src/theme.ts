import { loadFont } from "@remotion/google-fonts/Outfit";
const { fontFamily: outfit } = loadFont("normal", { weights: ["700", "800"], subsets: ["latin"] });

import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
const { fontFamily: inter } = loadInter("normal", { weights: ["400", "500", "600"], subsets: ["latin"] });

export const FONTS = { display: outfit, body: inter };

export const COLORS = {
  bg: "#0a0e1a",
  bgCard: "#141a2e",
  primary: "#3b82f6",       // FocusOS blue
  primaryGlow: "#60a5fa",
  accent: "#10b981",        // Success green
  amber: "#f59e0b",         // Warning/attention
  rose: "#f43f5e",          // Alert
  purple: "#8b5cf6",        // AI/premium
  cyan: "#06b6d4",          // Info
  white: "#f8fafc",
  muted: "#94a3b8",
  gold: "#fbbf24",
};
