import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { X, Maximize2, Minimize2, Download, ExternalLink, Loader2 } from "lucide-react";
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
  const viewerType = getViewerType(slide.file_name);

  // Microsoft Office Online viewer for PPTX - renders all slides with built-in navigation
  const officeViewerUrl = `https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(slide.publicUrl)}`;

  return (
    <Card
      className={cn(
        "overflow-hidden border-primary/30 transition-all",
        isExpanded
          ? "fixed inset-4 z-50 flex flex-col"
          : "relative"
      )}
    >
      {/* Backdrop when expanded */}
      {isExpanded && (
        <div
          className="fixed inset-0 bg-background/80 backdrop-blur-sm z-[-1]"
          onClick={() => setIsExpanded(false)}
        />
      )}

      {/* Toolbar */}
      <div className="flex items-center justify-between px-4 py-2 bg-muted/50 border-b">
        <p className="text-sm font-medium truncate">
          {slide.title || slide.file_name}
        </p>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            title="Download"
            onClick={() => window.open(slide.publicUrl, "_blank")}
          >
            <Download className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            title="Open in New Tab"
            onClick={() => window.open(slide.publicUrl, "_blank")}
          >
            <ExternalLink className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            title={isExpanded ? "Minimize" : "Expand"}
            onClick={() => setIsExpanded(!isExpanded)}
          >
            {isExpanded ? (
              <Minimize2 className="h-3.5 w-3.5" />
            ) : (
              <Maximize2 className="h-3.5 w-3.5" />
            )}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            title="Close"
            onClick={onClose}
          >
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

        {viewerType === "pptx" && (
          <iframe
            src={officeViewerUrl}
            className="w-full h-full border-0"
            title={slide.title || slide.file_name}
            onLoad={() => setIsLoading(false)}
            allowFullScreen
          />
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
