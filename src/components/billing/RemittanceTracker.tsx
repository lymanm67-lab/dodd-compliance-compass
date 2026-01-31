import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Search, CreditCard, CheckCircle2, AlertTriangle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

export function RemittanceTracker() {
  const { user } = useAuth();
  const [remittances, setRemittances] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    remittance_number: "",
    payer_name: "",
    payment_date: "",
    payment_amount: "",
    payment_method: "eft",
    check_number: "",
    eft_trace_number: "",
    claims_paid: "",
    claims_denied: "",
    notes: ""
  });

  useEffect(() => {
    if (user) fetchRemittances();
  }, [user]);

  const fetchRemittances = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("billing_remittances")
      .select("*")
      .eq("user_id", user?.id)
      .order("payment_date", { ascending: false });
    
    if (data) setRemittances(data);
    setLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const { error } = await supabase
        .from("billing_remittances")
        .insert({
          user_id: user?.id,
          remittance_number: formData.remittance_number || `REM-${Date.now()}`,
          payer_name: formData.payer_name,
          payment_date: formData.payment_date,
          payment_amount: parseFloat(formData.payment_amount),
          payment_method: formData.payment_method,
          check_number: formData.check_number || null,
          eft_trace_number: formData.eft_trace_number || null,
          claims_paid: parseInt(formData.claims_paid) || 0,
          claims_denied: parseInt(formData.claims_denied) || 0,
          notes: formData.notes
        });
      
      if (error) throw error;
      toast.success("Remittance recorded successfully");
      setIsDialogOpen(false);
      resetForm();
      fetchRemittances();
    } catch (error: any) {
      toast.error(error.message || "Failed to record remittance");
    }
  };

  const resetForm = () => {
    setFormData({
      remittance_number: "",
      payer_name: "",
      payment_date: "",
      payment_amount: "",
      payment_method: "eft",
      check_number: "",
      eft_trace_number: "",
      claims_paid: "",
      claims_denied: "",
      notes: ""
    });
  };

  const totalReceived = remittances.reduce((sum, r) => sum + (r.payment_amount || 0), 0);

  const filteredRemittances = remittances.filter((r) =>
    r.payer_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.remittance_number?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Summary Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5" />
            Remittance Summary
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="text-center p-4 rounded-lg bg-primary/10">
              <p className="text-2xl font-bold text-primary">${totalReceived.toLocaleString()}</p>
              <p className="text-sm text-muted-foreground">Total Received</p>
            </div>
            <div className="text-center p-4 rounded-lg bg-muted">
              <p className="text-2xl font-bold">{remittances.length}</p>
              <p className="text-sm text-muted-foreground">Remittances</p>
            </div>
            <div className="text-center p-4 rounded-lg bg-muted">
              <p className="text-2xl font-bold">
                {remittances.reduce((sum, r) => sum + (r.claims_paid || 0), 0)}
              </p>
              <p className="text-sm text-muted-foreground">Claims Paid</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Remittances Table */}
      <Card>
        <CardHeader>
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <CardTitle>Remittance History</CardTitle>
            <div className="flex gap-2 w-full md:w-auto">
              <div className="relative flex-1 md:w-64">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search remittances..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9"
                />
              </div>
              <Dialog open={isDialogOpen} onOpenChange={(open) => {
                setIsDialogOpen(open);
                if (!open) resetForm();
              }}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    Record Remittance
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Record Remittance</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Payer Name *</Label>
                        <Select value={formData.payer_name} onValueChange={(v) => setFormData({ ...formData, payer_name: v })}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select payer" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Ohio Medicaid">Ohio Medicaid</SelectItem>
                            <SelectItem value="CareSource">CareSource</SelectItem>
                            <SelectItem value="Molina">Molina</SelectItem>
                            <SelectItem value="UnitedHealthcare">UnitedHealthcare</SelectItem>
                            <SelectItem value="Aetna">Aetna</SelectItem>
                            <SelectItem value="Buckeye">Buckeye</SelectItem>
                            <SelectItem value="AmeriHealth">AmeriHealth Caritas</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Payment Date *</Label>
                        <Input
                          type="date"
                          required
                          value={formData.payment_date}
                          onChange={(e) => setFormData({ ...formData, payment_date: e.target.value })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Payment Amount *</Label>
                        <Input
                          type="number"
                          step="0.01"
                          required
                          value={formData.payment_amount}
                          onChange={(e) => setFormData({ ...formData, payment_amount: e.target.value })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Payment Method</Label>
                        <Select value={formData.payment_method} onValueChange={(v) => setFormData({ ...formData, payment_method: v })}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="eft">EFT</SelectItem>
                            <SelectItem value="check">Check</SelectItem>
                            <SelectItem value="ach">ACH</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      {formData.payment_method === "check" && (
                        <div className="space-y-2">
                          <Label>Check Number</Label>
                          <Input
                            value={formData.check_number}
                            onChange={(e) => setFormData({ ...formData, check_number: e.target.value })}
                          />
                        </div>
                      )}
                      {(formData.payment_method === "eft" || formData.payment_method === "ach") && (
                        <div className="space-y-2">
                          <Label>EFT/ACH Trace Number</Label>
                          <Input
                            value={formData.eft_trace_number}
                            onChange={(e) => setFormData({ ...formData, eft_trace_number: e.target.value })}
                          />
                        </div>
                      )}
                      <div className="space-y-2">
                        <Label>Claims Paid</Label>
                        <Input
                          type="number"
                          value={formData.claims_paid}
                          onChange={(e) => setFormData({ ...formData, claims_paid: e.target.value })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Claims Denied</Label>
                        <Input
                          type="number"
                          value={formData.claims_denied}
                          onChange={(e) => setFormData({ ...formData, claims_denied: e.target.value })}
                        />
                      </div>
                      <div className="col-span-2 space-y-2">
                        <Label>Notes</Label>
                        <Textarea
                          value={formData.notes}
                          onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                        />
                      </div>
                    </div>
                    <div className="flex justify-end gap-2">
                      <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                        Cancel
                      </Button>
                      <Button type="submit">Record Remittance</Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8">Loading remittances...</div>
          ) : filteredRemittances.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No remittances recorded yet.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Payer</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Method</TableHead>
                  <TableHead>Claims Paid</TableHead>
                  <TableHead>Claims Denied</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredRemittances.map((rem) => (
                  <TableRow key={rem.id}>
                    <TableCell>{new Date(rem.payment_date).toLocaleDateString()}</TableCell>
                    <TableCell className="font-medium">{rem.payer_name}</TableCell>
                    <TableCell className="text-primary font-medium">
                      ${rem.payment_amount?.toLocaleString()}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{rem.payment_method?.toUpperCase()}</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge className="bg-primary">
                        <CheckCircle2 className="h-3 w-3 mr-1" />
                        {rem.claims_paid || 0}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {rem.claims_denied > 0 ? (
                        <Badge variant="destructive">
                          <AlertTriangle className="h-3 w-3 mr-1" />
                          {rem.claims_denied}
                        </Badge>
                      ) : (
                        <span className="text-muted-foreground">0</span>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
