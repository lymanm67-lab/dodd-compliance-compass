import { loadFont } from "@remotion/google-fonts/SpaceGrotesk";
const { fontFamily: spaceGrotesk } = loadFont("normal", { weights: ["700"], subsets: ["latin"] });

import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
const { fontFamily: inter } = loadInter("normal", { weights: ["400", "600"], subsets: ["latin"] });

export const FONTS = { display: spaceGrotesk, body: inter };

export const COLORS = {
  bg: "#0f172a",
  bgLight: "#1e293b",
  emerald: "#10b981",
  amber: "#f59e0b",
  rose: "#f43f5e",
  white: "#f8fafc",
  muted: "#94a3b8",
  purple: "#8b5cf6",
};
