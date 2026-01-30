import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ExternalLink, Eye, Maximize2, Download, AlertTriangle, Globe } from "lucide-react";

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
  const [iframeError, setIframeError] = useState(false);
  const [iframeLoading, setIframeLoading] = useState(true);

  // Reset state when dialog opens
  useEffect(() => {
    if (isOpen) {
      setIframeError(false);
      setIframeLoading(true);
      
      // Set a timeout to detect if iframe loaded - most blocked iframes won't trigger onError
      const timeout = setTimeout(() => {
        setIframeLoading(false);
      }, 3000);
      
      return () => clearTimeout(timeout);
    }
  }, [isOpen]);

  const handleDownload = () => {
    const link = document.createElement("a");
    link.href = url;
    link.download = title.replace(/[^a-zA-Z0-9]/g, "_") + ".pdf";
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleIframeError = () => {
    setIframeError(true);
    setIframeLoading(false);
  };

  const handleIframeLoad = () => {
    setIframeLoading(false);
  };

  const openInNewTab = () => {
    window.open(url, "_blank", "noopener,noreferrer");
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
                  onClick={openInNewTab}
                  className="gap-1.5"
                >
                  <Maximize2 className="w-4 h-4" />
                  Open Full Page
                </Button>
              </div>
            </div>
          </DialogHeader>
          <div className="flex-1 overflow-hidden bg-muted/30 relative">
            {/* Loading state */}
            {iframeLoading && !iframeError && (
              <div className="absolute inset-0 flex items-center justify-center bg-background/80 z-10">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-3"></div>
                  <p className="text-sm text-muted-foreground">Loading resource...</p>
                </div>
              </div>
            )}
            
            {/* Fallback message when iframe is blocked */}
            {iframeError ? (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center p-8 max-w-md">
                  <div className="w-16 h-16 rounded-full bg-amber-500/10 flex items-center justify-center mx-auto mb-4">
                    <AlertTriangle className="h-8 w-8 text-amber-500" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">Unable to display in-app</h3>
                  <p className="text-sm text-muted-foreground mb-6">
                    This website doesn't allow embedding. Click below to view it in a new tab.
                  </p>
                  <Button onClick={openInNewTab} className="gap-2">
                    <Globe className="h-4 w-4" />
                    Open in New Tab
                  </Button>
                </div>
              </div>
            ) : (
              <iframe
                src={url}
                className="w-full h-full border-0"
                title={title}
                sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-downloads"
                onError={handleIframeError}
                onLoad={handleIframeLoad}
              />
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
