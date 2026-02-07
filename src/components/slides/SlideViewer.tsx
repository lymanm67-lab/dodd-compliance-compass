import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { X, Maximize2, Minimize2, Download, ExternalLink, Loader2, Presentation } from "lucide-react";
import { CustomSlide } from "@/hooks/useCustomSlides";
import { cn } from "@/lib/utils";

interface SlideViewerProps {
  slide: CustomSlide;
  onClose: () => void;
}

function getViewerType(fileName: string): "pptx" | "pdf" | "image" {
  const lower = fileName.toLowerCase();
  if (lower.endsWith(".pptx")) return "pptx";
  if (lower.endsWith(".pdf")) return "pdf";
  return "image";
}

export function SlideViewer({ slide, onClose }: SlideViewerProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [viewerFailed, setViewerFailed] = useState(false);
  const viewerType = getViewerType(slide.file_name);

  const googleViewerUrl = `https://docs.google.com/gview?url=${encodeURIComponent(slide.publicUrl)}&embedded=true`;

  // Timeout fallback for PPTX viewer
  useEffect(() => {
    if (viewerType !== "pptx") return;
    setViewerFailed(false);
    setIsLoading(true);
    const timeout = setTimeout(() => {
      setViewerFailed(true);
      setIsLoading(false);
    }, 12000);
    return () => clearTimeout(timeout);
  }, [slide.id, viewerType]);

  return (
    <Card
      className={cn(
        "overflow-hidden border-primary/30 transition-all",
        isExpanded ? "fixed inset-4 z-50 flex flex-col" : "relative"
      )}
    >
      {isExpanded && (
        <div
          className="fixed inset-0 bg-background/80 backdrop-blur-sm z-[-1]"
          onClick={() => setIsExpanded(false)}
        />
      )}

      {/* Toolbar */}
      <div className="flex items-center justify-between px-3 sm:px-4 py-2 bg-muted/50 border-b min-w-0">
        <p className="text-sm font-medium truncate min-w-0 mr-2">
          {slide.title || slide.file_name}
        </p>
        <div className="flex items-center gap-1 flex-shrink-0">
          <Button variant="ghost" size="icon" className="h-7 w-7" title="Download"
            onClick={() => window.open(slide.publicUrl, "_blank")}>
            <Download className="h-3.5 w-3.5" />
          </Button>
          <Button variant="ghost" size="icon" className="h-7 w-7" title="Open in New Tab"
            onClick={() => window.open(slide.publicUrl, "_blank")}>
            <ExternalLink className="h-3.5 w-3.5" />
          </Button>
          <Button variant="ghost" size="icon" className="h-7 w-7" title={isExpanded ? "Minimize" : "Expand"}
            onClick={() => setIsExpanded(!isExpanded)}>
            {isExpanded ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
          </Button>
          <Button variant="ghost" size="icon" className="h-7 w-7" title="Close" onClick={onClose}>
            <X className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      {/* Content */}
      <div
        className={cn(
          "relative bg-black/5 dark:bg-white/5 flex items-center justify-center",
          isExpanded ? "flex-1 min-h-0" : "h-[500px]"
        )}
      >
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center z-10">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        )}

        {viewerType === "pptx" && !viewerFailed && (
          <iframe
            src={googleViewerUrl}
            className="w-full h-full border-0"
            title={slide.title || slide.file_name}
            onLoad={() => { setIsLoading(false); setViewerFailed(false); }}
            allowFullScreen
          />
        )}

        {viewerType === "pptx" && viewerFailed && (
          <div className="flex flex-col items-center justify-center gap-4 p-8 text-center">
            <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center">
              <Presentation className="h-8 w-8 text-primary" />
            </div>
            <div>
              <h3 className="font-semibold text-lg mb-1">PowerPoint File</h3>
              <p className="text-sm text-muted-foreground max-w-sm">
                This file can't be previewed inline. Download it to view in PowerPoint or try the external viewer.
              </p>
            </div>
            <div className="flex gap-2">
              <Button onClick={() => window.open(slide.publicUrl, "_blank")} className="gap-2">
                <Download className="h-4 w-4" />
                Download
              </Button>
              <Button variant="outline" onClick={() => window.open(googleViewerUrl.replace("&embedded=true", ""), "_blank")} className="gap-2">
                <ExternalLink className="h-4 w-4" />
                Open in Google Viewer
              </Button>
            </div>
          </div>
        )}

        {viewerType === "pdf" && (
          <iframe
            src={slide.publicUrl}
            className="w-full h-full border-0"
            title={slide.title || slide.file_name}
            onLoad={() => setIsLoading(false)}
          />
        )}

        {viewerType === "image" && (
          <img
            src={slide.publicUrl}
            alt={slide.title || slide.file_name}
            className="max-w-full max-h-full object-contain"
            onLoad={() => setIsLoading(false)}
          />
        )}
      </div>
    </Card>
  );
}
