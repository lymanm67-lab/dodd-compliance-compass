import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  Plus,
  Send,
  Trash2,
  FileEdit,
  Ban,
  PlusCircle,
  Loader2,
  CheckCircle2,
  Clock,
  XCircle,
  AlertTriangle,
} from "lucide-react";
import { usePayrollCorrections, CorrectionType } from "@/hooks/usePayrollCorrections";
import { usePayrollConnections } from "@/hooks/usePayrollConnections";
import { format } from "date-fns";

const STATUS_CONFIG: Record<string, { label: string; icon: React.ElementType; className: string }> = {
  pending: { label: "Pending", icon: Clock, className: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400" },
  submitted: { label: "Submitted", icon: Send, className: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400" },
  applied: { label: "Applied", icon: CheckCircle2, className: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" },
  rejected: { label: "Rejected", icon: XCircle, className: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400" },
};

const TYPE_CONFIG: Record<CorrectionType, { label: string; icon: React.ElementType }> = {
  edit: { label: "Edit Hours", icon: FileEdit },
  void: { label: "Void Entry", icon: Ban },
  addition: { label: "Add Entry", icon: PlusCircle },
};

export default function PayrollCorrections() {
  const { corrections, isLoading, createCorrection, submitCorrection, deleteCorrection } = usePayrollCorrections();
  const { connections } = usePayrollConnections();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState({
    provider: "",
    employee_name: "",
    service_date: "",
    original_hours: "",
    corrected_hours: "",
    correction_type: "edit" as CorrectionType,
    reason: "",
    service_code: "",
    client_name: "",
    notes: "",
    original_entry_id: "",
  });

  const handleCreate = () => {
    createCorrection.mutate(
      {
        provider: form.provider,
        employee_name: form.employee_name,
        service_date: form.service_date,
        original_hours: parseFloat(form.original_hours),
        corrected_hours: form.correction_type !== "void" ? parseFloat(form.corrected_hours) : undefined,
        correction_type: form.correction_type,
        reason: form.reason,
        service_code: form.service_code || undefined,
        client_name: form.client_name || undefined,
        notes: form.notes || undefined,
        original_entry_id: form.original_entry_id || undefined,
      },
      {
        onSuccess: () => {
          setDialogOpen(false);
          setForm({
            provider: "", employee_name: "", service_date: "", original_hours: "",
            corrected_hours: "", correction_type: "edit", reason: "", service_code: "",
            client_name: "", notes: "", original_entry_id: "",
          });
        },
      }
    );
  };

  const connectedProviders = connections?.map((c) => c.provider) || [];

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <FileEdit className="h-5 w-5 text-primary" />
              Payroll Corrections
            </CardTitle>
            <CardDescription>
              Edit, void, or add time entries synced to your payroll provider
            </CardDescription>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm">
                <Plus className="h-4 w-4 mr-2" />
                New Correction
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>Create Payroll Correction</DialogTitle>
                <DialogDescription>
                  Submit an adjustment to a previously synced time entry
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Provider</Label>
                    <Select value={form.provider} onValueChange={(v) => setForm({ ...form, provider: v })}>
                      <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                      <SelectContent>
                        {connectedProviders.length > 0 ? (
                          connectedProviders.map((p) => (
                            <SelectItem key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</SelectItem>
                          ))
                        ) : (
                          <SelectItem value="quickbooks">QuickBooks</SelectItem>
                        )}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Correction Type</Label>
                    <Select value={form.correction_type} onValueChange={(v) => setForm({ ...form, correction_type: v as CorrectionType })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {Object.entries(TYPE_CONFIG).map(([key, cfg]) => (
                          <SelectItem key={key} value={key}>{cfg.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Employee Name</Label>
                    <Input value={form.employee_name} onChange={(e) => setForm({ ...form, employee_name: e.target.value })} placeholder="John Smith" />
                  </div>
                  <div className="space-y-2">
                    <Label>Service Date</Label>
                    <Input type="date" value={form.service_date} onChange={(e) => setForm({ ...form, service_date: e.target.value })} />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Original Hours</Label>
                    <Input type="number" step="0.25" value={form.original_hours} onChange={(e) => setForm({ ...form, original_hours: e.target.value })} placeholder="8.00" />
                  </div>
                  {form.correction_type !== "void" && (
                    <div className="space-y-2">
                      <Label>Corrected Hours</Label>
                      <Input type="number" step="0.25" value={form.corrected_hours} onChange={(e) => setForm({ ...form, corrected_hours: e.target.value })} placeholder="7.50" />
                    </div>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Service Code (optional)</Label>
                    <Input value={form.service_code} onChange={(e) => setForm({ ...form, service_code: e.target.value })} placeholder="H2015" />
                  </div>
                  <div className="space-y-2">
                    <Label>Client Name (optional)</Label>
                    <Input value={form.client_name} onChange={(e) => setForm({ ...form, client_name: e.target.value })} placeholder="Client name" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Original Entry ID (optional)</Label>
                  <Input value={form.original_entry_id} onChange={(e) => setForm({ ...form, original_entry_id: e.target.value })} placeholder="QB Time Activity ID" />
                </div>
                <div className="space-y-2">
                  <Label>Reason for Correction *</Label>
                  <Textarea value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} placeholder="Explain why this correction is needed..." rows={2} />
                </div>
                <div className="space-y-2">
                  <Label>Additional Notes (optional)</Label>
                  <Textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Any additional context..." rows={2} />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
                <Button
                  onClick={handleCreate}
                  disabled={!form.provider || !form.employee_name || !form.service_date || !form.original_hours || !form.reason || createCorrection.isPending}
                >
                  {createCorrection.isPending ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Plus className="h-4 w-4 mr-2" />}
                  Create Correction
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          </div>
        ) : !corrections?.length ? (
          <div className="text-center py-8 text-muted-foreground">
            <AlertTriangle className="h-10 w-10 mx-auto mb-3 opacity-50" />
            <p className="font-medium">No corrections yet</p>
            <p className="text-sm mt-1">Create a correction when you need to edit, void, or add a synced time entry</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Type</TableHead>
                  <TableHead>Employee</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Original</TableHead>
                  <TableHead>Corrected</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Reason</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {corrections.map((c) => {
                  const statusCfg = STATUS_CONFIG[c.status];
                  const StatusIcon = statusCfg.icon;
                  const typeCfg = TYPE_CONFIG[c.correction_type];
                  const TypeIcon = typeCfg.icon;

                  return (
                    <TableRow key={c.id}>
                      <TableCell>
                        <Badge variant="outline" className="text-xs">
                          <TypeIcon className="h-3 w-3 mr-1" />
                          {typeCfg.label}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-medium">{c.employee_name}</TableCell>
                      <TableCell>{format(new Date(c.service_date), "MMM d, yyyy")}</TableCell>
                      <TableCell>{Number(c.original_hours).toFixed(2)}h</TableCell>
                      <TableCell>
                        {c.correction_type === "void" ? (
                          <span className="text-destructive line-through">{Number(c.original_hours).toFixed(2)}h</span>
                        ) : c.corrected_hours != null ? (
                          `${Number(c.corrected_hours).toFixed(2)}h`
                        ) : "—"}
                      </TableCell>
                      <TableCell>
                        <Badge className={`${statusCfg.className} text-[10px]`}>
                          <StatusIcon className="h-3 w-3 mr-1" />
                          {statusCfg.label}
                        </Badge>
                      </TableCell>
                      <TableCell className="max-w-[200px] truncate text-sm" title={c.reason}>
                        {c.reason}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          {c.status === "pending" && (
                            <>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8"
                                onClick={() => submitCorrection.mutate(c.id)}
                                disabled={submitCorrection.isPending}
                                title="Submit to provider"
                              >
                                <Send className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-destructive"
                                onClick={() => deleteCorrection.mutate(c.id)}
                                disabled={deleteCorrection.isPending}
                                title="Delete"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
