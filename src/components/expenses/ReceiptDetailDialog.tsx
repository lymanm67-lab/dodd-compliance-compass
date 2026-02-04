import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  Loader2,
  ExternalLink,
  DollarSign,
  Calendar,
  Store,
  CreditCard,
  FileText
} from "lucide-react";
import { format } from "date-fns";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface ExpenseReceipt {
  id: string;
  vendor_name: string | null;
  total_amount: number | null;
  amount: number | null;
  tax_amount: number | null;
  receipt_date: string | null;
  status: string | null;
  category_id: string | null;
  file_path: string;
  file_name: string | null;
  created_at: string | null;
  user_verified: boolean | null;
  verified_at: string | null;
  confidence_score: number | null;
  payment_method: string | null;
  user_notes: string | null;
  raw_extracted_data: any;
}

interface ReceiptDetailDialogProps {
  receipt: ExpenseReceipt | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onVerified: () => void;
}

export function ReceiptDetailDialog({ receipt, open, onOpenChange, onVerified }: ReceiptDetailDialogProps) {
  const [isVerifying, setIsVerifying] = useState(false);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [loadingImage, setLoadingImage] = useState(false);

  // Load receipt image when dialog opens
  const loadImage = async () => {
    if (!receipt?.file_path) return;
    
    setLoadingImage(true);
    try {
      const { data } = await supabase.storage
        .from("receipts")
        .createSignedUrl(receipt.file_path, 3600); // 1 hour expiry
      
      if (data?.signedUrl) {
        setImageUrl(data.signedUrl);
      }
    } catch (error) {
      console.error("Error loading image:", error);
    } finally {
      setLoadingImage(false);
    }
  };

  // Load image when receipt changes
  if (open && receipt && !imageUrl && !loadingImage) {
    loadImage();
  }

  // Reset image when dialog closes
  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen) {
      setImageUrl(null);
    }
    onOpenChange(newOpen);
  };

  const handleVerify = async () => {
    if (!receipt) return;
    
    setIsVerifying(true);
    try {
      const { error } = await supabase
        .from("expense_receipts")
        .update({ 
          user_verified: true,
          verified_at: new Date().toISOString()
        })
        .eq("id", receipt.id);

      if (error) throw error;

      toast.success("Receipt verified!");
      onVerified();
      onOpenChange(false);
    } catch (error) {
      console.error("Error verifying receipt:", error);
      toast.error("Failed to verify receipt");
    } finally {
      setIsVerifying(false);
    }
  };

  const handleUnverify = async () => {
    if (!receipt) return;
    
    setIsVerifying(true);
    try {
      const { error } = await supabase
        .from("expense_receipts")
        .update({ 
          user_verified: false,
          verified_at: null
        })
        .eq("id", receipt.id);

      if (error) throw error;

      toast.success("Verification removed");
      onVerified();
    } catch (error) {
      console.error("Error unverifying receipt:", error);
      toast.error("Failed to update receipt");
    } finally {
      setIsVerifying(false);
    }
  };

  if (!receipt) return null;

  const confidence = receipt.confidence_score ? Math.round(receipt.confidence_score * 100) : null;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Receipt Details
          </DialogTitle>
        </DialogHeader>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Receipt Image */}
          <div className="space-y-3">
            <Label className="text-sm font-medium">Receipt Image</Label>
            <div className="bg-muted rounded-lg overflow-hidden aspect-[3/4] flex items-center justify-center">
              {loadingImage ? (
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              ) : imageUrl ? (
                <img 
                  src={imageUrl} 
                  alt="Receipt" 
                  className="w-full h-full object-contain"
                />
              ) : (
                <p className="text-muted-foreground text-sm">Image not available</p>
              )}
            </div>
            {imageUrl && (
              <Button variant="outline" size="sm" className="w-full" asChild>
                <a href={imageUrl} target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="h-4 w-4 mr-2" />
                  Open Full Size
                </a>
              </Button>
            )}
          </div>

          {/* Receipt Details */}
          <div className="space-y-4">
            {/* Status */}
            <div className="flex items-center justify-between">
              <Label className="text-sm font-medium">Status</Label>
              {receipt.user_verified ? (
                <Badge variant="default" className="bg-green-600">
                  <CheckCircle2 className="h-3 w-3 mr-1" />
                  Verified
                </Badge>
              ) : (
                <Badge variant="secondary">
                  <Clock className="h-3 w-3 mr-1" />
                  Pending Review
                </Badge>
              )}
            </div>

            <Separator />

            {/* Vendor */}
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground flex items-center gap-1">
                <Store className="h-3 w-3" />
                Vendor
              </Label>
              <p className="font-medium">{receipt.vendor_name || "Unknown"}</p>
            </div>

            {/* Amount */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground flex items-center gap-1">
                  <DollarSign className="h-3 w-3" />
                  Total Amount
                </Label>
                <p className="font-medium text-lg">
                  ${receipt.total_amount?.toFixed(2) || "0.00"}
                </p>
              </div>
              {receipt.tax_amount && receipt.tax_amount > 0 && (
                <div className="space-y-1">
                  <Label className="text-xs text-muted-foreground">Tax</Label>
                  <p className="font-medium">${receipt.tax_amount.toFixed(2)}</p>
                </div>
              )}
            </div>

            {/* Date */}
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                Receipt Date
              </Label>
              <p className="font-medium">
                {receipt.receipt_date 
                  ? format(new Date(receipt.receipt_date), "MMMM d, yyyy")
                  : "Not detected"
                }
              </p>
            </div>

            {/* Payment Method */}
            {receipt.payment_method && (
              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground flex items-center gap-1">
                  <CreditCard className="h-3 w-3" />
                  Payment Method
                </Label>
                <p className="font-medium capitalize">
                  {receipt.payment_method.replace("_", " ")}
                </p>
              </div>
            )}

            {/* Confidence Score */}
            {confidence !== null && (
              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">AI Confidence</Label>
                <div className="flex items-center gap-2">
                  <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full ${
                        confidence >= 85 ? 'bg-green-500' : 
                        confidence >= 70 ? 'bg-amber-500' : 'bg-red-500'
                      }`}
                      style={{ width: `${confidence}%` }}
                    />
                  </div>
                  <span className="text-sm font-medium">{confidence}%</span>
                </div>
              </div>
            )}

            {/* Verified timestamp */}
            {receipt.verified_at && (
              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">Verified On</Label>
                <p className="text-sm">
                  {format(new Date(receipt.verified_at), "MMM d, yyyy 'at' h:mm a")}
                </p>
              </div>
            )}

            <Separator />

            {/* Actions */}
            <div className="flex gap-2">
              {receipt.user_verified ? (
                <Button 
                  variant="outline" 
                  className="flex-1"
                  onClick={handleUnverify}
                  disabled={isVerifying}
                >
                  {isVerifying ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <AlertTriangle className="h-4 w-4 mr-2" />
                  )}
                  Remove Verification
                </Button>
              ) : (
                <Button 
                  className="flex-1 bg-green-600 hover:bg-green-700"
                  onClick={handleVerify}
                  disabled={isVerifying}
                >
                  {isVerifying ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <CheckCircle2 className="h-4 w-4 mr-2" />
                  )}
                  Verify Receipt
                </Button>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
