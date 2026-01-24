/**
 * Mobile-friendly PDF export utility
 * Uses blob URLs instead of empty window.open to work on iOS Safari
 */

export interface PrintOptions {
  title?: string;
  onError?: (error: string) => void;
}

/**
 * Opens printable HTML content in a mobile-friendly way
 * Works on iOS Safari, Android, and desktop browsers
 */
export function openPrintableContent(htmlContent: string, options: PrintOptions = {}): void {
  const { title = "Document", onError } = options;
  
  // Check if we're on iOS or Safari
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
  const isSafari = /^((?!chrome|android).)*safari/i.test(navigator.userAgent);
  const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
  
  // For mobile browsers or Safari, always use blob URL approach for reliability
  if (isIOS || isSafari || isMobile) {
    openWithBlobUrl(htmlContent, title, onError);
    return;
  }
  
  // For desktop browsers: Try traditional approach first
  try {
    const printWindow = window.open("", "_blank", "width=800,height=600");
    
    if (!printWindow) {
      // Popup blocked, fallback to blob approach
      console.log("Popup blocked, using blob URL approach");
      openWithBlobUrl(htmlContent, title, onError);
      return;
    }
    
    printWindow.document.write(htmlContent);
    printWindow.document.close();
    
    // Wait for content to load then focus and print
    const triggerPrint = () => {
      try {
        printWindow.focus();
        printWindow.print();
      } catch (e) {
        console.error("Print focus error:", e);
      }
    };
    
    // Use multiple strategies to ensure print triggers
    if (printWindow.document.readyState === "complete") {
      setTimeout(triggerPrint, 300);
    } else {
      printWindow.onload = () => setTimeout(triggerPrint, 300);
    }
    
    // Fallback if onload never fires
    setTimeout(triggerPrint, 1500);
    
  } catch (error) {
    console.error("Traditional print approach failed:", error);
    openWithBlobUrl(htmlContent, title, onError);
  }
}

/**
 * Opens content using a blob URL - works on all browsers including iOS Safari
 */
function openWithBlobUrl(htmlContent: string, title: string, onError?: (error: string) => void): void {
  try {
    // Create a blob with the HTML content
    const blob = new Blob([htmlContent], { type: "text/html;charset=utf-8" });
    const blobUrl = URL.createObjectURL(blob);
    
    // Open the blob URL
    const printWindow = window.open(blobUrl, "_blank");
    
    if (!printWindow) {
      // Try alternative approach: create a hidden iframe
      openWithIframe(htmlContent, title, onError);
      URL.revokeObjectURL(blobUrl);
      return;
    }
    
    // Clean up blob URL after a delay
    printWindow.onload = () => {
      setTimeout(() => {
        printWindow.print();
        // Revoke after print dialog closes
        printWindow.onafterprint = () => {
          URL.revokeObjectURL(blobUrl);
        };
      }, 500);
    };
    
    // Fallback cleanup if onload doesn't fire
    setTimeout(() => {
      URL.revokeObjectURL(blobUrl);
    }, 60000);
    
  } catch (error) {
    console.error("Blob URL approach failed:", error);
    openWithIframe(htmlContent, title, onError);
  }
}

/**
 * Last resort: Open content in an iframe and print from there
 */
function openWithIframe(htmlContent: string, title: string, onError?: (error: string) => void): void {
  try {
    // Create a hidden iframe
    const iframe = document.createElement("iframe");
    iframe.style.position = "fixed";
    iframe.style.right = "0";
    iframe.style.bottom = "0";
    iframe.style.width = "0";
    iframe.style.height = "0";
    iframe.style.border = "none";
    iframe.setAttribute("title", title);
    
    document.body.appendChild(iframe);
    
    const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document;
    
    if (!iframeDoc) {
      throw new Error("Could not access iframe document");
    }
    
    iframeDoc.open();
    iframeDoc.write(htmlContent);
    iframeDoc.close();
    
    // Wait for content to render
    setTimeout(() => {
      if (iframe.contentWindow) {
        iframe.contentWindow.print();
      }
      
      // Remove iframe after print
      setTimeout(() => {
        document.body.removeChild(iframe);
      }, 1000);
    }, 500);
    
  } catch (error) {
    console.error("Iframe approach failed:", error);
    if (onError) {
      onError("Unable to generate printable document. Please try on a desktop browser or allow popups.");
    }
  }
}

/**
 * Download HTML content as a file (alternative when print doesn't work)
 */
export function downloadHtmlFile(htmlContent: string, filename: string): void {
  const blob = new Blob([htmlContent], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.style.display = "none";
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  
  URL.revokeObjectURL(url);
}
