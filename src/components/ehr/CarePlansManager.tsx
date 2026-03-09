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
import { Plus, Search, ClipboardList, Target, CheckCircle2, PenLine } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import { SignatureCapture } from "./SignatureCapture";

export function CarePlansManager() {
  const { user } = useAuth();
  const [carePlans, setCarePlans] = useState<any[]>([]);
  const [individuals, setIndividuals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [signatureDialogPlan, setSignatureDialogPlan] = useState<any | null>(null);
  const [signatures, setSignatures] = useState<Record<string, { signerName: string; timestamp: string }>>({});
  const [formData, setFormData] = useState({
    individual_id: "",
    plan_type: "",
    plan_name: "",
    effective_date: "",
    review_date: "",
    frequency: "",
    notes: ""
  });

  useEffect(() => {
    if (user) {
      fetchCarePlans();
      fetchIndividuals();
    }
  }, [user]);

  const fetchCarePlans = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("ehr_care_plans")
      .select("*, ehr_individuals(first_name, last_name)")
      .eq("user_id", user?.id)
      .order("created_at", { ascending: false });
    
    if (data) setCarePlans(data);
    setLoading(false);
  };

  const fetchIndividuals = async () => {
    const { data } = await supabase
      .from("ehr_individuals")
      .select("id, first_name, last_name")
      .eq("user_id", user?.id)
      .eq("status", "active");
    
    if (data) setIndividuals(data);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const { error } = await supabase
        .from("ehr_care_plans")
        .insert({
          user_id: user?.id,
          individual_id: formData.individual_id,
          plan_type: formData.plan_type,
          plan_name: formData.plan_name,
          effective_date: formData.effective_date,
          review_date: formData.review_date || null,
          frequency: formData.frequency,
          notes: formData.notes,
          status: "active"
        });
      
      if (error) throw error;
      toast.success("Care plan created successfully");
      setIsDialogOpen(false);
      resetForm();
      fetchCarePlans();
    } catch (error: any) {
      toast.error(error.message || "Failed to create care plan");
    }
  };

  const resetForm = () => {
    setFormData({
      individual_id: "",
      plan_type: "",
      plan_name: "",
      effective_date: "",
      review_date: "",
      frequency: "",
      notes: ""
    });
  };

  const planTypes = [
    "Individual Service Plan (ISP)",
    "Behavior Support Plan",
    "Health Care Plan",
    "Crisis Prevention Plan",
    "Transition Plan",
    "Employment Plan",
    "Residential Plan"
  ];

  const filteredPlans = carePlans.filter((plan) =>
    plan.plan_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    `${plan.ehr_individuals?.first_name} ${plan.ehr_individuals?.last_name}`.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <>
    <Card>
      <CardHeader>
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <CardTitle>Care Plans</CardTitle>
          <div className="flex gap-2 w-full md:w-auto">
            <div className="relative flex-1 md:w-64">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search care plans..."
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
                  New Care Plan
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Create New Care Plan</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Individual *</Label>
                      <Select value={formData.individual_id} onValueChange={(v) => setFormData({ ...formData, individual_id: v })}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select individual" />
                        </SelectTrigger>
                        <SelectContent>
                          {individuals.map((ind) => (
                            <SelectItem key={ind.id} value={ind.id}>
                              {ind.first_name} {ind.last_name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Plan Type *</Label>
                      <Select value={formData.plan_type} onValueChange={(v) => setFormData({ ...formData, plan_type: v })}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select type" />
                        </SelectTrigger>
                        <SelectContent>
                          {planTypes.map((type) => (
                            <SelectItem key={type} value={type}>{type}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="col-span-2 space-y-2">
                      <Label>Plan Name *</Label>
                      <Input
                        required
                        value={formData.plan_name}
                        onChange={(e) => setFormData({ ...formData, plan_name: e.target.value })}
                        placeholder="e.g., 2024 ISP - Community Integration Goals"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Effective Date *</Label>
                      <Input
                        type="date"
                        required
                        value={formData.effective_date}
                        onChange={(e) => setFormData({ ...formData, effective_date: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Review Date</Label>
                      <Input
                        type="date"
                        value={formData.review_date}
                        onChange={(e) => setFormData({ ...formData, review_date: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Service Frequency</Label>
                      <Select value={formData.frequency} onValueChange={(v) => setFormData({ ...formData, frequency: v })}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select frequency" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="daily">Daily</SelectItem>
                          <SelectItem value="weekly">Weekly</SelectItem>
                          <SelectItem value="bi-weekly">Bi-weekly</SelectItem>
                          <SelectItem value="monthly">Monthly</SelectItem>
                          <SelectItem value="as-needed">As Needed</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="col-span-2 space-y-2">
                      <Label>Notes</Label>
                      <Textarea
                        value={formData.notes}
                        onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                        placeholder="Additional notes about this care plan..."
                      />
                    </div>
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button type="submit">Create Care Plan</Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="text-center py-8">Loading care plans...</div>
        ) : filteredPlans.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <ClipboardList className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No care plans found.</p>
            <p className="text-sm">Create care plans to document individual goals and interventions.</p>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Individual</TableHead>
                <TableHead>Plan Name</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Effective</TableHead>
                <TableHead>Review Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Signature</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredPlans.map((plan) => (
                <TableRow key={plan.id}>
                  <TableCell className="font-medium">
                    {plan.ehr_individuals?.first_name} {plan.ehr_individuals?.last_name}
                  </TableCell>
                  <TableCell>{plan.plan_name}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{plan.plan_type}</Badge>
                  </TableCell>
                  <TableCell>{new Date(plan.effective_date).toLocaleDateString()}</TableCell>
                  <TableCell>
                    {plan.review_date ? new Date(plan.review_date).toLocaleDateString() : "-"}
                  </TableCell>
                  <TableCell>
                    <Badge variant={plan.status === "active" ? "default" : "secondary"}>
                      {plan.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {signatures[plan.id] ? (
                      <Badge variant="default" className="bg-green-600 gap-1">
                        <CheckCircle2 className="h-3 w-3" />Signed
                      </Badge>
                    ) : (
                      <Button size="sm" variant="outline" onClick={() => setSignatureDialogPlan(plan)}>
                        <PenLine className="h-3 w-3 mr-1" />Sign
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>

    {/* E-Signature Dialog */}
    <Dialog open={!!signatureDialogPlan} onOpenChange={(open) => !open && setSignatureDialogPlan(null)}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>Sign Care Plan: {signatureDialogPlan?.plan_name}</DialogTitle>
        </DialogHeader>
        <SignatureCapture
          signerRole="Care Plan Authorizer"
          onSign={(sig) => {
            setSignatures((prev) => ({ ...prev, [signatureDialogPlan!.id]: sig }));
            toast.success("Care plan signed and authorized successfully");
            setSignatureDialogPlan(null);
          }}
          onCancel={() => setSignatureDialogPlan(null)}
        />
      </DialogContent>
    </Dialog>
    </>
  );
}
