import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Keyboard, Info } from "lucide-react";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { useDemo } from "@/contexts/DemoContext";

interface DemoKeyboardShortcutsProps {
  className?: string;
}

interface ShortcutSettings {
  enabled: boolean;
  showHints: boolean;
}

const DEFAULT_SETTINGS: ShortcutSettings = {
  enabled: true,
  showHints: true,
};

const SHORTCUTS = [
  { keys: ["D"], description: "Toggle demo mode", action: "toggle-demo" },
  { keys: ["1"], description: "Go to Command Center", action: "nav-dashboard" },
  { keys: ["2"], description: "Go to Compliance Calendar", action: "nav-calendar" },
  { keys: ["3"], description: "Go to Site Prep", action: "nav-siteprep" },
  { keys: ["4"], description: "Go to Certifications", action: "nav-certs" },
  { keys: ["5"], description: "Go to Training", action: "nav-training" },
  { keys: ["6"], description: "Go to Documents", action: "nav-docs" },
  { keys: ["?"], description: "Show keyboard shortcuts", action: "show-shortcuts" },
  { keys: ["Esc"], description: "Close dialogs", action: "close" },
];

export function useDemoKeyboardShortcuts() {
  const [settings] = useLocalStorage<ShortcutSettings>("demo-keyboard-settings", DEFAULT_SETTINGS);
  const navigate = useNavigate();
  const { isDemoMode, toggleDemoMode } = useDemo();
  const [shortcutsDialogOpen, setShortcutsDialogOpen] = useState(false);

  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (!settings.enabled) return;

      // Don't trigger shortcuts when typing in inputs
      const target = event.target as HTMLElement;
      if (
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable
      ) {
        return;
      }

      // Only trigger with Alt key for navigation to avoid conflicts
      const key = event.key.toLowerCase();

      if (event.altKey) {
        switch (key) {
          case "d":
            event.preventDefault();
            toggleDemoMode();
            toast.success(isDemoMode ? "Demo mode disabled" : "Demo mode enabled");
            break;
          case "1":
            event.preventDefault();
            navigate("/command-center");
            break;
          case "2":
            event.preventDefault();
            navigate("/compliance-calendar");
            break;
          case "3":
            event.preventDefault();
            navigate("/site-prep");
            break;
          case "4":
            event.preventDefault();
            navigate("/certifications");
            break;
          case "5":
            event.preventDefault();
            navigate("/training");
            break;
          case "6":
            event.preventDefault();
            navigate("/documents");
            break;
        }
      }

      // Question mark without modifiers
      if (key === "?" && !event.ctrlKey && !event.altKey && !event.metaKey) {
        event.preventDefault();
        setShortcutsDialogOpen(true);
      }
    },
    [settings.enabled, isDemoMode, toggleDemoMode, navigate]
  );

  useEffect(() => {
    if (settings.enabled) {
      window.addEventListener("keydown", handleKeyDown);
      return () => window.removeEventListener("keydown", handleKeyDown);
    }
  }, [settings.enabled, handleKeyDown]);

  return { shortcutsDialogOpen, setShortcutsDialogOpen };
}

export function DemoKeyboardShortcuts({ className }: DemoKeyboardShortcutsProps) {
  const [open, setOpen] = useState(false);
  const [settings, setSettings] = useLocalStorage<ShortcutSettings>(
    "demo-keyboard-settings",
    DEFAULT_SETTINGS
  );

  const updateSetting = (key: keyof ShortcutSettings, value: boolean) => {
    setSettings({ ...settings, [key]: value });
    toast.success(`Keyboard shortcuts ${key === "enabled" ? (value ? "enabled" : "disabled") : "updated"}`);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className={className}>
          <Keyboard className="h-4 w-4 mr-2" />
          Keyboard Shortcuts
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Keyboard className="h-5 w-5" />
            Demo Keyboard Shortcuts
          </DialogTitle>
          <DialogDescription>
            Navigate the demo faster with keyboard shortcuts
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Settings */}
          <div className="space-y-4 pb-4 border-b">
            <div className="flex items-center justify-between">
              <div>
                <Label className="text-sm font-medium">Enable Shortcuts</Label>
                <p className="text-xs text-muted-foreground">
                  Use keyboard to navigate demo
                </p>
              </div>
              <Switch
                checked={settings.enabled}
                onCheckedChange={(checked) => updateSetting("enabled", checked)}
              />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <Label className="text-sm font-medium">Show Hints</Label>
                <p className="text-xs text-muted-foreground">
                  Display shortcut hints in UI
                </p>
              </div>
              <Switch
                checked={settings.showHints}
                onCheckedChange={(checked) => updateSetting("showHints", checked)}
              />
            </div>
          </div>

          {/* Shortcut List */}
          <div>
            <h4 className="text-sm font-medium mb-3">Available Shortcuts</h4>
            <div className="space-y-2">
              {SHORTCUTS.map((shortcut) => (
                <div
                  key={shortcut.action}
                  className="flex items-center justify-between py-2 px-3 rounded-lg bg-muted/50"
                >
                  <span className="text-sm">{shortcut.description}</span>
                  <div className="flex gap-1">
                    {shortcut.keys.map((key, idx) => (
                      <span key={idx}>
                        {idx > 0 && <span className="text-muted-foreground mx-1">+</span>}
                        {key !== "?" && key !== "Esc" && (
                          <kbd className="px-2 py-1 text-xs font-mono bg-background border rounded">
                            Alt
                          </kbd>
                        )}
                        {key !== "?" && key !== "Esc" && (
                          <span className="text-muted-foreground mx-1">+</span>
                        )}
                        <kbd className="px-2 py-1 text-xs font-mono bg-background border rounded">
                          {key}
                        </kbd>
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Info */}
          <div className="flex items-start gap-2 p-3 rounded-lg bg-blue-50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-300">
            <Info className="h-4 w-4 mt-0.5 shrink-0" />
            <p className="text-xs">
              Press <kbd className="px-1 py-0.5 text-xs bg-background border rounded mx-1">?</kbd> 
              anytime to view this shortcuts dialog.
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function KeyboardShortcutsDialog() {
  const { shortcutsDialogOpen, setShortcutsDialogOpen } = useDemoKeyboardShortcuts();

  return (
    <Dialog open={shortcutsDialogOpen} onOpenChange={setShortcutsDialogOpen}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Keyboard className="h-5 w-5" />
            Keyboard Shortcuts
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-2 py-4">
          {SHORTCUTS.map((shortcut) => (
            <div
              key={shortcut.action}
              className="flex items-center justify-between py-2 px-3 rounded-lg bg-muted/50"
            >
              <span className="text-sm">{shortcut.description}</span>
              <div className="flex gap-1">
                {shortcut.keys.map((key, idx) => (
                  <span key={idx}>
                    {key !== "?" && key !== "Esc" && (
                      <>
                        <kbd className="px-2 py-1 text-xs font-mono bg-background border rounded">
                          Alt
                        </kbd>
                        <span className="text-muted-foreground mx-1">+</span>
                      </>
                    )}
                    <kbd className="px-2 py-1 text-xs font-mono bg-background border rounded">
                      {key}
                    </kbd>
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
