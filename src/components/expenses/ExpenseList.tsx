import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  Receipt, 
  Search, 
  Filter,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Eye,
  Trash2,
  Loader2
} from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";
import { ReceiptDetailDialog } from "./ReceiptDetailDialog";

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
  // Extended invoice fields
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

export function ExpenseList() {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedReceipt, setSelectedReceipt] = useState<ExpenseReceipt | null>(null);
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);

  const { data: receipts, isLoading, refetch } = useQuery({
    queryKey: ["expense-receipts", user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      
      const { data, error } = await supabase
        .from("expense_receipts")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data as ExpenseReceipt[];
    },
    enabled: !!user?.id,
  });

  const filteredReceipts = receipts?.filter((receipt) => {
    const matchesSearch = 
      !searchQuery || 
      receipt.vendor_name?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = 
      statusFilter === "all" || 
      receipt.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: string | null, verified: boolean | null) => {
    if (verified) {
      return <Badge variant="default" className="bg-green-600"><CheckCircle2 className="h-3 w-3 mr-1" />Verified</Badge>;
    }
    switch (status) {
      case "processed":
        return <Badge variant="secondary"><Clock className="h-3 w-3 mr-1" />Pending Review</Badge>;
      case "pending":
        return <Badge variant="outline"><Clock className="h-3 w-3 mr-1" />Processing</Badge>;
      case "error":
        return <Badge variant="destructive"><AlertTriangle className="h-3 w-3 mr-1" />Error</Badge>;
      default:
        return <Badge variant="outline">{status || "Unknown"}</Badge>;
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this receipt?")) return;
    
    const { error } = await supabase
      .from("expense_receipts")
      .delete()
      .eq("id", id);

    if (error) {
      toast.error("Failed to delete receipt");
    } else {
      toast.success("Receipt deleted");
      refetch();
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!receipts?.length) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12 text-center">
          <Receipt className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-medium mb-2">No Receipts Yet</h3>
          <p className="text-muted-foreground max-w-md">
            Scan your first receipt using the webcam or upload a file to get started. 
            Your processed receipts will appear here.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by vendor..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-[180px]">
            <Filter className="h-4 w-4 mr-2" />
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="processed">Pending Review</SelectItem>
            <SelectItem value="verified">Verified</SelectItem>
            <SelectItem value="error">Error</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-4">
            <p className="text-sm text-muted-foreground">Total Receipts</p>
            <p className="text-2xl font-bold">{receipts.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <p className="text-sm text-muted-foreground">Total Amount</p>
            <p className="text-2xl font-bold">
              ${receipts.reduce((sum, r) => sum + (r.total_amount || 0), 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <p className="text-sm text-muted-foreground">Verified</p>
            <p className="text-2xl font-bold text-green-600">
              {receipts.filter(r => r.user_verified).length}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <p className="text-sm text-muted-foreground">Pending Review</p>
            <p className="text-2xl font-bold text-amber-600">
              {receipts.filter(r => !r.user_verified).length}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Table */}
      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Vendor</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredReceipts?.map((receipt) => (
              <TableRow key={receipt.id}>
                <TableCell className="font-medium">
                  {receipt.vendor_name || "Unknown Vendor"}
                </TableCell>
                <TableCell>
                  {receipt.total_amount 
                    ? `$${receipt.total_amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}`
                    : "—"
                  }
                </TableCell>
                <TableCell>
                  {receipt.receipt_date 
                    ? format(new Date(receipt.receipt_date), "MMM d, yyyy")
                    : receipt.created_at 
                      ? format(new Date(receipt.created_at), "MMM d, yyyy")
                      : "—"
                  }
                </TableCell>
                <TableCell>
                  {getStatusBadge(receipt.status, receipt.user_verified)}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      title="View details"
                      onClick={() => {
                        setSelectedReceipt(receipt);
                        setDetailDialogOpen(true);
                      }}
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      title="Delete"
                      onClick={() => handleDelete(receipt.id)}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>

      <ReceiptDetailDialog
        receipt={selectedReceipt}
        open={detailDialogOpen}
        onOpenChange={setDetailDialogOpen}
        onVerified={refetch}
      />
    </div>
  );
}
