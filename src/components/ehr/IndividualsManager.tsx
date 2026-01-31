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
import { Plus, Search, Edit, Users, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

export function IndividualsManager() {
  const { user } = useAuth();
  const [individuals, setIndividuals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    preferred_name: "",
    date_of_birth: "",
    gender: "",
    medicaid_id: "",
    primary_physician: "",
    physician_phone: "",
    guardian_name: "",
    guardian_phone: "",
    guardian_relationship: "",
    communication_preferences: "",
    mobility_status: "",
    dietary_requirements: "",
    behavioral_considerations: ""
  });

  useEffect(() => {
    if (user) fetchIndividuals();
  }, [user]);

  const fetchIndividuals = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("ehr_individuals")
      .select("*")
      .eq("user_id", user?.id)
      .order("last_name");
    
    if (data) setIndividuals(data);
    setLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const { error } = await supabase
        .from("ehr_individuals")
        .insert({
          user_id: user?.id,
          ...formData,
          date_of_birth: formData.date_of_birth || null
        });
      
      if (error) throw error;
      toast.success("Individual added successfully");
      setIsDialogOpen(false);
      resetForm();
      fetchIndividuals();
    } catch (error: any) {
      toast.error(error.message || "Failed to add individual");
    }
  };

  const resetForm = () => {
    setFormData({
      first_name: "",
      last_name: "",
      preferred_name: "",
      date_of_birth: "",
      gender: "",
      medicaid_id: "",
      primary_physician: "",
      physician_phone: "",
      guardian_name: "",
      guardian_phone: "",
      guardian_relationship: "",
      communication_preferences: "",
      mobility_status: "",
      dietary_requirements: "",
      behavioral_considerations: ""
    });
  };

  const calculateAge = (dob: string) => {
    if (!dob) return "-";
    const birthDate = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  const filteredIndividuals = individuals.filter((ind) =>
    `${ind.first_name} ${ind.last_name}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
    ind.medicaid_id?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <CardTitle>Individuals</CardTitle>
          <div className="flex gap-2 w-full md:w-auto">
            <div className="relative flex-1 md:w-64">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search individuals..."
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
                  Add Individual
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Add New Individual</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>First Name *</Label>
                      <Input
                        required
                        value={formData.first_name}
                        onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Last Name *</Label>
                      <Input
                        required
                        value={formData.last_name}
                        onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Preferred Name</Label>
                      <Input
                        value={formData.preferred_name}
                        onChange={(e) => setFormData({ ...formData, preferred_name: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Date of Birth</Label>
                      <Input
                        type="date"
                        value={formData.date_of_birth}
                        onChange={(e) => setFormData({ ...formData, date_of_birth: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Gender</Label>
                      <Select value={formData.gender} onValueChange={(v) => setFormData({ ...formData, gender: v })}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="male">Male</SelectItem>
                          <SelectItem value="female">Female</SelectItem>
                          <SelectItem value="non-binary">Non-binary</SelectItem>
                          <SelectItem value="other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Medicaid ID</Label>
                      <Input
                        value={formData.medicaid_id}
                        onChange={(e) => setFormData({ ...formData, medicaid_id: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Primary Physician</Label>
                      <Input
                        value={formData.primary_physician}
                        onChange={(e) => setFormData({ ...formData, primary_physician: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Physician Phone</Label>
                      <Input
                        value={formData.physician_phone}
                        onChange={(e) => setFormData({ ...formData, physician_phone: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Guardian Name</Label>
                      <Input
                        value={formData.guardian_name}
                        onChange={(e) => setFormData({ ...formData, guardian_name: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Guardian Phone</Label>
                      <Input
                        value={formData.guardian_phone}
                        onChange={(e) => setFormData({ ...formData, guardian_phone: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Guardian Relationship</Label>
                      <Input
                        value={formData.guardian_relationship}
                        onChange={(e) => setFormData({ ...formData, guardian_relationship: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Mobility Status</Label>
                      <Select value={formData.mobility_status} onValueChange={(v) => setFormData({ ...formData, mobility_status: v })}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="independent">Independent</SelectItem>
                          <SelectItem value="assisted">Assisted</SelectItem>
                          <SelectItem value="wheelchair">Wheelchair</SelectItem>
                          <SelectItem value="bedridden">Bedridden</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="col-span-2 space-y-2">
                      <Label>Communication Preferences</Label>
                      <Textarea
                        value={formData.communication_preferences}
                        onChange={(e) => setFormData({ ...formData, communication_preferences: e.target.value })}
                        placeholder="How does this individual prefer to communicate?"
                      />
                    </div>
                    <div className="col-span-2 space-y-2">
                      <Label>Dietary Requirements</Label>
                      <Textarea
                        value={formData.dietary_requirements}
                        onChange={(e) => setFormData({ ...formData, dietary_requirements: e.target.value })}
                      />
                    </div>
                    <div className="col-span-2 space-y-2">
                      <Label>Behavioral Considerations</Label>
                      <Textarea
                        value={formData.behavioral_considerations}
                        onChange={(e) => setFormData({ ...formData, behavioral_considerations: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button type="submit">Add Individual</Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="text-center py-8">Loading individuals...</div>
        ) : filteredIndividuals.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No individuals found.</p>
            <p className="text-sm">Add individuals to begin documenting their care.</p>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Age</TableHead>
                <TableHead>Medicaid ID</TableHead>
                <TableHead>Guardian</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredIndividuals.map((ind) => (
                <TableRow key={ind.id}>
                  <TableCell className="font-medium">
                    {ind.first_name} {ind.last_name}
                    {ind.preferred_name && (
                      <span className="text-muted-foreground"> ({ind.preferred_name})</span>
                    )}
                  </TableCell>
                  <TableCell>{calculateAge(ind.date_of_birth)}</TableCell>
                  <TableCell>{ind.medicaid_id || "-"}</TableCell>
                  <TableCell>
                    {ind.guardian_name ? (
                      <div>
                        <p className="text-sm">{ind.guardian_name}</p>
                        <p className="text-xs text-muted-foreground">{ind.guardian_relationship}</p>
                      </div>
                    ) : "-"}
                  </TableCell>
                  <TableCell>
                    <Badge variant={ind.status === "active" ? "default" : "secondary"}>
                      {ind.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Button size="sm" variant="ghost">
                      <Edit className="h-4 w-4" />
                    </Button>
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
