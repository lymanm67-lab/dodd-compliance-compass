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
import { Plus, Search, Activity, FileHeart } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

export function AssessmentsManager() {
  const { user } = useAuth();
  const [assessments, setAssessments] = useState<any[]>([]);
  const [individuals, setIndividuals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    individual_id: "",
    assessment_type: "",
    assessment_name: "",
    assessment_date: new Date().toISOString().split("T")[0],
    assessor_name: "",
    assessor_credentials: "",
    findings: "",
    recommendations: "",
    next_assessment_date: ""
  });

  useEffect(() => {
    if (user) {
      fetchAssessments();
      fetchIndividuals();
    }
  }, [user]);

  const fetchAssessments = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("ehr_assessments")
      .select("*, ehr_individuals(first_name, last_name)")
      .eq("user_id", user?.id)
      .order("assessment_date", { ascending: false });
    
    if (data) setAssessments(data);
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
        .from("ehr_assessments")
        .insert({
          user_id: user?.id,
          ...formData,
          next_assessment_date: formData.next_assessment_date || null,
          status: "completed"
        });
      
      if (error) throw error;
      toast.success("Assessment recorded successfully");
      setIsDialogOpen(false);
      resetForm();
      fetchAssessments();
    } catch (error: any) {
      toast.error(error.message || "Failed to record assessment");
    }
  };

  const resetForm = () => {
    setFormData({
      individual_id: "",
      assessment_type: "",
      assessment_name: "",
      assessment_date: new Date().toISOString().split("T")[0],
      assessor_name: "",
      assessor_credentials: "",
      findings: "",
      recommendations: "",
      next_assessment_date: ""
    });
  };

  const assessmentTypes = [
    { value: "functional", label: "Functional Assessment" },
    { value: "behavioral", label: "Behavioral Assessment" },
    { value: "health", label: "Health Assessment" },
    { value: "risk", label: "Risk Assessment" },
    { value: "vocational", label: "Vocational Assessment" },
    { value: "skills", label: "Skills Assessment" },
    { value: "annual", label: "Annual Review" },
    { value: "intake", label: "Intake Assessment" }
  ];

  const filteredAssessments = assessments.filter((a) =>
    a.assessment_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    `${a.ehr_individuals?.first_name} ${a.ehr_individuals?.last_name}`.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <CardTitle>Assessments</CardTitle>
          <div className="flex gap-2 w-full md:w-auto">
            <div className="relative flex-1 md:w-64">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search assessments..."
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
                  New Assessment
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Record Assessment</DialogTitle>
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
                      <Label>Assessment Type *</Label>
                      <Select value={formData.assessment_type} onValueChange={(v) => setFormData({ ...formData, assessment_type: v })}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select type" />
                        </SelectTrigger>
                        <SelectContent>
                          {assessmentTypes.map((type) => (
                            <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="col-span-2 space-y-2">
                      <Label>Assessment Name *</Label>
                      <Input
                        required
                        value={formData.assessment_name}
                        onChange={(e) => setFormData({ ...formData, assessment_name: e.target.value })}
                        placeholder="e.g., Q1 2024 Functional Assessment"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Assessment Date *</Label>
                      <Input
                        type="date"
                        required
                        value={formData.assessment_date}
                        onChange={(e) => setFormData({ ...formData, assessment_date: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Next Assessment Date</Label>
                      <Input
                        type="date"
                        value={formData.next_assessment_date}
                        onChange={(e) => setFormData({ ...formData, next_assessment_date: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Assessor Name *</Label>
                      <Input
                        required
                        value={formData.assessor_name}
                        onChange={(e) => setFormData({ ...formData, assessor_name: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Assessor Credentials</Label>
                      <Input
                        value={formData.assessor_credentials}
                        onChange={(e) => setFormData({ ...formData, assessor_credentials: e.target.value })}
                        placeholder="e.g., QIDP, LCSW, RN"
                      />
                    </div>
                    <div className="col-span-2 space-y-2">
                      <Label>Findings</Label>
                      <Textarea
                        value={formData.findings}
                        onChange={(e) => setFormData({ ...formData, findings: e.target.value })}
                        placeholder="Document key findings from the assessment..."
                        rows={4}
                      />
                    </div>
                    <div className="col-span-2 space-y-2">
                      <Label>Recommendations</Label>
                      <Textarea
                        value={formData.recommendations}
                        onChange={(e) => setFormData({ ...formData, recommendations: e.target.value })}
                        placeholder="Recommendations based on assessment findings..."
                        rows={4}
                      />
                    </div>
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button type="submit">Save Assessment</Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="text-center py-8">Loading assessments...</div>
        ) : filteredAssessments.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Activity className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No assessments found.</p>
            <p className="text-sm">Record assessments to track individual progress and needs.</p>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Individual</TableHead>
                <TableHead>Assessment</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Assessor</TableHead>
                <TableHead>Next Due</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredAssessments.map((assessment) => (
                <TableRow key={assessment.id}>
                  <TableCell>{new Date(assessment.assessment_date).toLocaleDateString()}</TableCell>
                  <TableCell className="font-medium">
                    {assessment.ehr_individuals?.first_name} {assessment.ehr_individuals?.last_name}
                  </TableCell>
                  <TableCell>{assessment.assessment_name}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{assessment.assessment_type}</Badge>
                  </TableCell>
                  <TableCell>
                    {assessment.assessor_name}
                    {assessment.assessor_credentials && (
                      <span className="text-muted-foreground">, {assessment.assessor_credentials}</span>
                    )}
                  </TableCell>
                  <TableCell>
                    {assessment.next_assessment_date 
                      ? new Date(assessment.next_assessment_date).toLocaleDateString()
                      : "-"
                    }
                  </TableCell>
                  <TableCell>
                    <Badge variant={assessment.status === "completed" ? "default" : "secondary"}>
                      {assessment.status}
                    </Badge>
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
