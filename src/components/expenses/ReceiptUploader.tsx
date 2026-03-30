import { useState, useRef, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Camera, 
  Upload, 
  X, 
  Loader2, 
  CheckCircle2, 
  AlertTriangle,
  Receipt,
  Sparkles,
  Volume2,
  VolumeX,
  Image as ImageIcon,
  Video,
  VideoOff,
  Circle,
  Folder,
  Layers,
  Copy
} from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { speakText, stopSpeaking } from "@/lib/speechUtils";
import { useAuth } from "@/hooks/useAuth";
import { syncReceiptToBudget } from "@/lib/budgetSync";
import { CategoryManager } from "./CategoryManager";

interface ExtractedData {
  vendor_name: string;
  amount?: number;
  tax_amount?: number;
  total_amount: number;
  receipt_date?: string;
  payment_method?: string;
  category_suggestion?: string;
  line_items?: Array<{ description: string; quantity?: number; unit_price?: number; price?: number; total?: number }>;
  confidence: number;
  notes?: string;
  amount_due?: number;
  amount_paid?: number;
  balance_due?: number;
  due_date?: string;
  account_number?: string;
  invoice_number?: string;
  po_number?: string;
  payment_terms?: string;
}

interface ExpenseCategory {
  id: string;
  name: string;
  provider_type: string | null;
  description?: string | null;
  tax_deductible?: boolean;
}

interface QueuedReceipt {
  id: string;
  file: File;
  previewUrl: string;
  status: "queued" | "processing" | "done" | "error";
  extractedData?: ExtractedData;
  selectedCategoryId?: string | null;
  duplicateWarning?: string | null;
}

interface ReceiptUploaderProps {
  providerType?: string;
  onReceiptProcessed?: (data: ExtractedData, filePath: string) => void;
}

export function ReceiptUploader({ providerType = "general", onReceiptProcessed }: ReceiptUploaderProps) {
  const { user } = useAuth();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [extractedData, setExtractedData] = useState<ExtractedData | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [categories, setCategories] = useState<ExpenseCategory[]>([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [duplicateWarning, setDuplicateWarning] = useState<string | null>(null);
  
  // Batch scanning state
  const [batchMode, setBatchMode] = useState(false);
  const [receiptQueue, setReceiptQueue] = useState<QueuedReceipt[]>([]);
  const [processingQueue, setProcessingQueue] = useState(false);
  
  // Webcam state
  const [isWebcamActive, setIsWebcamActive] = useState(false);
  const [isWebcamLoading, setIsWebcamLoading] = useState(false);
  const [webcamError, setWebcamError] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Fetch categories on mount
  const fetchCategories = async () => {
    const { data } = await supabase
      .from("expense_categories")
      .select("id, name, provider_type, description, tax_deductible")
      .or(`provider_type.eq.general,provider_type.eq.${providerType}`)
      .eq("is_active", true)
      .order("sort_order");
    if (data) setCategories(data as ExpenseCategory[]);
  };

  useEffect(() => {
    fetchCategories();
  }, [providerType]);

  // Cleanup webcam on unmount
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  // --- Duplicate Detection ---
  const checkForDuplicate = async (vendor: string, amount: number, date?: string): Promise<string | null> => {
    if (!user?.id) return null;
    
    try {
      let query = supabase
        .from("expense_receipts")
        .select("id, vendor_name, total_amount, receipt_date, created_at")
        .eq("user_id", user.id)
        .ilike("vendor_name", vendor)
        .eq("total_amount", amount);

      if (date) {
        // Check for receipts with the same date
        query = query.eq("receipt_date", date);
      } else {
        // If no date from receipt, check within last 48 hours
        const cutoff = new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString();
        query = query.gte("created_at", cutoff);
      }

      const { data } = await query.limit(1);
      
      if (data && data.length > 0) {
        const match = data[0];
        const matchDate = match.receipt_date || match.created_at?.split("T")[0];
        return `Possible duplicate: ${match.vendor_name} — $${match.total_amount} on ${matchDate}`;
      }
    } catch (e) {
      console.error("Duplicate check error:", e);
    }
    return null;
  };

  // --- Auto-select category from AI suggestion ---
  const autoSelectCategory = (suggestion?: string) => {
    if (!suggestion || categories.length === 0) return;
    
    const normalized = suggestion.toLowerCase().trim();
    const match = categories.find(
      cat => cat.name.toLowerCase() === normalized || 
             cat.name.toLowerCase().includes(normalized) ||
             normalized.includes(cat.name.toLowerCase())
    );
    if (match) {
      setSelectedCategoryId(match.id);
    }
  };

  const startWebcam = async () => {
    try {
      setWebcamError(null);
      setIsWebcamLoading(true);
      setIsWebcamActive(true);
      
      await new Promise(resolve => setTimeout(resolve, 100));
      
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          facingMode: "environment",
          width: { ideal: 1920 },
          height: { ideal: 1080 }
        } 
      });
      
      streamRef.current = stream;
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        
        await new Promise<void>((resolve, reject) => {
          const video = videoRef.current!;
          const timeout = setTimeout(() => {
            cleanup();
            reject(new Error('Video initialization timeout'));
          }, 10000);
          
          const cleanup = () => {
            clearTimeout(timeout);
            video.removeEventListener('loadedmetadata', onLoadedMetadata);
            video.removeEventListener('error', onError);
          };
          
          const onLoadedMetadata = () => { cleanup(); resolve(); };
          const onError = () => { cleanup(); reject(new Error('Video failed to load')); };
          
          video.addEventListener('loadedmetadata', onLoadedMetadata);
          video.addEventListener('error', onError);
          
          if (video.readyState >= 1 && video.videoWidth > 0) { cleanup(); resolve(); }
        });
        
        await videoRef.current.play();
      } else {
        throw new Error('Video element not available');
      }
      
      setIsWebcamLoading(false);
      const msg = batchMode 
        ? "Batch mode active. Capture multiple receipts — the camera stays open between scans."
        : "Webcam ready. Hold your receipt in front of the camera with good lighting, then click capture.";
      speakText(msg);
    } catch (error) {
      console.error("Webcam error:", error);
      setWebcamError("Could not access webcam. Please check permissions or use file upload instead.");
      toast.error("Could not access webcam");
      setIsWebcamLoading(false);
      setIsWebcamActive(false);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      }
    }
  };

  const stopWebcam = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsWebcamActive(false);
    setIsWebcamLoading(false);
  };

  const captureFromWebcam = () => {
    if (!videoRef.current || !canvasRef.current) {
      toast.error("Webcam not ready. Please try again.");
      return;
    }

    const video = videoRef.current;
    const canvas = canvasRef.current;
    
    if (!video.videoWidth || !video.videoHeight) {
      toast.error("Video not ready yet. Please wait a moment and try again.");
      return;
    }
    
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      toast.error("Failed to initialize capture. Please try again.");
      return;
    }
    
    ctx.drawImage(video, 0, 0);
    
    canvas.toBlob((blob) => {
      if (!blob) {
        toast.error("Failed to capture image.");
        return;
      }
      
      const file = new File([blob], `receipt-${Date.now()}.jpg`, { type: "image/jpeg" });
      const dataUrl = canvas.toDataURL("image/jpeg");
      
      if (batchMode) {
        // In batch mode: add to queue, keep camera open
        const queuedReceipt: QueuedReceipt = {
          id: crypto.randomUUID(),
          file,
          previewUrl: dataUrl,
          status: "queued",
        };
        setReceiptQueue(prev => [...prev, queuedReceipt]);
        toast.success(`Receipt #${receiptQueue.length + 1} captured! Keep scanning or click "Process All".`);
      } else {
        // Single mode: original behavior
        setSelectedFile(file);
        setPreviewUrl(dataUrl);
        stopWebcam();
        toast.success("Receipt captured! Click 'Extract Receipt Data' to process.");
      }
    }, "image/jpeg", 0.95);
  };

  const handleFileSelect = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const validTypes = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
    if (!validTypes.includes(file.type)) {
      toast.error("Please upload a JPG, PNG, WebP, or PDF file");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      toast.error("File size must be less than 10MB");
      return;
    }

    if (batchMode) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const queuedReceipt: QueuedReceipt = {
          id: crypto.randomUUID(),
          file,
          previewUrl: e.target?.result as string,
          status: "queued",
        };
        setReceiptQueue(prev => [...prev, queuedReceipt]);
        toast.success(`Receipt added to queue (${receiptQueue.length + 1} total)`);
      };
      reader.readAsDataURL(file);
    } else {
      setSelectedFile(file);
      setExtractedData(null);
      setDuplicateWarning(null);

      if (file.type.startsWith("image/")) {
        const reader = new FileReader();
        reader.onload = (e) => setPreviewUrl(e.target?.result as string);
        reader.readAsDataURL(file);
      } else {
        setPreviewUrl(null);
      }
    }
  }, [batchMode, receiptQueue.length]);

  // --- Process single receipt (shared logic) ---
  const processReceiptFile = async (file: File): Promise<{ data: ExtractedData | null; duplicate: string | null }> => {
    const base64 = await new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target?.result as string);
      reader.readAsDataURL(file);
    });

    const { data, error } = await supabase.functions.invoke("parse-receipt", {
      body: { imageBase64: base64, providerType }
    });

    if (error) throw error;

    if (data.success && data.data) {
      const extracted = data.data as ExtractedData;
      
      // Check for duplicates
      const dupWarning = await checkForDuplicate(
        extracted.vendor_name,
        extracted.total_amount,
        extracted.receipt_date
      );
      
      return { data: extracted, duplicate: dupWarning };
    } else {
      throw new Error(data.error || "Failed to extract receipt data");
    }
  };

  const processReceipt = async () => {
    if (!selectedFile) return;

    setIsProcessing(true);
    setUploadProgress(10);
    setDuplicateWarning(null);

    try {
      setUploadProgress(30);
      const result = await processReceiptFile(selectedFile);
      setUploadProgress(70);

      if (result.data) {
        setExtractedData(result.data);
        setDuplicateWarning(result.duplicate);
        autoSelectCategory(result.data.category_suggestion);
        setUploadProgress(100);

        const confidence = Math.round(result.data.confidence * 100);
        let guidance = `Receipt from ${result.data.vendor_name} detected. Total amount: $${result.data.total_amount}. 
          Suggested category: ${result.data.category_suggestion}. 
          Confidence: ${confidence} percent. 
          ${confidence < 80 ? "Please review the extracted data for accuracy." : "Looking good! Verify and save when ready."}`;
        
        if (result.duplicate) {
          guidance += ` Warning: this may be a duplicate receipt.`;
        }
        
        speakText(guidance);
        setIsSpeaking(true);

        toast.success("Receipt processed successfully!");
        
        if (onReceiptProcessed) {
          onReceiptProcessed(result.data, "");
        }
      }
    } catch (error) {
      console.error("Receipt processing error:", error);
      toast.error(error instanceof Error ? error.message : "Failed to process receipt");
      setUploadProgress(0);
    } finally {
      setIsProcessing(false);
    }
  };

  // --- Batch processing ---
  const processAllQueued = async () => {
    if (receiptQueue.length === 0) return;
    
    setProcessingQueue(true);
    stopWebcam();
    
    let processed = 0;
    let errors = 0;
    
    for (let i = 0; i < receiptQueue.length; i++) {
      const receipt = receiptQueue[i];
      if (receipt.status !== "queued") continue;
      
      setReceiptQueue(prev => prev.map(r => 
        r.id === receipt.id ? { ...r, status: "processing" as const } : r
      ));
      
      try {
        const result = await processReceiptFile(receipt.file);
        
        // Auto-select category
        let autoCategoryId: string | null = null;
        if (result.data?.category_suggestion) {
          const normalized = result.data.category_suggestion.toLowerCase().trim();
          const match = categories.find(
            cat => cat.name.toLowerCase() === normalized || 
                   cat.name.toLowerCase().includes(normalized) ||
                   normalized.includes(cat.name.toLowerCase())
          );
          if (match) autoCategoryId = match.id;
        }
        
        setReceiptQueue(prev => prev.map(r => 
          r.id === receipt.id ? { 
            ...r, 
            status: "done" as const, 
            extractedData: result.data || undefined,
            selectedCategoryId: autoCategoryId,
            duplicateWarning: result.duplicate
          } : r
        ));
        processed++;
      } catch (error) {
        console.error(`Error processing receipt ${i + 1}:`, error);
        setReceiptQueue(prev => prev.map(r => 
          r.id === receipt.id ? { ...r, status: "error" as const } : r
        ));
        errors++;
      }
    }
    
    setProcessingQueue(false);
    const msg = `Batch complete: ${processed} processed${errors > 0 ? `, ${errors} failed` : ""}. Review and save.`;
    toast.success(msg);
    speakText(msg);
  };

  const saveQueuedReceipt = async (queuedReceipt: QueuedReceipt) => {
    if (!queuedReceipt.extractedData || !user?.id) return;
    
    const ed = queuedReceipt.extractedData;
    
    try {
      const fileExt = queuedReceipt.file.name.split('.').pop();
      const fileName = `${user.id}/${Date.now()}-${queuedReceipt.id.slice(0, 8)}.${fileExt}`;
      
      const { error: uploadError } = await supabase.storage
        .from("receipts")
        .upload(fileName, queuedReceipt.file);

      if (uploadError) throw uploadError;

      const { error: insertError } = await supabase
        .from("expense_receipts")
        .insert({
          user_id: user.id,
          file_name: queuedReceipt.file.name,
          file_path: fileName,
          file_size: queuedReceipt.file.size,
          file_type: queuedReceipt.file.type,
          vendor_name: ed.vendor_name,
          amount: ed.amount,
          tax_amount: ed.tax_amount,
          total_amount: ed.total_amount,
          receipt_date: ed.receipt_date,
          payment_method: ed.payment_method,
          confidence_score: ed.confidence,
          raw_extracted_data: JSON.parse(JSON.stringify(ed)),
          provider_type: providerType,
          category_id: queuedReceipt.selectedCategoryId,
          status: "processed",
          amount_due: ed.amount_due,
          amount_paid: ed.amount_paid,
          balance_due: ed.balance_due,
          due_date: ed.due_date,
          account_number: ed.account_number,
          invoice_number: ed.invoice_number,
          po_number: ed.po_number,
          payment_terms: ed.payment_terms,
          line_items: ed.line_items ? JSON.parse(JSON.stringify(ed.line_items)) : null,
        });

      if (insertError) throw insertError;
      
      // Phase 4: Auto-sync to budget actuals
      const catName = queuedReceipt.selectedCategoryId
        ? categories.find(c => c.id === queuedReceipt.selectedCategoryId)?.name || ed.category_suggestion
        : ed.category_suggestion;
      await syncReceiptToBudget(
        user.id,
        catName || null,
        ed.total_amount,
        ed.receipt_date || new Date().toISOString().split("T")[0]
      );

      // Remove from queue
      setReceiptQueue(prev => prev.filter(r => r.id !== queuedReceipt.id));
      toast.success(`Saved: ${ed.vendor_name} — $${ed.total_amount}`);
      
      if (onReceiptProcessed) {
        onReceiptProcessed(ed, fileName);
      }
    } catch (error) {
      console.error("Save error:", error);
      toast.error(error instanceof Error ? error.message : "Failed to save receipt");
    }
  };

  const saveAllProcessed = async () => {
    const processed = receiptQueue.filter(r => r.status === "done" && r.extractedData);
    if (processed.length === 0) return;
    
    setIsSaving(true);
    let saved = 0;
    
    for (const receipt of processed) {
      await saveQueuedReceipt(receipt);
      saved++;
    }
    
    setIsSaving(false);
    toast.success(`${saved} receipt(s) saved!`);
    speakText(`${saved} receipts saved to your expense tracker.`);
  };

  const removeFromQueue = (id: string) => {
    setReceiptQueue(prev => prev.filter(r => r.id !== id));
  };

  const clearSelection = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    setExtractedData(null);
    setUploadProgress(0);
    setSelectedCategoryId(null);
    setDuplicateWarning(null);
    stopSpeaking();
    setIsSpeaking(false);
    stopWebcam();
    if (fileInputRef.current) fileInputRef.current.value = "";
    if (cameraInputRef.current) cameraInputRef.current.value = "";
  };

  const saveReceipt = async () => {
    if (!selectedFile || !extractedData || !user?.id) {
      toast.error("Missing data to save receipt");
      return;
    }

    setIsSaving(true);

    try {
      const fileExt = selectedFile.name.split('.').pop();
      const fileName = `${user.id}/${Date.now()}.${fileExt}`;
      
      const { error: uploadError } = await supabase.storage
        .from("receipts")
        .upload(fileName, selectedFile);

      if (uploadError) throw uploadError;

      const { error: insertError } = await supabase
        .from("expense_receipts")
        .insert({
          user_id: user.id,
          file_name: selectedFile.name,
          file_path: fileName,
          file_size: selectedFile.size,
          file_type: selectedFile.type,
          vendor_name: extractedData.vendor_name,
          amount: extractedData.amount,
          tax_amount: extractedData.tax_amount,
          total_amount: extractedData.total_amount,
          receipt_date: extractedData.receipt_date,
          payment_method: extractedData.payment_method,
          confidence_score: extractedData.confidence,
          raw_extracted_data: JSON.parse(JSON.stringify(extractedData)),
          provider_type: providerType,
          category_id: selectedCategoryId,
          status: "processed",
          amount_due: extractedData.amount_due,
          amount_paid: extractedData.amount_paid,
          balance_due: extractedData.balance_due,
          due_date: extractedData.due_date,
          account_number: extractedData.account_number,
          invoice_number: extractedData.invoice_number,
          po_number: extractedData.po_number,
          payment_terms: extractedData.payment_terms,
          line_items: extractedData.line_items ? JSON.parse(JSON.stringify(extractedData.line_items)) : null,
        });

      if (insertError) throw insertError;

      // Phase 4: Auto-sync to budget actuals
      const categoryName = selectedCategoryId 
        ? categories.find(c => c.id === selectedCategoryId)?.name || extractedData.category_suggestion
        : extractedData.category_suggestion;
      await syncReceiptToBudget(
        user.id,
        categoryName || null,
        extractedData.total_amount,
        extractedData.receipt_date || new Date().toISOString().split("T")[0]
      );

      toast.success("Receipt saved & budget updated!");
      speakText("Receipt saved and budget updated automatically.");
      
      if (onReceiptProcessed) {
        onReceiptProcessed(extractedData, fileName);
      }
      
      clearSelection();
    } catch (error) {
      console.error("Save error:", error);
      toast.error(error instanceof Error ? error.message : "Failed to save receipt");
    } finally {
      setIsSaving(false);
    }
  };

  const toggleSpeech = () => {
    if (isSpeaking) {
      stopSpeaking();
      setIsSpeaking(false);
    } else if (extractedData) {
      const guidance = `Receipt from ${extractedData.vendor_name}. Total: $${extractedData.total_amount}. Category: ${extractedData.category_suggestion}.`;
      speakText(guidance);
      setIsSpeaking(true);
    }
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.85) return "text-traffic-green";
    if (confidence >= 0.7) return "text-traffic-yellow";
    return "text-traffic-red";
  };

  const getConfidenceBadge = (confidence: number) => {
    if (confidence >= 0.85) return { variant: "default" as const, label: "High Confidence" };
    if (confidence >= 0.7) return { variant: "secondary" as const, label: "Review Suggested" };
    return { variant: "destructive" as const, label: "Manual Review Required" };
  };

  const totalQueued = receiptQueue.filter(r => r.status === "queued").length;
  const totalProcessed = receiptQueue.filter(r => r.status === "done").length;
  const totalErrors = receiptQueue.filter(r => r.status === "error").length;

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 flex-wrap">
          <Receipt className="h-5 w-5 text-primary" />
          Receipt Scanner
          <Badge variant="outline" className="ml-2">
            <Sparkles className="h-3 w-3 mr-1" />
            AI-Powered
          </Badge>
        </CardTitle>
        <CardDescription>
          Capture with webcam, take a photo, or upload a receipt file
        </CardDescription>
        {/* Batch mode toggle */}
        <div className="flex items-center gap-2 pt-2">
          <Button
            variant={batchMode ? "default" : "outline"}
            size="sm"
            onClick={() => {
              setBatchMode(!batchMode);
              if (!batchMode) {
                toast.info("Batch mode: Capture multiple receipts, then process all at once");
              }
            }}
            className="gap-2"
          >
            <Layers className="h-4 w-4" />
            {batchMode ? "Batch Mode ON" : "Batch Mode"}
          </Button>
          {batchMode && receiptQueue.length > 0 && (
            <Badge variant="secondary">{receiptQueue.length} in queue</Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Hidden canvas for webcam capture */}
        <canvas ref={canvasRef} className="hidden" />
        
        {/* Hidden file inputs */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,application/pdf"
          onChange={handleFileSelect}
          className="hidden"
        />
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handleFileSelect}
          className="hidden"
        />

        {/* Webcam View */}
        {(isWebcamActive || isWebcamLoading) && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-4"
          >
            <div className="relative bg-muted rounded-lg overflow-hidden">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className={`w-full aspect-video object-cover ${isWebcamLoading ? 'opacity-0' : 'opacity-100'}`}
              />
              {isWebcamLoading && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-muted">
                  <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
                  <p className="font-medium">Starting webcam...</p>
                  <p className="text-sm text-muted-foreground">Please allow camera access if prompted</p>
                </div>
              )}
              {!isWebcamLoading && (
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-3 items-center">
                  <Button
                    size="lg"
                    onClick={captureFromWebcam}
                    className="rounded-full h-16 w-16 p-0"
                  >
                    <Circle className="h-8 w-8 fill-current" />
                  </Button>
                  {batchMode && receiptQueue.length > 0 && (
                    <Badge className="bg-primary text-primary-foreground">{receiptQueue.length} captured</Badge>
                  )}
                </div>
              )}
              <Button
                variant="ghost"
                size="icon"
                className="absolute top-2 right-2 bg-background/50"
                onClick={stopWebcam}
              >
                <X className="h-4 w-4" />
              </Button>
              {batchMode && (
                <Badge className="absolute top-2 left-2 bg-primary/90 text-primary-foreground">
                  <Layers className="h-3 w-3 mr-1" />
                  Batch Mode
                </Badge>
              )}
            </div>
            {!isWebcamLoading && (
              <div className="text-center space-y-2">
                <p className="text-sm text-muted-foreground">
                  {batchMode 
                    ? "Capture each receipt — camera stays open. Click \"Process All\" when done."
                    : "Hold the receipt flat, ensure good lighting, then click the capture button"
                  }
                </p>
                {batchMode && receiptQueue.length > 0 && (
                  <Button onClick={() => { stopWebcam(); processAllQueued(); }} className="gap-2">
                    <Sparkles className="h-4 w-4" />
                    Process All ({receiptQueue.length})
                  </Button>
                )}
              </div>
            )}
          </motion.div>
        )}

        {/* Webcam Error */}
        {webcamError && (
          <div className="flex items-start gap-2 p-3 bg-destructive/10 border border-destructive/30 rounded-md">
            <AlertTriangle className="h-4 w-4 text-destructive mt-0.5 shrink-0" />
            <p className="text-sm text-destructive">{webcamError}</p>
          </div>
        )}

        {/* Batch Queue Display */}
        {batchMode && receiptQueue.length > 0 && !isWebcamActive && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-3"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-medium text-sm">Receipt Queue ({receiptQueue.length})</h3>
              <div className="flex gap-2">
                {totalQueued > 0 && !processingQueue && (
                  <Button size="sm" onClick={processAllQueued} className="gap-1">
                    <Sparkles className="h-3 w-3" />
                    Process All ({totalQueued})
                  </Button>
                )}
                {totalProcessed > 0 && !processingQueue && (
                  <Button size="sm" variant="default" onClick={saveAllProcessed} disabled={isSaving} className="gap-1">
                    <CheckCircle2 className="h-3 w-3" />
                    Save All ({totalProcessed})
                  </Button>
                )}
              </div>
            </div>
            
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-[400px] overflow-y-auto">
              {receiptQueue.map((receipt, idx) => (
                <div key={receipt.id} className="relative bg-muted rounded-lg p-2 space-y-2">
                  <div className="relative">
                    <img
                      src={receipt.previewUrl}
                      alt={`Receipt ${idx + 1}`}
                      className="w-full h-24 object-cover rounded"
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      className="absolute top-0 right-0 h-6 w-6 bg-background/70"
                      onClick={() => removeFromQueue(receipt.id)}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                    <Badge
                      className={`absolute bottom-1 left-1 text-[10px] ${
                        receipt.status === "done" ? "bg-green-500/90" :
                        receipt.status === "processing" ? "bg-blue-500/90" :
                        receipt.status === "error" ? "bg-red-500/90" :
                        "bg-muted-foreground/70"
                      } text-white`}
                    >
                      {receipt.status === "done" ? "✓ Done" :
                       receipt.status === "processing" ? "Processing..." :
                       receipt.status === "error" ? "Error" :
                       `#${idx + 1}`}
                    </Badge>
                  </div>
                  
                  {receipt.extractedData && (
                    <div className="text-xs space-y-0.5">
                      <p className="font-medium truncate">{receipt.extractedData.vendor_name}</p>
                      <p className="text-muted-foreground">${receipt.extractedData.total_amount?.toFixed(2)}</p>
                      {receipt.duplicateWarning && (
                        <div className="flex items-center gap-1 text-amber-500">
                          <Copy className="h-3 w-3 shrink-0" />
                          <span className="truncate text-[10px]">Possible duplicate</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
            
            {processingQueue && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                Processing receipts... ({totalProcessed}/{receiptQueue.length})
              </div>
            )}
          </motion.div>
        )}

        {/* Single mode capture buttons */}
        {!selectedFile && !isWebcamActive && !isWebcamLoading && (!batchMode || receiptQueue.length === 0) ? (
          <div className="space-y-4">
            <div className="flex flex-col gap-3">
              <Button
                variant="default"
                className="w-full h-20 flex-col gap-2"
                onClick={startWebcam}
              >
                <Video className="h-6 w-6" />
                <span className="text-sm font-medium">
                  {batchMode ? "Batch Capture with Webcam" : "Use Webcam to Capture Receipt"}
                </span>
              </Button>
              <p className="text-xs text-muted-foreground text-center">
                {batchMode 
                  ? "Camera stays open — snap multiple receipts in rapid succession"
                  : "Best for desktop — hold your paper receipt up to the webcam"
                }
              </p>
            </div>
            
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-background px-2 text-muted-foreground">Or</span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <Button
                variant="outline"
                className="flex-1 h-20 flex-col gap-2"
                onClick={() => cameraInputRef.current?.click()}
              >
                <Camera className="h-6 w-6 text-primary" />
                <span className="text-sm">Mobile Camera</span>
              </Button>
              <Button
                variant="outline"
                className="flex-1 h-20 flex-col gap-2"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="h-6 w-6 text-primary" />
                <span className="text-sm">Upload File</span>
              </Button>
            </div>
          </div>
        ) : !isWebcamActive && selectedFile && !batchMode && (
          <AnimatePresence mode="wait">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              {/* Preview Section */}
              <div className="relative bg-muted rounded-lg p-4">
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute top-2 right-2 z-10"
                  onClick={clearSelection}
                >
                  <X className="h-4 w-4" />
                </Button>
                
                {previewUrl ? (
                  <img
                    src={previewUrl}
                    alt="Receipt preview"
                    className="max-h-64 mx-auto rounded-md object-contain"
                  />
                ) : (
                  <div className="flex items-center justify-center h-32 text-muted-foreground">
                    <ImageIcon className="h-8 w-8 mr-2" />
                    <span>{selectedFile.name}</span>
                  </div>
                )}
              </div>

              {/* Progress */}
              {isProcessing && (
                <div className="space-y-2">
                  <Progress value={uploadProgress} className="h-2" />
                  <p className="text-sm text-muted-foreground text-center">
                    {uploadProgress < 30 && "Preparing image..."}
                    {uploadProgress >= 30 && uploadProgress < 70 && "AI analyzing receipt..."}
                    {uploadProgress >= 70 && "Finalizing extraction..."}
                  </p>
                </div>
              )}

              {/* Process Button */}
              {!extractedData && !isProcessing && (
                <Button
                  className="w-full"
                  size="lg"
                  onClick={processReceipt}
                >
                  <Sparkles className="h-4 w-4 mr-2" />
                  Extract Receipt Data
                </Button>
              )}

              {/* Extracted Data Display */}
              {extractedData && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-4"
                >
                  {/* Duplicate Warning */}
                  {duplicateWarning && (
                    <div className="flex items-start gap-2 p-3 bg-amber-500/10 border border-amber-500/30 rounded-md">
                      <Copy className="h-4 w-4 text-amber-500 mt-0.5 shrink-0" />
                      <div>
                        <p className="text-sm font-medium text-amber-700 dark:text-amber-300">Possible Duplicate Detected</p>
                        <p className="text-xs text-amber-600 dark:text-amber-400">{duplicateWarning}</p>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className={`h-5 w-5 ${getConfidenceColor(extractedData.confidence)}`} />
                      <span className="font-medium">Data Extracted</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge {...getConfidenceBadge(extractedData.confidence)}>
                        {getConfidenceBadge(extractedData.confidence).label}
                      </Badge>
                      <Button variant="ghost" size="icon" onClick={toggleSpeech}>
                        {isSpeaking ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                      </Button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <Label className="text-xs text-muted-foreground">Vendor</Label>
                      <p className="font-medium">{extractedData.vendor_name}</p>
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs text-muted-foreground">Total</Label>
                      <p className="font-medium text-lg">${extractedData.total_amount?.toFixed(2)}</p>
                    </div>
                    {extractedData.receipt_date && (
                      <div className="space-y-1">
                        <Label className="text-xs text-muted-foreground">Date</Label>
                        <p className="font-medium">{extractedData.receipt_date}</p>
                      </div>
                    )}
                    <div className="space-y-1 col-span-2">
                      <Label className="text-xs text-muted-foreground flex items-center gap-1">
                        <Folder className="h-3 w-3" />
                        Category {selectedCategoryId && <Badge variant="outline" className="text-[10px] ml-1">Auto-matched</Badge>}
                      </Label>
                      <Select 
                        value={selectedCategoryId || ""} 
                        onValueChange={setSelectedCategoryId}
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder={extractedData.category_suggestion || "Select category"} />
                        </SelectTrigger>
                        <SelectContent className="bg-background border z-50">
                          {categories.map((cat) => (
                            <SelectItem key={cat.id} value={cat.id}>
                              {cat.name}
                              {cat.tax_deductible && (
                                <span className="ml-2 text-xs text-muted-foreground">(Tax Ded.)</span>
                              )}
                            </SelectItem>
                          ))}
                          <div className="border-t mt-1 pt-1">
                            <CategoryManager
                              categories={categories}
                              onCategoriesChange={fetchCategories}
                              providerType={providerType}
                            />
                          </div>
                        </SelectContent>
                      </Select>
                      {extractedData.category_suggestion && !selectedCategoryId && (
                        <p className="text-xs text-muted-foreground">
                          AI suggested: {extractedData.category_suggestion}
                        </p>
                      )}
                    </div>
                    {extractedData.payment_method && (
                      <div className="space-y-1">
                        <Label className="text-xs text-muted-foreground">Payment</Label>
                        <p className="font-medium capitalize">{extractedData.payment_method.replace("_", " ")}</p>
                      </div>
                    )}
                    {extractedData.tax_amount !== undefined && extractedData.tax_amount > 0 && (
                      <div className="space-y-1">
                        <Label className="text-xs text-muted-foreground">Tax</Label>
                        <p className="font-medium">${extractedData.tax_amount.toFixed(2)}</p>
                      </div>
                    )}
                  </div>

                  {extractedData.line_items && extractedData.line_items.length > 0 && (
                    <div className="space-y-2">
                      <Label className="text-xs text-muted-foreground">Line Items</Label>
                      <div className="bg-muted rounded-md p-3 max-h-32 overflow-y-auto">
                        {extractedData.line_items.map((item, idx) => (
                          <div key={idx} className="flex justify-between text-sm py-1 border-b border-border/50 last:border-0">
                            <span>{item.description}</span>
                            {item.price && <span>${item.price.toFixed(2)}</span>}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {extractedData.notes && (
                    <div className="flex items-start gap-2 p-3 bg-amber-500/10 border border-amber-500/30 rounded-md">
                      <AlertTriangle className="h-4 w-4 text-amber-500 mt-0.5 shrink-0" />
                      <p className="text-sm text-amber-700 dark:text-amber-300">{extractedData.notes}</p>
                    </div>
                  )}

                  <div className="flex gap-2">
                    <Button variant="outline" className="flex-1" onClick={clearSelection} disabled={isSaving}>
                      Scan Another
                    </Button>
                    <Button className="flex-1" onClick={saveReceipt} disabled={isSaving}>
                      {isSaving ? (
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      ) : (
                        <CheckCircle2 className="h-4 w-4 mr-2" />
                      )}
                      {isSaving ? "Saving..." : "Save Receipt"}
                    </Button>
                  </div>
                </motion.div>
              )}
            </motion.div>
          </AnimatePresence>
        )}
      </CardContent>
    </Card>
  );
}
