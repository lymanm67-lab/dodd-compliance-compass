import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
  FileText,
  Pencil,
  Save,
  X,
  RefreshCw,
  Receipt,
  Hash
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
  amount_due?: number | null;
  amount_paid?: number | null;
  balance_due?: number | null;
  due_date?: string | null;
  account_number?: string | null;
  invoice_number?: string | null;
  po_number?: string | null;
  payment_terms?: string | null;
  line_items?: any[] | null;
}

interface ReceiptDetailDialogProps {
  receipt: ExpenseReceipt | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onVerified: () => void;
  onRescan?: (receipt: ExpenseReceipt) => void;
}

export function ReceiptDetailDialog({ receipt, open, onOpenChange, onVerified, onRescan }: ReceiptDetailDialogProps) {
  const [isVerifying, setIsVerifying] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [loadingImage, setLoadingImage] = useState(false);
  
  // Editable fields
  const [editForm, setEditForm] = useState({
    vendor_name: "",
    total_amount: "",
    amount: "",
    tax_amount: "",
    receipt_date: "",
    payment_method: "",
    user_notes: "",
    amount_due: "",
    amount_paid: "",
    balance_due: "",
    due_date: "",
    account_number: "",
    invoice_number: "",
    po_number: "",
    payment_terms: "",
  });

  // Initialize form when receipt changes
  useEffect(() => {
    if (receipt) {
      setEditForm({
        vendor_name: receipt.vendor_name || "",
        total_amount: receipt.total_amount?.toString() || "",
        amount: receipt.amount?.toString() || "",
        tax_amount: receipt.tax_amount?.toString() || "",
        receipt_date: receipt.receipt_date || "",
        payment_method: receipt.payment_method || "",
        user_notes: receipt.user_notes || "",
        amount_due: receipt.amount_due?.toString() || "",
        amount_paid: receipt.amount_paid?.toString() || "",
        balance_due: receipt.balance_due?.toString() || "",
        due_date: receipt.due_date || "",
        account_number: receipt.account_number || "",
        invoice_number: receipt.invoice_number || "",
        po_number: receipt.po_number || "",
        payment_terms: receipt.payment_terms || "",
      });
    }
  }, [receipt]);

  const loadImage = async () => {
    if (!receipt?.file_path) return;
    
    setLoadingImage(true);
    try {
      const { data } = await supabase.storage
        .from("receipts")
        .createSignedUrl(receipt.file_path, 3600);
      
      if (data?.signedUrl) {
        setImageUrl(data.signedUrl);
      }
    } catch (error) {
      console.error("Error loading image:", error);
    } finally {
      setLoadingImage(false);
    }
  };

  if (open && receipt && !imageUrl && !loadingImage) {
    loadImage();
  }

  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen) {
      setImageUrl(null);
      setIsEditing(false);
    }
    onOpenChange(newOpen);
  };

  const handleSaveEdits = async () => {
    if (!receipt) return;
    
    setIsSaving(true);
    try {
      const updateData: any = {
        vendor_name: editForm.vendor_name || null,
        total_amount: editForm.total_amount ? parseFloat(editForm.total_amount) : null,
        amount: editForm.amount ? parseFloat(editForm.amount) : null,
        tax_amount: editForm.tax_amount ? parseFloat(editForm.tax_amount) : null,
        receipt_date: editForm.receipt_date || null,
        payment_method: editForm.payment_method || null,
        user_notes: editForm.user_notes || null,
        amount_due: editForm.amount_due ? parseFloat(editForm.amount_due) : null,
        amount_paid: editForm.amount_paid ? parseFloat(editForm.amount_paid) : null,
        balance_due: editForm.balance_due ? parseFloat(editForm.balance_due) : null,
        due_date: editForm.due_date || null,
        account_number: editForm.account_number || null,
        invoice_number: editForm.invoice_number || null,
        po_number: editForm.po_number || null,
        payment_terms: editForm.payment_terms || null,
      };

      const { error } = await supabase
        .from("expense_receipts")
        .update(updateData)
        .eq("id", receipt.id);

      if (error) throw error;

      toast.success("Receipt updated successfully!");
      setIsEditing(false);
      onVerified();
    } catch (error) {
      console.error("Error saving receipt:", error);
      toast.error("Failed to save changes");
    } finally {
      setIsSaving(false);
    }
  };

  const handleVerify = async () => {
    if (!receipt) return;
    
    setIsVerifying(true);
    try {
      const { error } = await supabase
        .from("expense_receipts")
        .update({ 
          user_verified: true,
          verified_at: new Date().toISOString(),
          status: "verified"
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
          verified_at: null,
          status: "pending"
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

  const handleRescan = () => {
    if (receipt && onRescan) {
      onRescan(receipt);
      onOpenChange(false);
    }
  };

  if (!receipt) return null;

  const confidence = receipt.confidence_score ? Math.round(receipt.confidence_score * 100) : null;
  const lineItems = receipt.line_items || receipt.raw_extracted_data?.line_items || [];

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Receipt Details
            </span>
            <div className="flex items-center gap-2">
              {!isEditing ? (
                <Button variant="outline" size="sm" onClick={() => setIsEditing(true)}>
                  <Pencil className="h-4 w-4 mr-1" />
                  Edit
                </Button>
              ) : (
                <>
                  <Button variant="outline" size="sm" onClick={() => setIsEditing(false)}>
                    <X className="h-4 w-4 mr-1" />
                    Cancel
                  </Button>
                  <Button size="sm" onClick={handleSaveEdits} disabled={isSaving}>
                    {isSaving ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <Save className="h-4 w-4 mr-1" />}
                    Save
                  </Button>
                </>
              )}
            </div>
          </DialogTitle>
        </DialogHeader>

        <Tabs defaultValue="details" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="details">Details</TabsTrigger>
            <TabsTrigger value="billing">Billing Info</TabsTrigger>
            <TabsTrigger value="items">Line Items ({lineItems.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="details" className="mt-4">
            <div className="grid md:grid-cols-2 gap-6">
              {/* Receipt Image */}
              <div className="space-y-3">
                <Label className="text-sm font-medium">Receipt Image</Label>
                <div className="bg-muted rounded-lg overflow-hidden aspect-[3/4] flex items-center justify-center">
                  {loadingImage ? (
                    <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                  ) : imageUrl ? (
                    <img src={imageUrl} alt="Receipt" className="w-full h-full object-contain" />
                  ) : (
                    <p className="text-muted-foreground text-sm">Image not available</p>
                  )}
                </div>
                <div className="flex gap-2">
                  {imageUrl && (
                    <Button variant="outline" size="sm" className="flex-1" asChild>
                      <a href={imageUrl} target="_blank" rel="noopener noreferrer">
                        <ExternalLink className="h-4 w-4 mr-2" />
                        Full Size
                      </a>
                    </Button>
                  )}
                  {onRescan && (
                    <Button variant="outline" size="sm" className="flex-1" onClick={handleRescan}>
                      <RefreshCw className="h-4 w-4 mr-2" />
                      Rescan
                    </Button>
                  )}
                </div>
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
                  {isEditing ? (
                    <Input
                      value={editForm.vendor_name}
                      onChange={(e) => setEditForm({ ...editForm, vendor_name: e.target.value })}
                      placeholder="Vendor name"
                    />
                  ) : (
                    <p className="font-medium">{receipt.vendor_name || "Unknown"}</p>
                  )}
                </div>

                {/* Amounts */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground flex items-center gap-1">
                      <DollarSign className="h-3 w-3" />
                      Subtotal
                    </Label>
                    {isEditing ? (
                      <Input
                        type="number"
                        step="0.01"
                        value={editForm.amount}
                        onChange={(e) => setEditForm({ ...editForm, amount: e.target.value })}
                        placeholder="0.00"
                      />
                    ) : (
                      <p className="font-medium">${receipt.amount?.toFixed(2) || "—"}</p>
                    )}
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground">Tax</Label>
                    {isEditing ? (
                      <Input
                        type="number"
                        step="0.01"
                        value={editForm.tax_amount}
                        onChange={(e) => setEditForm({ ...editForm, tax_amount: e.target.value })}
                        placeholder="0.00"
                      />
                    ) : (
                      <p className="font-medium">${receipt.tax_amount?.toFixed(2) || "0.00"}</p>
                    )}
                  </div>
                </div>

                {/* Total */}
                <div className="space-y-1">
                  <Label className="text-xs text-muted-foreground font-semibold">Total Amount</Label>
                  {isEditing ? (
                    <Input
                      type="number"
                      step="0.01"
                      value={editForm.total_amount}
                      onChange={(e) => setEditForm({ ...editForm, total_amount: e.target.value })}
                      placeholder="0.00"
                      className="text-lg font-bold"
                    />
                  ) : (
                    <p className="font-bold text-lg">${receipt.total_amount?.toFixed(2) || "0.00"}</p>
                  )}
                </div>

                {/* Date */}
                <div className="space-y-1">
                  <Label className="text-xs text-muted-foreground flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    Receipt Date
                  </Label>
                  {isEditing ? (
                    <Input
                      type="date"
                      value={editForm.receipt_date}
                      onChange={(e) => setEditForm({ ...editForm, receipt_date: e.target.value })}
                    />
                  ) : (
                    <p className="font-medium">
                      {receipt.receipt_date 
                        ? format(new Date(receipt.receipt_date), "MMMM d, yyyy")
                        : "Not detected"
                      }
                    </p>
                  )}
                </div>

                {/* Payment Method */}
                <div className="space-y-1">
                  <Label className="text-xs text-muted-foreground flex items-center gap-1">
                    <CreditCard className="h-3 w-3" />
                    Payment Method
                  </Label>
                  {isEditing ? (
                    <Select
                      value={editForm.payment_method}
                      onValueChange={(val) => setEditForm({ ...editForm, payment_method: val })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select method" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="cash">Cash</SelectItem>
                        <SelectItem value="credit_card">Credit Card</SelectItem>
                        <SelectItem value="debit_card">Debit Card</SelectItem>
                        <SelectItem value="check">Check</SelectItem>
                        <SelectItem value="ach">ACH/Bank Transfer</SelectItem>
                        <SelectItem value="unknown">Unknown</SelectItem>
                      </SelectContent>
                    </Select>
                  ) : (
                    <p className="font-medium capitalize">
                      {receipt.payment_method?.replace("_", " ") || "Not specified"}
                    </p>
                  )}
                </div>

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
                    {confidence < 70 && (
                      <p className="text-xs text-amber-600">Low confidence - please verify details carefully</p>
                    )}
                  </div>
                )}

                {/* Notes */}
                <div className="space-y-1">
                  <Label className="text-xs text-muted-foreground">Notes</Label>
                  {isEditing ? (
                    <Textarea
                      value={editForm.user_notes}
                      onChange={(e) => setEditForm({ ...editForm, user_notes: e.target.value })}
                      placeholder="Add notes about this receipt..."
                      rows={2}
                    />
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      {receipt.user_notes || "No notes"}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="billing" className="mt-4">
            <div className="grid md:grid-cols-2 gap-6">
              {/* Billing Amounts */}
              <div className="space-y-4">
                <h3 className="font-semibold flex items-center gap-2">
                  <Receipt className="h-4 w-4" />
                  Billing Details
                </h3>
                
                <div className="space-y-1">
                  <Label className="text-xs text-muted-foreground">Amount Due</Label>
                  {isEditing ? (
                    <Input
                      type="number"
                      step="0.01"
                      value={editForm.amount_due}
                      onChange={(e) => setEditForm({ ...editForm, amount_due: e.target.value })}
                      placeholder="0.00"
                    />
                  ) : (
                    <p className="font-medium">${receipt.amount_due?.toFixed(2) || "—"}</p>
                  )}
                </div>

                <div className="space-y-1">
                  <Label className="text-xs text-muted-foreground">Amount Paid</Label>
                  {isEditing ? (
                    <Input
                      type="number"
                      step="0.01"
                      value={editForm.amount_paid}
                      onChange={(e) => setEditForm({ ...editForm, amount_paid: e.target.value })}
                      placeholder="0.00"
                    />
                  ) : (
                    <p className="font-medium">${receipt.amount_paid?.toFixed(2) || "—"}</p>
                  )}
                </div>

                <div className="space-y-1">
                  <Label className="text-xs text-muted-foreground">Balance Due</Label>
                  {isEditing ? (
                    <Input
                      type="number"
                      step="0.01"
                      value={editForm.balance_due}
                      onChange={(e) => setEditForm({ ...editForm, balance_due: e.target.value })}
                      placeholder="0.00"
                    />
                  ) : (
                    <p className="font-medium text-amber-600">${receipt.balance_due?.toFixed(2) || "—"}</p>
                  )}
                </div>

                <div className="space-y-1">
                  <Label className="text-xs text-muted-foreground">Due Date</Label>
                  {isEditing ? (
                    <Input
                      type="date"
                      value={editForm.due_date}
                      onChange={(e) => setEditForm({ ...editForm, due_date: e.target.value })}
                    />
                  ) : (
                    <p className="font-medium">
                      {receipt.due_date 
                        ? format(new Date(receipt.due_date), "MMMM d, yyyy")
                        : "—"
                      }
                    </p>
                  )}
                </div>

                <div className="space-y-1">
                  <Label className="text-xs text-muted-foreground">Payment Terms</Label>
                  {isEditing ? (
                    <Input
                      value={editForm.payment_terms}
                      onChange={(e) => setEditForm({ ...editForm, payment_terms: e.target.value })}
                      placeholder="e.g., Net 30, Due on receipt"
                    />
                  ) : (
                    <p className="font-medium">{receipt.payment_terms || "—"}</p>
                  )}
                </div>
              </div>

              {/* Reference Numbers */}
              <div className="space-y-4">
                <h3 className="font-semibold flex items-center gap-2">
                  <Hash className="h-4 w-4" />
                  Reference Numbers
                </h3>
                
                <div className="space-y-1">
                  <Label className="text-xs text-muted-foreground">Invoice Number</Label>
                  {isEditing ? (
                    <Input
                      value={editForm.invoice_number}
                      onChange={(e) => setEditForm({ ...editForm, invoice_number: e.target.value })}
                      placeholder="Invoice #"
                    />
                  ) : (
                    <p className="font-medium font-mono">{receipt.invoice_number || "—"}</p>
                  )}
                </div>

                <div className="space-y-1">
                  <Label className="text-xs text-muted-foreground">Account Number</Label>
                  {isEditing ? (
                    <Input
                      value={editForm.account_number}
                      onChange={(e) => setEditForm({ ...editForm, account_number: e.target.value })}
                      placeholder="Account #"
                    />
                  ) : (
                    <p className="font-medium font-mono">{receipt.account_number || "—"}</p>
                  )}
                </div>

                <div className="space-y-1">
                  <Label className="text-xs text-muted-foreground">PO Number</Label>
                  {isEditing ? (
                    <Input
                      value={editForm.po_number}
                      onChange={(e) => setEditForm({ ...editForm, po_number: e.target.value })}
                      placeholder="PO #"
                    />
                  ) : (
                    <p className="font-medium font-mono">{receipt.po_number || "—"}</p>
                  )}
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="items" className="mt-4">
            {lineItems.length > 0 ? (
              <div className="border rounded-lg overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-muted">
                    <tr>
                      <th className="px-3 py-2 text-left">Description</th>
                      <th className="px-3 py-2 text-right">Qty</th>
                      <th className="px-3 py-2 text-right">Unit Price</th>
                      <th className="px-3 py-2 text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {lineItems.map((item: any, index: number) => (
                      <tr key={index} className="border-t">
                        <td className="px-3 py-2">{item.description || "—"}</td>
                        <td className="px-3 py-2 text-right">{item.quantity || 1}</td>
                        <td className="px-3 py-2 text-right">
                          ${(item.unit_price || item.price)?.toFixed(2) || "—"}
                        </td>
                        <td className="px-3 py-2 text-right font-medium">
                          ${item.total?.toFixed(2) || ((item.quantity || 1) * (item.unit_price || item.price || 0)).toFixed(2)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <Receipt className="h-12 w-12 mx-auto mb-2 opacity-50" />
                <p>No line items detected</p>
                <p className="text-xs mt-1">Line items may not be visible in this receipt</p>
              </div>
            )}
          </TabsContent>
        </Tabs>

        <Separator className="my-4" />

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
              disabled={isVerifying || isEditing}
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
      </DialogContent>
    </Dialog>
  );
}
