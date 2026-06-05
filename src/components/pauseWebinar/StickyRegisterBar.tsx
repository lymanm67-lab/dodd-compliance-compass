import { useEffect, useState } from "react";
import { Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { WEBINAR_SERIES } from "@/config/pauseWebinar";

export function StickyRegisterBar() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 600);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!show) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-teal-500/30 bg-slate-950/95 backdrop-blur supports-[backdrop-filter]:bg-slate-950/80 px-4 py-3 shadow-[0_-8px_24px_-12px_rgba(0,0,0,0.6)]">
      <div className="max-w-6xl mx-auto flex items-center justify-between gap-3">
        <div className="hidden sm:block text-sm text-slate-200">
          <span className="font-bold text-teal-300">{WEBINAR_SERIES.date}</span> · {WEBINAR_SERIES.time} · Free + 15-day FocusOS trial
        </div>
        <div className="sm:hidden text-xs text-slate-200 font-semibold">
          {WEBINAR_SERIES.date} · 11am EST
        </div>
        <Button asChild size="sm" className="bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold">
          <a href="#register"><Calendar className="h-4 w-4 mr-2" /> Register Free</a>
        </Button>
      </div>
    </div>
  );
}
