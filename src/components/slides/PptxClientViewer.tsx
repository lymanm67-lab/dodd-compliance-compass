import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, Loader2, Download, AlertCircle } from "lucide-react";
import JSZip from "jszip";

interface PptxClientViewerProps {
  fileUrl: string;
  title: string;
}

interface SlideData {
  index: number;
  texts: string[];
  imageDataUrl: string | null;
}

/**
 * Client-side PPTX viewer that extracts slide content from PPTX files
 * and renders them with prev/next navigation.
 *
 * PPTX files are ZIP archives containing XML slide data and embedded media.
 * We extract text content and any embedded images to render each slide.
 */
export function PptxClientViewer({ fileUrl, title }: PptxClientViewerProps) {
  const [slides, setSlides] = useState<SlideData[]>([]);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const parseSlideXml = useCallback((xmlString: string) => {
    const parser = new DOMParser();
    const doc = parser.parseFromString(xmlString, "application/xml");
    const texts: string[] = [];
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

  const parseSlideRels = useCallback((xmlString: string) => {
    const parser = new DOMParser();
    const doc = parser.parseFromString(xmlString, "application/xml");
    const imageRefs: string[] = [];
    const rels = doc.getElementsByTagName("Relationship");
    for (let i = 0; i < rels.length; i++) {
      const type = rels[i].getAttribute("Type") || "";
      const target = rels[i].getAttribute("Target") || "";
      if (type.includes("/image") && target) {
        // Resolve relative path: ../media/image1.png -> ppt/media/image1.png
        const resolved = target.startsWith("../")
          ? "ppt/" + target.slice(3)
          : target.startsWith("/")
            ? target.slice(1)
            : "ppt/slides/" + target;
        imageRefs.push(resolved);
      }
    }
    return imageRefs;
  }, []);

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
          if (/^ppt\/slides\/slide\d+\.xml$/.test(path)) slideFiles.push(path);
        });

        slideFiles.sort((a, b) => {
          const numA = parseInt(a.match(/slide(\d+)/)?.[1] || "0");
          const numB = parseInt(b.match(/slide(\d+)/)?.[1] || "0");
          return numA - numB;
        });

        if (slideFiles.length === 0) throw new Error("No slides found in this file");

        const total = slideFiles.length;
        const renderedSlides: SlideData[] = [];

        for (let i = 0; i < slideFiles.length; i++) {
          if (cancelled) return;
          const slidePath = slideFiles[i];
          const file = zip.file(slidePath);
          if (!file) continue;

          const xmlContent = await file.async("text");
          const texts = parseSlideXml(xmlContent);

          // Try to get first embedded image from slide relationships
          let imageDataUrl: string | null = null;
          const slideNum = slidePath.match(/slide(\d+)/)?.[1];
          const relsPath = `ppt/slides/_rels/slide${slideNum}.xml.rels`;
          const relsFile = zip.file(relsPath);

          if (relsFile) {
            const relsXml = await relsFile.async("text");
            const imageRefs = parseSlideRels(relsXml);
            // Use the first image found as a slide background/preview
            for (const imgPath of imageRefs) {
              const imgFile = zip.file(imgPath);
              if (imgFile) {
                const imgData = await imgFile.async("base64");
                const ext = imgPath.split(".").pop()?.toLowerCase() || "png";
                const mime =
                  ext === "jpg" || ext === "jpeg"
                    ? "image/jpeg"
                    : ext === "png"
                      ? "image/png"
                      : ext === "gif"
                        ? "image/gif"
                        : ext === "svg"
                          ? "image/svg+xml"
                          : "image/png";
                imageDataUrl = `data:${mime};base64,${imgData}`;
                break; // use first image
              }
            }
          }

          renderedSlides.push({ index: i, texts, imageDataUrl });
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
    return () => { cancelled = true; };
  }, [fileUrl, parseSlideXml, parseSlideRels]);

  const goNext = () => {
    if (currentSlide < slides.length - 1) setCurrentSlide((p) => p + 1);
  };
  const goPrev = () => {
    if (currentSlide > 0) setCurrentSlide((p) => p - 1);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight" || e.key === " ") { e.preventDefault(); goNext(); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); goPrev(); }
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
      className="flex flex-col h-full w-full focus:outline-none"
      tabIndex={0}
      onKeyDown={handleKeyDown}
    >
      {/* Slide display */}
      <div className="flex-1 flex items-center justify-center min-h-0 overflow-hidden relative bg-[#1a1a2e]">
        {current && current.imageDataUrl ? (
          <img
            src={current.imageDataUrl}
            alt={`Slide ${currentSlide + 1}`}
            className="max-w-full max-h-full object-contain"
          />
        ) : current ? (
          <SlideTextRenderer
            texts={current.texts}
            slideNumber={currentSlide + 1}
            total={slides.length}
          />
        ) : null}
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
          {currentSlide + 1} / {slides.length}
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

/** Renders slide text content when no image is available */
function SlideTextRenderer({
  texts,
  slideNumber,
  total,
}: {
  texts: string[];
  slideNumber: number;
  total: number;
}) {
  if (texts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center text-center p-8">
        <p className="text-muted-foreground text-sm">(No text content on this slide)</p>
        <p className="text-muted-foreground/50 text-xs mt-1">Slide {slideNumber} of {total}</p>
      </div>
    );
  }

  const titleText = texts[0];
  const bodyTexts = texts.slice(1);

  return (
    <div className="w-full max-w-3xl mx-auto p-8 sm:p-12 text-left">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl sm:text-2xl font-bold text-white/90 leading-tight">
          {titleText}
        </h2>
        <span className="text-xs text-white/30 ml-4 flex-shrink-0">
          {slideNumber}/{total}
        </span>
      </div>

      {bodyTexts.length > 0 && (
        <>
          <div className="w-full h-px bg-white/10 mb-5" />
          <ul className="space-y-2">
            {bodyTexts.map((text, i) => (
              <li key={i} className="text-sm sm:text-base text-white/70 flex items-start gap-2">
                <span className="text-white/40 mt-0.5">•</span>
                <span>{text}</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
