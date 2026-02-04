/**
 * Mobile-Safe Style Patterns
 * 
 * Use these utility classes to prevent overflow issues on mobile devices.
 * Import and spread these patterns into your component classNames.
 */

// Container patterns - prevent flex children from overflowing
export const mobileContainer = {
  flexRow: "flex items-center gap-2 min-w-0",
  flexWrap: "flex flex-wrap items-center gap-2",
  flexCol: "flex flex-col min-w-0",
};

// Text patterns - prevent text overflow
export const mobileText = {
  truncate: "truncate min-w-0",
  lineClamp1: "line-clamp-1 min-w-0",
  lineClamp2: "line-clamp-2 min-w-0",
  // Responsive title: text-xl sm:text-2xl md:text-3xl
  titleResponsive: "text-xl sm:text-2xl md:text-3xl font-bold",
  // Responsive subtitle: text-sm sm:text-base
  subtitleResponsive: "text-sm sm:text-base",
  // Small text: text-xs sm:text-sm
  smallResponsive: "text-xs sm:text-sm",
  // Tiny text for badges: text-[10px] sm:text-xs
  tinyResponsive: "text-[10px] sm:text-xs",
};

// Icon patterns - prevent icon shrinking
export const mobileIcon = {
  small: "w-4 h-4 flex-shrink-0",
  medium: "w-5 h-5 sm:w-6 sm:h-6 flex-shrink-0",
  large: "w-6 h-6 sm:w-8 sm:h-8 flex-shrink-0",
  header: "h-6 w-6 sm:h-8 sm:w-8 flex-shrink-0",
};

// Badge patterns
export const mobileBadge = {
  base: "text-[10px] sm:text-xs flex-shrink-0 whitespace-nowrap",
  withIcon: "text-[10px] sm:text-xs flex-shrink-0 whitespace-nowrap gap-1",
};

// Card patterns
export const mobileCard = {
  padding: "p-3 sm:p-4 md:p-6",
  header: "p-3 sm:p-4 md:p-6 pb-2 sm:pb-3",
  content: "p-3 sm:p-4 md:p-6 pt-0",
};

// Header patterns for page headers
export const mobileHeader = {
  container: "text-center sm:text-left",
  titleRow: "flex flex-col sm:flex-row items-center justify-center sm:justify-start gap-2",
  title: "text-xl sm:text-2xl md:text-3xl font-bold",
  description: "text-xs sm:text-sm text-muted-foreground",
};

// Tab patterns - prevent tab overflow on mobile
export const mobileTabs = {
  /** TabsList: flex-wrap on mobile, inline-flex on desktop */
  list: "h-auto flex flex-wrap sm:inline-flex sm:flex-nowrap w-full sm:w-auto gap-1 p-1",
  /** TabsTrigger: responsive sizing with smaller text on mobile */
  trigger: "flex-1 sm:flex-none text-xs sm:text-sm px-2 sm:px-3",
  /** For scrollable tabs instead of wrapping */
  listScrollable: "flex overflow-x-auto scrollbar-hide w-full sm:w-auto gap-1 p-1",
};

/**
 * Utility function to combine class names safely
 */
export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(" ");
}
