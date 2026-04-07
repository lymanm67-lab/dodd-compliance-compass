// Shared color map for themed card components across the platform
export interface ColorTokens {
  border: string;
  bg: string;
  hover: string;
  iconBg: string;
  iconText: string;
  title: string;
  titleHover: string;
}

export const colorMap: Record<string, ColorTokens> = {
  green:   { border: "border-green-500/20", bg: "bg-green-500/5", hover: "hover:bg-green-500/10", iconBg: "bg-green-500/20", iconText: "text-green-400", title: "text-green-300", titleHover: "group-hover:text-green-200" },
  emerald: { border: "border-emerald-500/20", bg: "bg-emerald-500/5", hover: "hover:bg-emerald-500/10", iconBg: "bg-emerald-500/20", iconText: "text-emerald-400", title: "text-emerald-300", titleHover: "group-hover:text-emerald-200" },
  amber:   { border: "border-amber-500/20", bg: "bg-amber-500/5", hover: "hover:bg-amber-500/10", iconBg: "bg-amber-500/20", iconText: "text-amber-400", title: "text-amber-300", titleHover: "group-hover:text-amber-200" },
  cyan:    { border: "border-cyan-500/20", bg: "bg-cyan-500/5", hover: "hover:bg-cyan-500/10", iconBg: "bg-cyan-500/20", iconText: "text-cyan-400", title: "text-cyan-300", titleHover: "group-hover:text-cyan-200" },
  rose:    { border: "border-rose-500/20", bg: "bg-rose-500/5", hover: "hover:bg-rose-500/10", iconBg: "bg-rose-500/20", iconText: "text-rose-400", title: "text-rose-300", titleHover: "group-hover:text-rose-200" },
  blue:    { border: "border-blue-500/20", bg: "bg-blue-500/5", hover: "hover:bg-blue-500/10", iconBg: "bg-blue-500/20", iconText: "text-blue-400", title: "text-blue-300", titleHover: "group-hover:text-blue-200" },
  purple:  { border: "border-purple-500/20", bg: "bg-purple-500/5", hover: "hover:bg-purple-500/10", iconBg: "bg-purple-500/20", iconText: "text-purple-400", title: "text-purple-300", titleHover: "group-hover:text-purple-200" },
  indigo:  { border: "border-indigo-500/20", bg: "bg-indigo-500/5", hover: "hover:bg-indigo-500/10", iconBg: "bg-indigo-500/20", iconText: "text-indigo-400", title: "text-indigo-300", titleHover: "group-hover:text-indigo-200" },
  orange:  { border: "border-orange-500/20", bg: "bg-orange-500/5", hover: "hover:bg-orange-500/10", iconBg: "bg-orange-500/20", iconText: "text-orange-400", title: "text-orange-300", titleHover: "group-hover:text-orange-200" },
  red:     { border: "border-red-500/20", bg: "bg-red-500/5", hover: "hover:bg-red-500/10", iconBg: "bg-red-500/20", iconText: "text-red-400", title: "text-red-300", titleHover: "group-hover:text-red-200" },
};
