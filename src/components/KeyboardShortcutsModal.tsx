import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Keyboard } from "lucide-react";

const shortcuts = [
  { keys: ["⌘", "K"], description: "Open this shortcuts panel" },
  { keys: ["G", "H"], description: "Go to Home / Dashboard" },
  { keys: ["G", "T"], description: "Go to Training Matrix" },
  { keys: ["G", "C"], description: "Go to Calendar" },
  { keys: ["G", "D"], description: "Go to Documents" },
  { keys: ["G", "L"], description: "Go to Logs" },
  { keys: ["G", "A"], description: "Go to Analytics" },
  { keys: ["G", "P"], description: "Go to Profile" },
  { keys: ["?"], description: "Show keyboard shortcuts" },
];

const navMap: Record<string, string> = {
  h: "/",
  t: "/training-matrix",
  c: "/calendar",
  d: "/documents",
  l: "/logs",
  a: "/analytics",
  p: "/profile",
};

export function KeyboardShortcutsModal() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const [gPressed, setGPressed] = useState(false);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      // Don't trigger if user is typing in input/textarea
      const target = e.target as HTMLElement;
      if (
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable
      ) {
        return;
      }

      // Cmd+K or Ctrl+K
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setOpen((prev) => !prev);
        return;
      }

      // ? key
      if (e.key === "?" && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        setOpen(true);
        return;
      }

      // G + letter navigation
      if (e.key.toLowerCase() === "g" && !e.metaKey && !e.ctrlKey) {
        setGPressed(true);
        setTimeout(() => setGPressed(false), 1000);
        return;
      }

      if (gPressed) {
        const destination = navMap[e.key.toLowerCase()];
        if (destination) {
          e.preventDefault();
          navigate(destination);
          setGPressed(false);
        }
      }
    },
    [gPressed, navigate]
  );

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Keyboard className="h-5 w-5 text-primary" />
            Keyboard Shortcuts
          </DialogTitle>
          <DialogDescription>Navigate quickly with these shortcuts</DialogDescription>
        </DialogHeader>
        <div className="space-y-1">
          {shortcuts.map((s, i) => (
            <div
              key={i}
              className="flex items-center justify-between py-2 px-1 rounded hover:bg-muted/50"
            >
              <span className="text-sm text-foreground">{s.description}</span>
              <div className="flex gap-1">
                {s.keys.map((k) => (
                  <kbd
                    key={k}
                    className="px-2 py-0.5 text-xs font-mono bg-muted border border-border rounded shadow-sm"
                  >
                    {k}
                  </kbd>
                ))}
              </div>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
