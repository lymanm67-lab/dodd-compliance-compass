import { useState, useRef } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Download,
  FileText,
  FileSpreadsheet,
  Upload,
  Video,
  Monitor,
  Users,
  
  Info,
  Loader2,
  Trash2,
  ImagePlus,
} from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { toast } from "sonner";
import { SALES_DECK_SLIDES, type SalesDeckSlide } from "./SalesDeckSlides";
import { openPrintableContent } from "@/lib/pdfExportUtils";
import pptxgen from "pptxgenjs";
import { useCustomSlides } from "@/hooks/useCustomSlides";
import { ScrollArea } from "@/components/ui/scroll-area";

const APP_URL = "https://dodd-compliance-compass.lovable.app";

interface SalesDeckExportMenuProps {
  className?: string;
}

export function SalesDeckExportMenu({ className }: SalesDeckExportMenuProps) {
  const [isExporting, setIsExporting] = useState(false);
  const [showUploadDialog, setShowUploadDialog] = useState(false);
  const [showIntegrationDialog, setShowIntegrationDialog] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { customSlides, isUploading, uploadSlides, deleteSlide } = useCustomSlides();

  const exportToPowerPoint = async () => {
    setIsExporting(true);
    try {
      const pptx = new pptxgen();
      
      // Set presentation properties
      pptx.author = "FocusOS™";
      pptx.title = "Surviving the DODD Review — Without Costly Citations or Burnout";
      pptx.subject = "Sales Presentation";
      pptx.company = "FocusOS™";
      
      // Define theme colors
      const themeColors = {
        primary: "1E3A5F",
        secondary: "2D5A87",
        accent: "D4AF37",
        text: "FFFFFF",
      };

      for (const slide of SALES_DECK_SLIDES) {
        const pptSlide = pptx.addSlide();
        
        // Parse gradient to get base color
        const gradientMatch = slide.bgGradient.match(/#([0-9A-Fa-f]{6})/);
        const bgColor = gradientMatch ? gradientMatch[1] : themeColors.primary;
        
        // Set background color
        pptSlide.background = { color: bgColor };
        
        // Add logo
        pptSlide.addText("FDC Compass", {
          x: 0.3,
          y: 0.2,
          w: 2,
          h: 0.4,
          fontSize: 14,
          bold: true,
          color: "FFFFFF",
          transparency: 20,
        });
        
        // Add section badge
        if (slide.section) {
          pptSlide.addText(`${slide.section} (${slide.sectionTime})`, {
            x: 7.5,
            y: 0.2,
            w: 2.2,
            h: 0.35,
            fontSize: 10,
            color: "FFFFFF",
            fill: { color: "FFFFFF", transparency: 85 },
            align: "center",
            valign: "middle",
          });
        }
        
        // Calculate content positioning based on image position
        const hasLeftImage = slide.imagePosition === 'left';
        const hasRightImage = slide.imagePosition === 'right';
        const contentX = hasLeftImage ? 4.5 : 0.5;
        const contentWidth = hasLeftImage || hasRightImage ? 5 : 9;
        
        // Add title
        if (!slide.hideTitle) {
          pptSlide.addText(slide.title, {
            x: contentX,
            y: 1.2,
            w: contentWidth,
            h: 1,
            fontSize: 36,
            bold: true,
            color: "FFFFFF",
            shadow: { type: "outer", blur: 3, offset: 2, angle: 45, color: "000000", opacity: 0.3 },
          });
        }
        
        // Add subtitle
        if (slide.subtitle) {
          pptSlide.addText(slide.subtitle, {
            x: contentX,
            y: slide.hideTitle ? 1.2 : 2.1,
            w: contentWidth,
            h: 0.6,
            fontSize: 22,
            color: "FFFFFF",
            transparency: 10,
          });
        }
        
        // Add bullet points
        if (slide.bulletPoints && slide.bulletPoints.length > 0) {
          const bulletText = slide.bulletPoints.map(point => ({
            text: `✓ ${point}`,
            options: { bullet: false, paraSpaceBefore: 8, paraSpaceAfter: 4 }
          }));
          
          pptSlide.addText(bulletText, {
            x: contentX,
            y: 2.8,
            w: contentWidth,
            h: 2.5,
            fontSize: 16,
            color: "FFFFFF",
            valign: "top",
          });
        }
        
        // Add key stats
        if (slide.keyStats && slide.keyStats.length > 0) {
          let statsX = contentX;
          slide.keyStats.forEach((stat, index) => {
            pptSlide.addText(stat.value, {
              x: statsX + (index * 1.8),
              y: 4.3,
              w: 1.5,
              h: 0.7,
              fontSize: 36,
              bold: true,
              color: "FFFFFF",
              align: "center",
            });
            pptSlide.addText(stat.label, {
              x: statsX + (index * 1.8),
              y: 4.9,
              w: 1.5,
              h: 0.4,
              fontSize: 12,
              color: "FFFFFF",
              transparency: 20,
              align: "center",
            });
          });
        }
        
        // Add CTA text
        if (slide.ctaText) {
          pptSlide.addText(slide.ctaText, {
            x: contentX,
            y: 4.8,
            w: contentWidth,
            h: 0.5,
            fontSize: 16,
            color: "FFFFFF",
            fill: { color: "FFFFFF", transparency: 85 },
            align: "center",
            valign: "middle",
          });
        }
        
        // Add presenter notes
        if (slide.presenterNotes && slide.presenterNotes.length > 0) {
          pptSlide.addNotes(slide.presenterNotes.join("\n\n"));
        }
        
        // Add slide number
        pptSlide.addText(`${SALES_DECK_SLIDES.indexOf(slide) + 1} / ${SALES_DECK_SLIDES.length}`, {
          x: 8.5,
          y: 5.2,
          w: 1,
          h: 0.3,
          fontSize: 10,
          color: "FFFFFF",
          transparency: 40,
          align: "right",
        });
      }

      // Save the presentation
      await pptx.writeFile({ fileName: "FDC_Compliance_Compass_Sales_Deck.pptx" });
      toast.success("PowerPoint presentation downloaded successfully!");
    } catch (error) {
      console.error("Error generating PowerPoint:", error);
      toast.error("Failed to generate PowerPoint. Please try again.");
    } finally {
      setIsExporting(false);
    }
  };

  const exportToPDF = () => {
    const htmlContent = generateSlideshowHTML();
    openPrintableContent(htmlContent, { title: "FDC Compass Sales Deck" });
    toast.success("Sales deck opened for printing/saving as PDF");
  };

  const generateSlideshowHTML = (): string => {
    const slidesHTML = SALES_DECK_SLIDES.map((slide, index) => 
      generateSlideHTML(slide, index + 1)
    ).join("");
    
    return `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>FocusOS™ - Sales Deck</title>
        <style>
          @page { size: landscape; margin: 0; }
          * { box-sizing: border-box; margin: 0; padding: 0; }
          body { font-family: system-ui, -apple-system, sans-serif; }
          .slide {
            width: 100vw;
            height: 100vh;
            padding: 60px 80px;
            display: flex;
            flex-direction: column;
            justify-content: center;
            page-break-after: always;
            position: relative;
            overflow: hidden;
          }
          .slide:last-child { page-break-after: avoid; }
          .slide-number {
            position: absolute;
            bottom: 20px;
            right: 30px;
            font-size: 14px;
            color: rgba(255,255,255,0.6);
          }
          .section-badge {
            position: absolute;
            top: 20px;
            right: 30px;
            font-size: 12px;
            padding: 4px 12px;
            background: rgba(255,255,255,0.15);
            border-radius: 20px;
            color: rgba(255,255,255,0.9);
          }
          .logo {
            position: absolute;
            top: 20px;
            left: 30px;
            font-size: 16px;
            font-weight: 700;
            color: rgba(255,255,255,0.8);
          }
          h1 {
            font-size: 48px;
            font-weight: 800;
            color: white;
            margin-bottom: 16px;
            text-shadow: 0 2px 4px rgba(0,0,0,0.2);
            line-height: 1.1;
          }
          h2 {
            font-size: 26px;
            font-weight: 500;
            color: rgba(255,255,255,0.9);
            margin-bottom: 36px;
          }
          .bullet-list {
            list-style: none;
            padding: 0;
          }
          .bullet-list li {
            font-size: 22px;
            color: white;
            margin-bottom: 14px;
            padding-left: 32px;
            position: relative;
          }
          .bullet-list li::before {
            content: "✓";
            position: absolute;
            left: 0;
            color: rgba(255,255,255,0.8);
          }
          .stats-row {
            display: flex;
            gap: 48px;
            margin-top: 36px;
          }
          .stat {
            text-align: center;
          }
          .stat-value {
            font-size: 52px;
            font-weight: 800;
            color: white;
          }
          .stat-label {
            font-size: 16px;
            color: rgba(255,255,255,0.8);
            margin-top: 6px;
          }
          .cta {
            margin-top: 36px;
            padding: 18px 36px;
            background: rgba(255,255,255,0.15);
            border-radius: 12px;
            font-size: 20px;
            color: white;
            display: inline-block;
          }
          @media print {
            .slide { height: 100vh !important; }
          }
        </style>
      </head>
      <body>
        ${slidesHTML}
      </body>
      </html>
    `;
  };

  const generateSlideHTML = (slide: SalesDeckSlide, slideNumber: number): string => {
    const qrCodeHTML = slide.showQRCode ? `
      <div style="display: flex; flex-direction: column; align-items: center; margin-top: 24px;">
        <div style="background: white; padding: 16px; border-radius: 12px; box-shadow: 0 4px 20px rgba(0,0,0,0.3);">
          <img src="https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(APP_URL)}" alt="QR Code" style="width: 150px; height: 150px;" />
        </div>
        <div style="margin-top: 12px; font-size: 14px; color: rgba(255,255,255,0.9);">dodd-compliance-compass.lovable.app</div>
      </div>
    ` : "";

    const contentMargin = slide.imagePosition === 'left' 
      ? 'margin-left: 360px;' 
      : slide.imagePosition === 'right' 
        ? 'margin-right: 360px;' 
        : '';

    return `
      <div class="slide" style="background: ${slide.bgGradient};">
        <div class="logo">FDC Compass</div>
        <div class="section-badge">${slide.section} (${slide.sectionTime})</div>
        <div class="slide-number">${slideNumber} / ${SALES_DECK_SLIDES.length}</div>
        <div style="${contentMargin}">
        <h1>${slide.title}</h1>
        ${slide.subtitle ? `<h2>${slide.subtitle}</h2>` : ""}
        ${slide.bulletPoints ? `
          <ul class="bullet-list">
            ${slide.bulletPoints.map(point => `<li>${point}</li>`).join("")}
          </ul>
        ` : ""}
        ${slide.keyStats ? `
          <div class="stats-row">
            ${slide.keyStats.map(stat => `
              <div class="stat">
                <div class="stat-value">${stat.value}</div>
                <div class="stat-label">${stat.label}</div>
              </div>
            `).join("")}
          </div>
        ` : ""}
        ${slide.ctaText ? `<div class="cta">${slide.ctaText}</div>` : ""}
        ${qrCodeHTML}
        </div>
      </div>
    `;
  };

  const handleIntegrationClick = (platform: string) => {
    setShowIntegrationDialog(platform);
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className={cn("h-8 w-8", className)} disabled={isExporting} title="Export">
            {isExporting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Download className="h-4 w-4" />
            )}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56 bg-popover border shadow-lg z-50">
          <DropdownMenuLabel>Download Options</DropdownMenuLabel>
          <DropdownMenuItem onClick={exportToPowerPoint} disabled={isExporting}>
            <FileSpreadsheet className="h-4 w-4 mr-2 text-orange-500" />
            PowerPoint (.pptx)
          </DropdownMenuItem>
          <DropdownMenuItem onClick={exportToPDF}>
            <FileText className="h-4 w-4 mr-2 text-red-500" />
            PDF Document
          </DropdownMenuItem>
          
          <DropdownMenuSeparator />
          <DropdownMenuLabel>Custom Deck</DropdownMenuLabel>
          <DropdownMenuItem onClick={() => setShowUploadDialog(true)}>
            <Upload className="h-4 w-4 mr-2 text-blue-500" />
            Upload Custom Deck
          </DropdownMenuItem>
          
          <DropdownMenuSeparator />
          <DropdownMenuLabel>Platform Integrations</DropdownMenuLabel>
          <DropdownMenuItem onClick={() => handleIntegrationClick("WebinarJam")}>
            <Video className="h-4 w-4 mr-2 text-purple-500" />
            WebinarJam
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => handleIntegrationClick("Zoom")}>
            <Monitor className="h-4 w-4 mr-2 text-blue-500" />
            Zoom Webinar
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => handleIntegrationClick("MS Teams")}>
            <Users className="h-4 w-4 mr-2 text-indigo-500" />
            Microsoft Teams
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Upload Custom Deck Dialog */}
      <Dialog open={showUploadDialog} onOpenChange={setShowUploadDialog}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Upload className="h-5 w-5 text-primary" />
              Upload Custom Slides
            </DialogTitle>
            <DialogDescription>
              Upload slide images (PNG, JPG, WebP), PDF documents, or PowerPoint files (.pptx) to add to your deck. Max 10MB per file.
            </DialogDescription>
          </DialogHeader>

          {/* Upload area */}
          <div
            className="border-2 border-dashed border-muted-foreground/30 rounded-lg p-6 text-center cursor-pointer hover:border-primary/50 transition-colors"
            onClick={() => fileInputRef.current?.click()}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,.pptx,.pdf,application/vnd.openxmlformats-officedocument.presentationml.presentation,application/pdf"
              multiple
              className="hidden"
              onChange={(e) => {
                if (e.target.files && e.target.files.length > 0) {
                  uploadSlides(e.target.files);
                  e.target.value = "";
                }
              }}
            />
            {isUploading ? (
              <div className="flex flex-col items-center gap-2">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <p className="text-sm text-muted-foreground">Uploading...</p>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2">
                <ImagePlus className="h-8 w-8 text-muted-foreground" />
                <p className="text-sm font-medium">Click to select slides, PDF, or PowerPoint file</p>
                <p className="text-xs text-muted-foreground">PNG, JPG, WebP, PDF, or PPTX • Multiple files supported</p>
              </div>
            )}
          </div>

          {/* Existing custom slides */}
          {customSlides.length > 0 && (
            <div className="space-y-2">
              <p className="text-sm font-medium">{customSlides.length} custom slide{customSlides.length !== 1 ? "s" : ""}</p>
              <ScrollArea className="max-h-48">
                <div className="grid grid-cols-3 gap-2">
                  {customSlides.map((slide) => (
                    <div key={slide.id} className="relative group rounded-md overflow-hidden border">
                      <img
                        src={slide.publicUrl}
                        alt={slide.title || slide.file_name}
                        className="w-full aspect-video object-cover"
                      />
                      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <Button
                          variant="destructive"
                          size="icon"
                          className="h-7 w-7"
                          onClick={() => deleteSlide(slide)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                      <p className="absolute bottom-0 left-0 right-0 bg-black/60 text-white text-[10px] px-1 py-0.5 truncate">
                        {slide.title || slide.file_name}
                      </p>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </div>
          )}

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setShowUploadDialog(false)}>
              Done
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Platform Integration Dialog */}
      <Dialog open={!!showIntegrationDialog} onOpenChange={() => setShowIntegrationDialog(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {showIntegrationDialog === "WebinarJam" && <Video className="h-5 w-5 text-purple-500" />}
              {showIntegrationDialog === "Zoom" && <Monitor className="h-5 w-5 text-blue-500" />}
              {showIntegrationDialog === "MS Teams" && <Users className="h-5 w-5 text-indigo-500" />}
              {showIntegrationDialog} Integration
            </DialogTitle>
            <DialogDescription>
              Connect your {showIntegrationDialog} account to present directly.
            </DialogDescription>
          </DialogHeader>
          <Alert>
            <Info className="h-4 w-4" />
            <AlertTitle>Integration Coming Soon</AlertTitle>
            <AlertDescription>
              Direct integration with {showIntegrationDialog} is currently in development. 
              This will enable you to:
              <ul className="list-disc list-inside mt-2 space-y-1 text-sm">
                <li>Present slides directly within {showIntegrationDialog}</li>
                <li>Sync presenter notes and timing</li>
                <li>Track attendee engagement in real-time</li>
                <li>Automatically record and share presentations</li>
              </ul>
              <p className="mt-3 text-muted-foreground">
                In the meantime, download the PowerPoint file and share your screen.
              </p>
            </AlertDescription>
          </Alert>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setShowIntegrationDialog(null)}>
              Close
            </Button>
            <Button onClick={() => {
              exportToPowerPoint();
              setShowIntegrationDialog(null);
            }}>
              Download PPTX Instead
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
