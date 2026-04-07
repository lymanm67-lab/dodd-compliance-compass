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
import { Plus, Search, Edit, Trash2, FileText, CheckCircle2, Clock, AlertTriangle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import { FieldTooltip, BILLING_TOOLTIPS } from "@/components/billing/FieldTooltip";

export function ClaimsManager() {
  const { user } = useAuth();
  const [claims, setClaims] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    claim_number: "",
    service_date_start: "",
    service_date_end: "",
    service_code: "",
    service_description: "",
    units: "",
    unit_rate: "",
    mco_name: "",
    payer_type: "medicaid",
    notes: ""
  });

  useEffect(() => {
    if (user) fetchClaims();
  }, [user]);

  const fetchClaims = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("billing_claims")
      .select("*")
      .eq("user_id", user?.id)
      .order("created_at", { ascending: false });
    
    if (data) setClaims(data);
    setLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const units = parseFloat(formData.units);
    const unitRate = parseFloat(formData.unit_rate);
    const billedAmount = units * unitRate;
    
    try {
      const { error } = await supabase
        .from("billing_claims")
        .insert({
          user_id: user?.id,
          claim_number: formData.claim_number || `CLM-${Date.now()}`,
          service_date_start: formData.service_date_start,
          service_date_end: formData.service_date_end,
          service_code: formData.service_code,
          service_description: formData.service_description,
          units,
          unit_rate: unitRate,
          billed_amount: billedAmount,
          mco_name: formData.mco_name,
          payer_type: formData.payer_type,
          notes: formData.notes,
          status: "draft"
        });
      
      if (error) throw error;
      toast.success("Claim created successfully");
      setIsDialogOpen(false);
      resetForm();
      fetchClaims();
    } catch (error: any) {
      toast.error(error.message || "Failed to create claim");
    }
  };

  const resetForm = () => {
    setFormData({
      claim_number: "",
      service_date_start: "",
      service_date_end: "",
      service_code: "",
      service_description: "",
      units: "",
      unit_rate: "",
      mco_name: "",
      payer_type: "medicaid",
      notes: ""
    });
  };

  const updateClaimStatus = async (id: string, status: string) => {
    const updates: any = { status };
    if (status === "submitted") {
      updates.submission_date = new Date().toISOString().split("T")[0];
    }
    
    const { error } = await supabase
      .from("billing_claims")
      .update(updates)
      .eq("id", id);
    
    if (error) {
      toast.error("Failed to update claim");
    } else {
      toast.success(`Claim marked as ${status}`);
      fetchClaims();
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "paid":
        return <Badge className="bg-primary"><CheckCircle2 className="h-3 w-3 mr-1" />Paid</Badge>;
      case "submitted":
        return <Badge variant="secondary"><Clock className="h-3 w-3 mr-1" />Submitted</Badge>;
      case "denied":
        return <Badge variant="destructive"><AlertTriangle className="h-3 w-3 mr-1" />Denied</Badge>;
      case "draft":
        return <Badge variant="outline"><FileText className="h-3 w-3 mr-1" />Draft</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const serviceCodes = [
    { code: "T2021", description: "Day Habilitation" },
    { code: "T2022", description: "Day Habilitation per diem" },
    { code: "S5125", description: "Attendant Care" },
    { code: "S5150", description: "Respite Care" },
    { code: "T2020", description: "Residential Habilitation" },
    { code: "T2003", description: "Non-Medical Transportation" },
    { code: "H2014", description: "Supported Employment" }
  ];

  const filteredClaims = claims.filter((claim) =>
    claim.claim_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    claim.service_code?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <CardTitle>Claims Management</CardTitle>
          <div className="flex gap-2 w-full md:w-auto">
            <div className="relative flex-1 md:w-64">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search claims..."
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
                  New Claim
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Create New Claim</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Claim Number <FieldTooltip content={BILLING_TOOLTIPS.claimNumber} /></Label>
                      <Input
                        value={formData.claim_number}
                        onChange={(e) => setFormData({ ...formData, claim_number: e.target.value })}
                        placeholder="Auto-generated if blank"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Payer Type <FieldTooltip content={BILLING_TOOLTIPS.payerType} /></Label>
                      <Select value={formData.payer_type} onValueChange={(v) => setFormData({ ...formData, payer_type: v })}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="medicaid">Medicaid</SelectItem>
                          <SelectItem value="mco">MCO</SelectItem>
                          <SelectItem value="private">Private Pay</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Service Start Date *</Label>
                      <Input
                        type="date"
                        required
                        value={formData.service_date_start}
                        onChange={(e) => setFormData({ ...formData, service_date_start: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Service End Date *</Label>
                      <Input
                        type="date"
                        required
                        value={formData.service_date_end}
                        onChange={(e) => setFormData({ ...formData, service_date_end: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Service Code * <FieldTooltip content={BILLING_TOOLTIPS.serviceCode} /></Label>
                      <Select value={formData.service_code} onValueChange={(v) => {
                        const service = serviceCodes.find(s => s.code === v);
                        setFormData({ 
                          ...formData, 
                          service_code: v,
                          service_description: service?.description || ""
                        });
                      }}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select code" />
                        </SelectTrigger>
                        <SelectContent>
                          {serviceCodes.map((s) => (
                            <SelectItem key={s.code} value={s.code}>
                              {s.code} - {s.description}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>MCO Name <FieldTooltip content={BILLING_TOOLTIPS.mcoName} /></Label>
                      <Select value={formData.mco_name} onValueChange={(v) => setFormData({ ...formData, mco_name: v })}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select MCO" />
                        </SelectTrigger>
                        <SelectContent>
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
                      <Label>Units * <FieldTooltip content={BILLING_TOOLTIPS.units} /></Label>
                      <Input
                        type="number"
                        step="0.25"
                        required
                        value={formData.units}
                        onChange={(e) => setFormData({ ...formData, units: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Unit Rate ($) * <FieldTooltip content={BILLING_TOOLTIPS.unitRate} /></Label>
                      <Input
                        type="number"
                        step="0.01"
                        required
                        value={formData.unit_rate}
                        onChange={(e) => setFormData({ ...formData, unit_rate: e.target.value })}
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
                    <Button type="submit">Create Claim</Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="text-center py-8">Loading claims...</div>
        ) : filteredClaims.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            No claims found. Create your first claim to get started.
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Claim #</TableHead>
                <TableHead>Service</TableHead>
                <TableHead>Dates</TableHead>
                <TableHead>Billed</TableHead>
                <TableHead>Paid</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredClaims.map((claim) => (
                <TableRow key={claim.id}>
                  <TableCell className="font-medium">{claim.claim_number}</TableCell>
                  <TableCell>
                    <div>
                      <p>{claim.service_code}</p>
                      <p className="text-xs text-muted-foreground">{claim.service_description}</p>
                    </div>
                  </TableCell>
                  <TableCell>
                    {claim.service_date_start} - {claim.service_date_end}
                  </TableCell>
                  <TableCell>${claim.billed_amount?.toLocaleString()}</TableCell>
                  <TableCell>${claim.paid_amount?.toLocaleString() || "0"}</TableCell>
                  <TableCell>{getStatusBadge(claim.status)}</TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      {claim.status === "draft" && (
                        <Button size="sm" variant="outline" onClick={() => updateClaimStatus(claim.id, "submitted")}>
                          Submit
                        </Button>
                      )}
                      {claim.status === "submitted" && (
                        <Button size="sm" variant="outline" onClick={() => updateClaimStatus(claim.id, "paid")}>
                          Mark Paid
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}
