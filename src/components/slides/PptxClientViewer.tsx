import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, Loader2, Download, AlertCircle, PanelLeft, PanelLeftClose } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import JSZip from "jszip";

interface PptxClientViewerProps {
  fileUrl: string;
  title: string;
}

/**
 * Hybrid PPTX viewer:
 * - Uses Google Docs viewer for full visual slide rendering
 * - Parses the PPTX to get slide count
 * - Provides our own Previous/Next buttons that reload the viewer per page
 */
export function PptxClientViewer({ fileUrl, title }: PptxClientViewerProps) {
  const [totalSlides, setTotalSlides] = useState(0);
  const [currentSlide, setCurrentSlide] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [iframeKey, setIframeKey] = useState(0);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Parse PPTX just to get slide count
  useEffect(() => {
    let cancelled = false;

    async function getSlideCount() {
      setIsLoading(true);
      setError(null);

      try {
        const response = await fetch(fileUrl);
        if (!response.ok) throw new Error("Failed to download file");

        const arrayBuffer = await response.arrayBuffer();
        const zip = await JSZip.loadAsync(arrayBuffer);

        let count = 0;
        zip.forEach((path) => {
          if (/^ppt\/slides\/slide\d+\.xml$/.test(path)) count++;
        });

        if (count === 0) throw new Error("No slides found in this file");

        if (!cancelled) {
          setTotalSlides(count);
          setCurrentSlide(1);
          setIsLoading(false);
        }
      } catch (err: any) {
        if (!cancelled) {
          console.error("PPTX parse error:", err);
          setError(err.message || "Failed to parse file");
          setIsLoading(false);
        }
      }
    }

    getSlideCount();
    return () => { cancelled = true; };
  }, [fileUrl]);

  const goNext = useCallback(() => {
    if (currentSlide < totalSlides) {
      setCurrentSlide((p) => p + 1);
      setIframeKey((k) => k + 1);
    }
  }, [currentSlide, totalSlides]);

  const goPrev = useCallback(() => {
    if (currentSlide > 1) {
      setCurrentSlide((p) => p - 1);
      setIframeKey((k) => k + 1);
    }
  }, [currentSlide]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight" || e.key === " ") { e.preventDefault(); goNext(); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); goPrev(); }
  };

  const goToSlide = useCallback((num: number) => {
    if (num >= 1 && num <= totalSlides) {
      setCurrentSlide(num);
      setIframeKey((k) => k + 1);
    }
  }, [totalSlides]);

  // Google Docs viewer URL with page parameter
  const viewerUrl = `https://docs.google.com/gview?url=${encodeURIComponent(fileUrl)}&embedded=true&page=${currentSlide}`;

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 h-full min-h-[300px]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        <p className="text-sm text-muted-foreground">Loading presentation...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 h-full min-h-[300px] p-6 text-center">
        <AlertCircle className="h-10 w-10 text-destructive" />
        <div>
          <p className="font-medium mb-1">Could not load this file</p>
          <p className="text-sm text-muted-foreground">{error}</p>
        </div>
        <Button onClick={() => window.open(fileUrl, "_blank")} className="gap-2">
          <Download className="h-4 w-4" />
          Download Instead
        </Button>
      </div>
    );
  }


  return (
    <div
      className="flex flex-col h-full w-full focus:outline-none"
      tabIndex={0}
      onKeyDown={handleKeyDown}
    >
      <div className="flex-1 min-h-0 flex overflow-hidden">
        {/* Slide sidebar */}
        {sidebarOpen && totalSlides > 0 && (
          <div className="w-44 border-r bg-muted/30 flex flex-col shrink-0">
            <div className="px-3 py-2 border-b flex items-center justify-between">
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Pages</span>
              <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => setSidebarOpen(false)}>
                <PanelLeftClose className="h-3.5 w-3.5" />
              </Button>
            </div>
            <ScrollArea className="flex-1">
              <div className="p-2 space-y-1">
                {Array.from({ length: totalSlides }, (_, i) => i + 1).map((num) => (
                  <button
                    key={num}
                    onClick={() => goToSlide(num)}
                    className={cn(
                      "w-full text-left px-3 py-2 rounded-md text-sm transition-colors",
                      currentSlide === num
                        ? "bg-primary text-primary-foreground font-medium"
                        : "hover:bg-muted text-foreground"
                    )}
                  >
                    Slide {num}
                  </button>
                ))}
              </div>
            </ScrollArea>
          </div>
        )}

        {/* Google Docs rendered slide */}
        <div className="flex-1 min-h-0 overflow-hidden bg-white relative">
          {!sidebarOpen && totalSlides > 0 && (
            <Button
              variant="ghost"
              size="icon"
              className="absolute top-2 left-2 z-10 h-7 w-7 bg-background/80 backdrop-blur-sm shadow-sm"
              onClick={() => setSidebarOpen(true)}
            >
              <PanelLeft className="h-4 w-4" />
            </Button>
          )}
          <iframe
            key={iframeKey}
            src={viewerUrl}
            className="w-full h-full border-0"
            title={`${title} - Slide ${currentSlide}`}
            allowFullScreen
          />
        </div>
      </div>

      {/* Navigation bar */}
      <div className="flex items-center justify-between px-4 py-3 border-t bg-background/90 backdrop-blur-sm">
        <Button
          variant="default"
          size="default"
          onClick={goPrev}
          disabled={currentSlide <= 1}
          className="gap-2 min-w-[120px]"
        >
          <ChevronLeft className="h-5 w-5" />
          Previous
        </Button>

        <span className="text-sm font-semibold text-foreground">
          Slide {currentSlide} of {totalSlides}
        </span>

        <Button
          variant="default"
          size="default"
          onClick={goNext}
          disabled={currentSlide >= totalSlides}
          className="gap-2 min-w-[120px]"
        >
          Next
          <ChevronRight className="h-5 w-5" />
        </Button>
      </div>
    </div>
  );
}
