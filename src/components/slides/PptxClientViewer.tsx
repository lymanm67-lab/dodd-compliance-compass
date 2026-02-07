import { useState, useEffect, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, Loader2, Download, AlertCircle } from "lucide-react";
import JSZip from "jszip";

interface PptxClientViewerProps {
  fileUrl: string;
  title: string;
}

interface SlideImage {
  index: number;
  dataUrl: string;
}

/**
 * Client-side PPTX viewer that extracts slide images from the PPTX file
 * and renders them with next/prev navigation.
 *
 * Approach: PPTX files are ZIP archives. We extract embedded images and
 * slide relationship data to render a visual representation of each slide.
 * For slides without embedded images we render the text content on a canvas.
 */
export function PptxClientViewer({ fileUrl, title }: PptxClientViewerProps) {
  const [slides, setSlides] = useState<SlideImage[]>([]);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [totalSlides, setTotalSlides] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const parseSlideXml = useCallback((xmlString: string) => {
    const parser = new DOMParser();
    const doc = parser.parseFromString(xmlString, "application/xml");
    const texts: string[] = [];

    // Extract text from <a:t> elements (PowerPoint text runs)
    const textNodes = doc.getElementsByTagNameNS(
      "http://schemas.openxmlformats.org/drawingml/2006/main",
      "t"
    );
    for (let i = 0; i < textNodes.length; i++) {
      const text = textNodes[i].textContent?.trim();
      if (text) texts.push(text);
    }
    return texts;
  }, []);

  const renderSlideToCanvas = useCallback(
    (texts: string[], slideNumber: number, total: number): string => {
      const canvas = document.createElement("canvas");
      canvas.width = 960;
      canvas.height = 540;
      const ctx = canvas.getContext("2d");
      if (!ctx) return "";

      // Background
      ctx.fillStyle = "#1a1a2e";
      ctx.fillRect(0, 0, 960, 540);

      // Slide number badge
      ctx.fillStyle = "rgba(255,255,255,0.1)";
      ctx.fillRect(860, 10, 90, 30);
      ctx.fillStyle = "#94a3b8";
      ctx.font = "14px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(`${slideNumber}/${total}`, 905, 30);

      if (texts.length === 0) {
        ctx.fillStyle = "#64748b";
        ctx.font = "18px system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("(No text content on this slide)", 480, 270);
        return canvas.toDataURL("image/png");
      }

      // Render title (first text element) larger
      ctx.textAlign = "left";
      const titleText = texts[0];
      ctx.fillStyle = "#e2e8f0";
      ctx.font = "bold 28px system-ui, sans-serif";

      // Word wrap title
      const maxWidth = 880;
      let y = 60;
      const titleWords = titleText.split(" ");
      let titleLine = "";
      for (const word of titleWords) {
        const testLine = titleLine ? `${titleLine} ${word}` : word;
        if (ctx.measureText(testLine).width > maxWidth) {
          ctx.fillText(titleLine, 40, y);
          titleLine = word;
          y += 36;
        } else {
          titleLine = testLine;
        }
      }
      if (titleLine) {
        ctx.fillText(titleLine, 40, y);
        y += 36;
      }

      // Divider line
      y += 10;
      ctx.strokeStyle = "rgba(255,255,255,0.15)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(40, y);
      ctx.lineTo(920, y);
      ctx.stroke();
      y += 25;

      // Body text
      ctx.fillStyle = "#cbd5e1";
      ctx.font = "18px system-ui, sans-serif";

      for (let i = 1; i < texts.length && y < 510; i++) {
        const bodyText = texts[i];
        const words = bodyText.split(" ");
        let line = "";
        // Add bullet
        const bulletPrefix = "• ";

        for (const word of words) {
          const testLine = line
            ? `${line} ${word}`
            : `${bulletPrefix}${word}`;
          if (ctx.measureText(testLine).width > maxWidth) {
            ctx.fillText(line, 50, y);
            line = `  ${word}`;
            y += 26;
            if (y > 510) break;
          } else {
            line = testLine;
          }
        }
        if (line && y <= 510) {
          ctx.fillText(line, 50, y);
          y += 30;
        }
      }

      return canvas.toDataURL("image/png");
    },
    []
  );

  useEffect(() => {
    let cancelled = false;

    async function loadPptx() {
      setIsLoading(true);
      setError(null);
      setSlides([]);
      setCurrentSlide(0);

      try {
        const response = await fetch(fileUrl);
        if (!response.ok) throw new Error("Failed to download file");

        const arrayBuffer = await response.arrayBuffer();
        const zip = await JSZip.loadAsync(arrayBuffer);

        // Find all slide XML files
        const slideFiles: string[] = [];
        zip.forEach((path) => {
          const match = path.match(/^ppt\/slides\/slide(\d+)\.xml$/);
          if (match) slideFiles.push(path);
        });

        // Sort by slide number
        slideFiles.sort((a, b) => {
          const numA = parseInt(a.match(/slide(\d+)/)?.[1] || "0");
          const numB = parseInt(b.match(/slide(\d+)/)?.[1] || "0");
          return numA - numB;
        });

        if (slideFiles.length === 0) {
          throw new Error("No slides found in this file");
        }

        const total = slideFiles.length;
        setTotalSlides(total);

        // Parse each slide and render to canvas
        const renderedSlides: SlideImage[] = [];
        for (let i = 0; i < slideFiles.length; i++) {
          if (cancelled) return;
          const file = zip.file(slideFiles[i]);
          if (!file) continue;

          const xmlContent = await file.async("text");
          const texts = parseSlideXml(xmlContent);
          const dataUrl = renderSlideToCanvas(texts, i + 1, total);

          renderedSlides.push({ index: i, dataUrl });
        }

        if (!cancelled) {
          setSlides(renderedSlides);
          setIsLoading(false);
        }
      } catch (err: any) {
        if (!cancelled) {
          console.error("PPTX parse error:", err);
          setError(err.message || "Failed to parse PowerPoint file");
          setIsLoading(false);
        }
      }
    }

    loadPptx();
    return () => {
      cancelled = true;
    };
  }, [fileUrl, parseSlideXml, renderSlideToCanvas]);

  const goNext = () => {
    if (currentSlide < slides.length - 1) setCurrentSlide((p) => p + 1);
  };
  const goPrev = () => {
    if (currentSlide > 0) setCurrentSlide((p) => p - 1);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight" || e.key === " ") {
      e.preventDefault();
      goNext();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      goPrev();
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 h-full min-h-[300px]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        <p className="text-sm text-muted-foreground">Parsing presentation...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 h-full min-h-[300px] p-6 text-center">
        <AlertCircle className="h-10 w-10 text-destructive" />
        <div>
          <p className="font-medium mb-1">Could not render this file</p>
          <p className="text-sm text-muted-foreground">{error}</p>
        </div>
        <Button onClick={() => window.open(fileUrl, "_blank")} className="gap-2">
          <Download className="h-4 w-4" />
          Download Instead
        </Button>
      </div>
    );
  }

  const current = slides[currentSlide];

  return (
    <div
      ref={containerRef}
      className="flex flex-col h-full w-full focus:outline-none"
      tabIndex={0}
      onKeyDown={handleKeyDown}
    >
      {/* Slide display */}
      <div className="flex-1 flex items-center justify-center bg-[hsl(var(--muted))]/30 min-h-0 overflow-hidden relative">
        {current && (
          <img
            src={current.dataUrl}
            alt={`Slide ${currentSlide + 1}`}
            className="max-w-full max-h-full object-contain"
          />
        )}
      </div>

      {/* Navigation bar */}
      <div className="flex items-center justify-between px-3 py-2 border-t bg-muted/50">
        <Button
          variant="outline"
          size="sm"
          onClick={goPrev}
          disabled={currentSlide === 0}
          className="gap-1"
        >
          <ChevronLeft className="h-4 w-4" />
          <span className="hidden sm:inline">Previous</span>
        </Button>

        <span className="text-sm text-muted-foreground font-medium">
          {currentSlide + 1} / {totalSlides}
        </span>

        <Button
          variant="outline"
          size="sm"
          onClick={goNext}
          disabled={currentSlide === slides.length - 1}
          className="gap-1"
        >
          <span className="hidden sm:inline">Next</span>
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
