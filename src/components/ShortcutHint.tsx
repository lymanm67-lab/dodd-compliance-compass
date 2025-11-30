import { useLocalStorage } from "@/hooks/useLocalStorage";
import { cn } from "@/lib/utils";

interface ShortcutHintProps {
  shortcut: string;
  className?: string;
  position?: "top-right" | "bottom-right" | "top-left" | "bottom-left";
}

interface ShortcutSettings {
  enabled: boolean;
  showHints: boolean;
}

const DEFAULT_SETTINGS: ShortcutSettings = {
  enabled: true,
  showHints: true,
};

export function ShortcutHint({ shortcut, className, position = "top-right" }: ShortcutHintProps) {
  const [settings] = useLocalStorage<ShortcutSettings>("demo-keyboard-settings", DEFAULT_SETTINGS);

  if (!settings.enabled || !settings.showHints) return null;

  const positionClasses = {
    "top-right": "top-1 right-1",
    "bottom-right": "bottom-1 right-1",
    "top-left": "top-1 left-1",
    "bottom-left": "bottom-1 left-1",
  };

  return (
    <div
      className={cn(
        "absolute z-10 flex items-center gap-0.5 pointer-events-none",
        positionClasses[position],
        className
      )}
    >
      <kbd className="px-1.5 py-0.5 text-[10px] font-mono bg-background/90 border border-border/50 rounded shadow-sm text-muted-foreground">
        Alt
      </kbd>
      <span className="text-[10px] text-muted-foreground">+</span>
      <kbd className="px-1.5 py-0.5 text-[10px] font-mono bg-background/90 border border-border/50 rounded shadow-sm text-muted-foreground">
        {shortcut}
      </kbd>
    </div>
  );
}

export function useShowShortcutHints() {
  const [settings] = useLocalStorage<ShortcutSettings>("demo-keyboard-settings", DEFAULT_SETTINGS);
  return settings.enabled && settings.showHints;
}
