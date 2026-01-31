import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Search, Edit, Building2, ExternalLink } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

export function MCOManager() {
  const { user } = useAuth();
  const [contracts, setContracts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    mco_name: "",
    contract_number: "",
    effective_date: "",
    termination_date: "",
    contact_name: "",
    contact_phone: "",
    contact_email: "",
    portal_url: "",
    provider_id: "",
    npi: "",
    notes: ""
  });

  useEffect(() => {
    if (user) fetchContracts();
  }, [user]);

  const fetchContracts = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("billing_mco_contracts")
      .select("*")
      .eq("user_id", user?.id)
      .order("mco_name");
    
    if (data) setContracts(data);
    setLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const { error } = await supabase
        .from("billing_mco_contracts")
        .insert({
          user_id: user?.id,
          ...formData,
          effective_date: formData.effective_date || null,
          termination_date: formData.termination_date || null
        });
      
      if (error) throw error;
      toast.success("MCO contract added successfully");
      setIsDialogOpen(false);
      resetForm();
      fetchContracts();
    } catch (error: any) {
      toast.error(error.message || "Failed to add contract");
    }
  };

  const resetForm = () => {
    setFormData({
      mco_name: "",
      contract_number: "",
      effective_date: "",
      termination_date: "",
      contact_name: "",
      contact_phone: "",
      contact_email: "",
      portal_url: "",
      provider_id: "",
      npi: "",
      notes: ""
    });
  };

  const ohioMCOs = [
    { name: "CareSource", portal: "https://provider.caresource.com" },
    { name: "Molina Healthcare", portal: "https://provider.molinahealthcare.com" },
    { name: "UnitedHealthcare Community Plan", portal: "https://www.uhcprovider.com" },
    { name: "Aetna Better Health", portal: "https://www.aetna.com/provider" },
    { name: "Buckeye Health Plan", portal: "https://www.buckeyehealthplan.com/providers" },
    { name: "AmeriHealth Caritas", portal: "https://www.amerihealthcaritasoh.com/provider" }
  ];

  const filteredContracts = contracts.filter((c) =>
    c.mco_name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <CardTitle>MCO Contracts</CardTitle>
          <div className="flex gap-2 w-full md:w-auto">
            <div className="relative flex-1 md:w-64">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search MCOs..."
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
                  Add MCO
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Add MCO Contract</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>MCO Name *</Label>
                      <Input
                        required
                        list="mco-list"
                        value={formData.mco_name}
                        onChange={(e) => {
                          const mco = ohioMCOs.find(m => m.name === e.target.value);
                          setFormData({ 
                            ...formData, 
                            mco_name: e.target.value,
                            portal_url: mco?.portal || formData.portal_url
                          });
                        }}
                      />
                      <datalist id="mco-list">
                        {ohioMCOs.map((mco) => (
                          <option key={mco.name} value={mco.name} />
                        ))}
                      </datalist>
                    </div>
                    <div className="space-y-2">
                      <Label>Contract Number</Label>
                      <Input
                        value={formData.contract_number}
                        onChange={(e) => setFormData({ ...formData, contract_number: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Effective Date</Label>
                      <Input
                        type="date"
                        value={formData.effective_date}
                        onChange={(e) => setFormData({ ...formData, effective_date: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Termination Date</Label>
                      <Input
                        type="date"
                        value={formData.termination_date}
                        onChange={(e) => setFormData({ ...formData, termination_date: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Provider ID</Label>
                      <Input
                        value={formData.provider_id}
                        onChange={(e) => setFormData({ ...formData, provider_id: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>NPI</Label>
                      <Input
                        value={formData.npi}
                        onChange={(e) => setFormData({ ...formData, npi: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Contact Name</Label>
                      <Input
                        value={formData.contact_name}
                        onChange={(e) => setFormData({ ...formData, contact_name: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Contact Phone</Label>
                      <Input
                        value={formData.contact_phone}
                        onChange={(e) => setFormData({ ...formData, contact_phone: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Contact Email</Label>
                      <Input
                        type="email"
                        value={formData.contact_email}
                        onChange={(e) => setFormData({ ...formData, contact_email: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Portal URL</Label>
                      <Input
                        value={formData.portal_url}
                        onChange={(e) => setFormData({ ...formData, portal_url: e.target.value })}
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
                    <Button type="submit">Add Contract</Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="text-center py-8">Loading contracts...</div>
        ) : filteredContracts.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Building2 className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No MCO contracts found.</p>
            <p className="text-sm">Add your MCO contracts to track relationships and credentials.</p>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>MCO Name</TableHead>
                <TableHead>Contract #</TableHead>
                <TableHead>Provider ID</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredContracts.map((contract) => (
                <TableRow key={contract.id}>
                  <TableCell className="font-medium">{contract.mco_name}</TableCell>
                  <TableCell>{contract.contract_number || "-"}</TableCell>
                  <TableCell>{contract.provider_id || "-"}</TableCell>
                  <TableCell>
                    <div>
                      <p className="text-sm">{contract.contact_name || "-"}</p>
                      <p className="text-xs text-muted-foreground">{contract.contact_email}</p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={contract.status === "active" ? "default" : "secondary"}>
                      {contract.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {contract.portal_url && (
                      <Button size="sm" variant="ghost" asChild>
                        <a href={contract.portal_url} target="_blank" rel="noopener noreferrer">
                          <ExternalLink className="h-4 w-4" />
                        </a>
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
  );
}
