import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ExternalLink, Eye, Maximize2, Download } from "lucide-react";

interface IframeLinkViewerProps {
  url: string;
  title: string;
  description?: string;
  children?: React.ReactNode;
  showDownload?: boolean;
  buttonVariant?: "default" | "outline" | "ghost" | "link" | "secondary" | "destructive";
  buttonSize?: "default" | "sm" | "lg" | "icon";
  buttonClassName?: string;
  triggerLabel?: string;
  showExternalLink?: boolean;
}

export function IframeLinkViewer({
  url,
  title,
  description,
  children,
  showDownload = false,
  buttonVariant = "ghost",
  buttonSize = "sm",
  buttonClassName = "",
  triggerLabel = "View",
  showExternalLink = true,
}: IframeLinkViewerProps) {
  const [isOpen, setIsOpen] = useState(false);

  const handleDownload = () => {
    // Create a download link
    const link = document.createElement("a");
    link.href = url;
    link.download = title.replace(/[^a-zA-Z0-9]/g, "_") + ".pdf";
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <>
      {children ? (
        <div onClick={() => setIsOpen(true)} className="cursor-pointer">
          {children}
        </div>
      ) : (
        <div className="flex items-center gap-2">
          <Button
            variant={buttonVariant}
            size={buttonSize}
            onClick={() => setIsOpen(true)}
            className={`gap-1.5 ${buttonClassName}`}
          >
            <Eye className="w-4 h-4" />
            {triggerLabel}
          </Button>
          {showExternalLink && (
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-muted-foreground hover:text-primary transition-colors"
              title="Open in new tab"
            >
              <ExternalLink className="w-4 h-4" />
            </a>
          )}
        </div>
      )}

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-6xl w-[95vw] h-[90vh] p-0 gap-0">
          <DialogHeader className="p-4 pb-2 border-b">
            <div className="flex items-center justify-between">
              <div className="flex-1 min-w-0">
                <DialogTitle className="text-lg font-semibold truncate">
                  {title}
                </DialogTitle>
                {description && (
                  <DialogDescription className="text-sm text-muted-foreground mt-1">
                    {description}
                  </DialogDescription>
                )}
              </div>
              <div className="flex items-center gap-2 ml-4">
                {showDownload && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleDownload}
                    className="gap-1.5"
                  >
                    <Download className="w-4 h-4" />
                    Download
                  </Button>
                )}
                <Button
                  variant="outline"
                  size="sm"
                  asChild
                  className="gap-1.5"
                >
                  <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Maximize2 className="w-4 h-4" />
                    Open Full Page
                  </a>
                </Button>
              </div>
            </div>
          </DialogHeader>
          <div className="flex-1 overflow-hidden bg-muted/30">
            <iframe
              src={url}
              className="w-full h-full border-0"
              title={title}
              sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-downloads"
            />
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
