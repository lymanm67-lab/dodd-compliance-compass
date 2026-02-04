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
  Folder
} from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { speakText, stopSpeaking } from "@/lib/speechUtils";
import { useAuth } from "@/hooks/useAuth";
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
  // Extended invoice fields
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

  const startWebcam = async () => {
    try {
      setWebcamError(null);
      setIsWebcamLoading(true);
      // Show the video element first so it's available in the DOM
      setIsWebcamActive(true);
      
      // Small delay to ensure video element is rendered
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
        
        // Wait for video to be ready with dimensions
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
          
          const onLoadedMetadata = () => {
            cleanup();
            resolve();
          };
          
          const onError = () => {
            cleanup();
            reject(new Error('Video failed to load'));
          };
          
          video.addEventListener('loadedmetadata', onLoadedMetadata);
          video.addEventListener('error', onError);
          
          // If already loaded, resolve immediately
          if (video.readyState >= 1 && video.videoWidth > 0) {
            cleanup();
            resolve();
          }
        });
        
        await videoRef.current.play();
      } else {
        throw new Error('Video element not available');
      }
      
      setIsWebcamLoading(false);
      speakText("Webcam ready. Hold your receipt in front of the camera with good lighting, then click capture.");
    } catch (error) {
      console.error("Webcam error:", error);
      setWebcamError("Could not access webcam. Please check permissions or use file upload instead.");
      toast.error("Could not access webcam");
      setIsWebcamLoading(false);
      setIsWebcamActive(false);
      
      // Clean up any partial stream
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
    
    // Ensure video has valid dimensions before capturing
    if (!video.videoWidth || !video.videoHeight) {
      toast.error("Video not ready yet. Please wait a moment and try again.");
      return;
    }
    
    // Set canvas size to video size
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      toast.error("Failed to initialize capture. Please try again.");
      return;
    }
    
    // Draw the video frame to canvas
    ctx.drawImage(video, 0, 0);
    
    // Convert to blob/file
    canvas.toBlob((blob) => {
      if (!blob) {
        toast.error("Failed to capture image. Please ensure the webcam is working and try again.");
        return;
      }
      
      const file = new File([blob], `receipt-${Date.now()}.jpg`, { type: "image/jpeg" });
      setSelectedFile(file);
      setPreviewUrl(canvas.toDataURL("image/jpeg"));
      stopWebcam();
      
      toast.success("Receipt captured! Click 'Extract Receipt Data' to process.");
    }, "image/jpeg", 0.95);
  };

  const handleFileSelect = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    const validTypes = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
    if (!validTypes.includes(file.type)) {
      toast.error("Please upload a JPG, PNG, WebP, or PDF file");
      return;
    }

    // Validate file size (10MB max)
    if (file.size > 10 * 1024 * 1024) {
      toast.error("File size must be less than 10MB");
      return;
    }

    setSelectedFile(file);
    setExtractedData(null);

    // Create preview for images
    if (file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = (e) => setPreviewUrl(e.target?.result as string);
      reader.readAsDataURL(file);
    } else {
      setPreviewUrl(null);
    }
  }, []);

  const processReceipt = async () => {
    if (!selectedFile) return;

    setIsProcessing(true);
    setUploadProgress(10);

    try {
      // Convert file to base64
      const base64 = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onload = (e) => resolve(e.target?.result as string);
        reader.readAsDataURL(selectedFile);
      });

      setUploadProgress(30);

      // Call AI parsing function
      const { data, error } = await supabase.functions.invoke("parse-receipt", {
        body: { imageBase64: base64, providerType }
      });

      setUploadProgress(70);

      if (error) throw error;

      if (data.success && data.data) {
        setExtractedData(data.data);
        setUploadProgress(100);

        // Speak confirmation with category guidance
        const confidence = Math.round(data.data.confidence * 100);
        const guidance = `Receipt from ${data.data.vendor_name} detected. Total amount: $${data.data.total_amount}. 
          Suggested category: ${data.data.category_suggestion}. 
          Confidence: ${confidence} percent. 
          ${confidence < 80 ? "Please review the extracted data for accuracy." : "Looking good! Verify and save when ready."}`;
        
        speakText(guidance);
        setIsSpeaking(true);

        toast.success("Receipt processed successfully!");
        
        if (onReceiptProcessed) {
          onReceiptProcessed(data.data, ""); // File path will be set after upload
        }
      } else {
        throw new Error(data.error || "Failed to extract receipt data");
      }
    } catch (error) {
      console.error("Receipt processing error:", error);
      toast.error(error instanceof Error ? error.message : "Failed to process receipt");
      setUploadProgress(0);
    } finally {
      setIsProcessing(false);
    }
  };

  const clearSelection = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    setExtractedData(null);
    setUploadProgress(0);
    setSelectedCategoryId(null);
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
      // Upload file to storage
      const fileExt = selectedFile.name.split('.').pop();
      const fileName = `${user.id}/${Date.now()}.${fileExt}`;
      
      const { error: uploadError } = await supabase.storage
        .from("receipts")
        .upload(fileName, selectedFile);

      if (uploadError) throw uploadError;

      // Save receipt data to database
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
          // Extended invoice fields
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

      toast.success("Receipt saved successfully!");
      speakText("Receipt saved. You can view it in your Expenses tab.");
      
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

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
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

        {/* Webcam View - always render when active or loading so video element exists */}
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
              {/* Loading overlay */}
              {isWebcamLoading && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-muted">
                  <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
                  <p className="font-medium">Starting webcam...</p>
                  <p className="text-sm text-muted-foreground">Please allow camera access if prompted</p>
                </div>
              )}
              {/* Capture button - only show when ready */}
              {!isWebcamLoading && (
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-3">
                  <Button
                    size="lg"
                    onClick={captureFromWebcam}
                    className="rounded-full h-16 w-16 p-0"
                  >
                    <Circle className="h-8 w-8 fill-current" />
                  </Button>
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
            </div>
            {!isWebcamLoading && (
              <p className="text-sm text-muted-foreground text-center">
                Hold the receipt flat, ensure good lighting, then click the capture button
              </p>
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

        {!selectedFile && !isWebcamActive && !isWebcamLoading ? (
          <div className="space-y-4">
            {/* Desktop: Webcam capture option */}
            <div className="flex flex-col gap-3">
              <Button
                variant="default"
                className="w-full h-20 flex-col gap-2"
                onClick={startWebcam}
              >
                <Video className="h-6 w-6" />
                <span className="text-sm font-medium">Use Webcam to Capture Receipt</span>
              </Button>
              <p className="text-xs text-muted-foreground text-center">
                Best for desktop — hold your paper receipt up to the webcam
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
        ) : !isWebcamActive && selectedFile && (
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
                        Category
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
