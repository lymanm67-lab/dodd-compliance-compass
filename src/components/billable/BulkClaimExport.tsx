import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  Download, 
  FileSpreadsheet, 
  FileText,
  Calendar,
  CheckCircle,
  Loader2
} from "lucide-react";
import { toast } from "sonner";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { format, subDays, subMonths } from "date-fns";

interface Claim {
  id: string;
  serviceDate: string;
  submittedDate: string;
  clientName: string;
  serviceType: string;
  amount: number;
  units: number;
  status: "pending" | "paid" | "denied" | "suspended";
  denialReason?: string;
  evvMatched: boolean;
}

type DateRange = "7days" | "30days" | "90days" | "thisMonth" | "lastMonth" | "all";
type ExportFormat = "csv" | "excel";

export function BulkClaimExport() {
  const [claims] = useLocalStorage<Claim[]>("billing-claims", []);
  const [isExporting, setIsExporting] = useState(false);
  const [dateRange, setDateRange] = useState<DateRange>("30days");
  const [exportFormat, setExportFormat] = useState<ExportFormat>("csv");
  const [includeFields, setIncludeFields] = useState({
    serviceDate: true,
    submittedDate: true,
    clientName: true,
    serviceType: true,
    amount: true,
    units: true,
    status: true,
    denialReason: true,
    evvMatched: true,
  });

  const getDateRangeFilter = (range: DateRange): Date => {
    const now = new Date();
    switch (range) {
      case "7days":
        return subDays(now, 7);
      case "30days":
        return subDays(now, 30);
      case "90days":
        return subDays(now, 90);
      case "thisMonth":
        return new Date(now.getFullYear(), now.getMonth(), 1);
      case "lastMonth":
        return new Date(now.getFullYear(), now.getMonth() - 1, 1);
      case "all":
        return new Date(2000, 0, 1);
      default:
        return subDays(now, 30);
    }
  };

  const filteredClaims = claims.filter((claim) => {
    const claimDate = new Date(claim.serviceDate);
    const filterDate = getDateRangeFilter(dateRange);
    
    if (dateRange === "lastMonth") {
      const lastMonthStart = new Date(new Date().getFullYear(), new Date().getMonth() - 1, 1);
      const lastMonthEnd = new Date(new Date().getFullYear(), new Date().getMonth(), 0);
      return claimDate >= lastMonthStart && claimDate <= lastMonthEnd;
    }
    
    return claimDate >= filterDate;
  });

  const exportToCsv = (data: Claim[]) => {
    const headers: string[] = [];
    if (includeFields.serviceDate) headers.push("Service Date");
    if (includeFields.submittedDate) headers.push("Submitted Date");
    if (includeFields.clientName) headers.push("Client Name");
    if (includeFields.serviceType) headers.push("Service Type");
    if (includeFields.amount) headers.push("Amount");
    if (includeFields.units) headers.push("Units");
    if (includeFields.status) headers.push("Status");
    if (includeFields.denialReason) headers.push("Denial Reason");
    if (includeFields.evvMatched) headers.push("EVV Matched");

    const rows = data.map((claim) => {
      const row: string[] = [];
      if (includeFields.serviceDate) row.push(claim.serviceDate);
      if (includeFields.submittedDate) row.push(claim.submittedDate);
      if (includeFields.clientName) row.push(`"${claim.clientName}"`);
      if (includeFields.serviceType) row.push(`"${claim.serviceType}"`);
      if (includeFields.amount) row.push(claim.amount.toFixed(2));
      if (includeFields.units) row.push(claim.units.toString());
      if (includeFields.status) row.push(claim.status);
      if (includeFields.denialReason) row.push(`"${claim.denialReason || ''}"`);
      if (includeFields.evvMatched) row.push(claim.evvMatched ? "Yes" : "No");
      return row.join(",");
    });

    return [headers.join(","), ...rows].join("\n");
  };

  const handleExport = async () => {
    if (filteredClaims.length === 0) {
      toast.error("No claims to export for selected date range");
      return;
    }

    setIsExporting(true);
    
    try {
      // Simulate processing time
      await new Promise(resolve => setTimeout(resolve, 500));

      const csvContent = exportToCsv(filteredClaims);
      const blob = new Blob([csvContent], { type: exportFormat === "csv" ? "text/csv" : "application/vnd.ms-excel" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `claims-export-${format(new Date(), "yyyy-MM-dd")}.${exportFormat === "csv" ? "csv" : "xls"}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      toast.success(`Exported ${filteredClaims.length} claims successfully!`);
    } catch (error) {
      toast.error("Export failed. Please try again.");
    } finally {
      setIsExporting(false);
    }
  };

  const toggleField = (field: keyof typeof includeFields) => {
    setIncludeFields(prev => ({ ...prev, [field]: !prev[field] }));
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10 text-primary">
              <Download className="w-5 h-5" />
            </div>
            <div>
              <CardTitle className="text-lg">Bulk Claim Export</CardTitle>
              <CardDescription>
                Download claims data for analysis or backup
              </CardDescription>
            </div>
          </div>
          <Badge variant="secondary">
            {filteredClaims.length} claims
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Date Range & Format */}
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Date Range</Label>
            <Select value={dateRange} onValueChange={(v) => setDateRange(v as DateRange)}>
              <SelectTrigger>
                <Calendar className="w-4 h-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7days">Last 7 Days</SelectItem>
                <SelectItem value="30days">Last 30 Days</SelectItem>
                <SelectItem value="90days">Last 90 Days</SelectItem>
                <SelectItem value="thisMonth">This Month</SelectItem>
                <SelectItem value="lastMonth">Last Month</SelectItem>
                <SelectItem value="all">All Time</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Export Format</Label>
            <Select value={exportFormat} onValueChange={(v) => setExportFormat(v as ExportFormat)}>
              <SelectTrigger>
                {exportFormat === "csv" ? (
                  <FileText className="w-4 h-4 mr-2" />
                ) : (
                  <FileSpreadsheet className="w-4 h-4 mr-2" />
                )}
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="csv">
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4" />
                    CSV (.csv)
                  </div>
                </SelectItem>
                <SelectItem value="excel">
                  <div className="flex items-center gap-2">
                    <FileSpreadsheet className="w-4 h-4" />
                    Excel (.xls)
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Field Selection */}
        <div className="space-y-3">
          <Label>Include Fields</Label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {Object.entries(includeFields).map(([field, checked]) => (
              <div key={field} className="flex items-center space-x-2">
                <Checkbox 
                  id={field} 
                  checked={checked}
                  onCheckedChange={() => toggleField(field as keyof typeof includeFields)}
                />
                <label
                  htmlFor={field}
                  className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 capitalize"
                >
                  {field.replace(/([A-Z])/g, ' $1').trim()}
                </label>
              </div>
            ))}
          </div>
        </div>

        {/* Export Summary */}
        <div className="p-4 rounded-lg bg-muted/50 border">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium">Export Summary</span>
            <Badge variant="outline">
              {Object.values(includeFields).filter(Boolean).length} fields selected
            </Badge>
          </div>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-muted-foreground">Total Claims</p>
              <p className="font-semibold text-lg">{filteredClaims.length}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Total Amount</p>
              <p className="font-semibold text-lg">
                ${filteredClaims.reduce((sum, c) => sum + c.amount, 0).toLocaleString()}
              </p>
            </div>
          </div>
          <div className="mt-3 grid grid-cols-4 gap-2 text-center">
            <div className="p-2 rounded bg-green-500/10">
              <p className="text-xs text-muted-foreground">Paid</p>
              <p className="font-medium text-green-600">
                {filteredClaims.filter(c => c.status === "paid").length}
              </p>
            </div>
            <div className="p-2 rounded bg-amber-500/10">
              <p className="text-xs text-muted-foreground">Pending</p>
              <p className="font-medium text-amber-600">
                {filteredClaims.filter(c => c.status === "pending").length}
              </p>
            </div>
            <div className="p-2 rounded bg-destructive/10">
              <p className="text-xs text-muted-foreground">Denied</p>
              <p className="font-medium text-destructive">
                {filteredClaims.filter(c => c.status === "denied").length}
              </p>
            </div>
            <div className="p-2 rounded bg-orange-500/10">
              <p className="text-xs text-muted-foreground">Suspended</p>
              <p className="font-medium text-orange-600">
                {filteredClaims.filter(c => c.status === "suspended").length}
              </p>
            </div>
          </div>
        </div>

        {/* Export Button */}
        <Button 
          onClick={handleExport} 
          className="w-full gap-2"
          disabled={isExporting || filteredClaims.length === 0}
        >
          {isExporting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Exporting...
            </>
          ) : (
            <>
              <Download className="w-4 h-4" />
              Export {filteredClaims.length} Claims
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  );
}
