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
import { Plus, Search, FileText, CheckCircle2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

export function ProgressNotesManager() {
  const { user } = useAuth();
  const [notes, setNotes] = useState<any[]>([]);
  const [individuals, setIndividuals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    individual_id: "",
    note_date: new Date().toISOString().split("T")[0],
    note_type: "progress",
    author_name: "",
    author_credentials: "",
    subjective: "",
    objective: "",
    assessment: "",
    plan: "",
    individual_response: "",
    next_steps: ""
  });

  useEffect(() => {
    if (user) {
      fetchNotes();
      fetchIndividuals();
    }
  }, [user]);

  const fetchNotes = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("ehr_progress_notes")
      .select("*, ehr_individuals(first_name, last_name)")
      .eq("user_id", user?.id)
      .order("note_date", { ascending: false });
    
    if (data) setNotes(data);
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
        .from("ehr_progress_notes")
        .insert({
          user_id: user?.id,
          ...formData,
          status: "draft"
        });
      
      if (error) throw error;
      toast.success("Progress note created successfully");
      setIsDialogOpen(false);
      resetForm();
      fetchNotes();
    } catch (error: any) {
      toast.error(error.message || "Failed to create note");
    }
  };

  const signNote = async (noteId: string) => {
    const { error } = await supabase
      .from("ehr_progress_notes")
      .update({
        status: "signed",
        signature_date: new Date().toISOString()
      })
      .eq("id", noteId);
    
    if (error) {
      toast.error("Failed to sign note");
    } else {
      toast.success("Note signed successfully");
      fetchNotes();
    }
  };

  const resetForm = () => {
    setFormData({
      individual_id: "",
      note_date: new Date().toISOString().split("T")[0],
      note_type: "progress",
      author_name: "",
      author_credentials: "",
      subjective: "",
      objective: "",
      assessment: "",
      plan: "",
      individual_response: "",
      next_steps: ""
    });
  };

  const noteTypes = [
    { value: "progress", label: "Progress Note" },
    { value: "incident", label: "Incident Report" },
    { value: "daily", label: "Daily Note" },
    { value: "monthly", label: "Monthly Summary" },
    { value: "quarterly", label: "Quarterly Review" }
  ];

  const filteredNotes = notes.filter((note) =>
    `${note.ehr_individuals?.first_name} ${note.ehr_individuals?.last_name}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
    note.assessment?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <CardTitle>Progress Notes</CardTitle>
          <div className="flex gap-2 w-full md:w-auto">
            <div className="relative flex-1 md:w-64">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search notes..."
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
                  New Note
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Create Progress Note (SOAP Format)</DialogTitle>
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
                      <Label>Note Date *</Label>
                      <Input
                        type="date"
                        required
                        value={formData.note_date}
                        onChange={(e) => setFormData({ ...formData, note_date: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Note Type</Label>
                      <Select value={formData.note_type} onValueChange={(v) => setFormData({ ...formData, note_type: v })}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {noteTypes.map((type) => (
                            <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Author Name *</Label>
                      <Input
                        required
                        value={formData.author_name}
                        onChange={(e) => setFormData({ ...formData, author_name: e.target.value })}
                      />
                    </div>
                    <div className="col-span-2 space-y-2">
                      <Label>Author Credentials</Label>
                      <Input
                        value={formData.author_credentials}
                        onChange={(e) => setFormData({ ...formData, author_credentials: e.target.value })}
                        placeholder="e.g., DSP, RN, QIDP"
                      />
                    </div>
                  </div>

                  <div className="border-t pt-4 mt-4">
                    <h4 className="font-medium mb-4">SOAP Documentation</h4>
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label>Subjective (S)</Label>
                        <Textarea
                          value={formData.subjective}
                          onChange={(e) => setFormData({ ...formData, subjective: e.target.value })}
                          placeholder="What the individual reported, their concerns, feelings..."
                          rows={3}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Objective (O)</Label>
                        <Textarea
                          value={formData.objective}
                          onChange={(e) => setFormData({ ...formData, objective: e.target.value })}
                          placeholder="Observable behaviors, activities completed, measurable data..."
                          rows={3}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Assessment (A)</Label>
                        <Textarea
                          value={formData.assessment}
                          onChange={(e) => setFormData({ ...formData, assessment: e.target.value })}
                          placeholder="Your professional assessment of progress toward goals..."
                          rows={3}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Plan (P)</Label>
                        <Textarea
                          value={formData.plan}
                          onChange={(e) => setFormData({ ...formData, plan: e.target.value })}
                          placeholder="Next steps, follow-up actions, modifications to care..."
                          rows={3}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Individual Response</Label>
                        <Textarea
                          value={formData.individual_response}
                          onChange={(e) => setFormData({ ...formData, individual_response: e.target.value })}
                          placeholder="How did the individual respond to interventions?"
                          rows={2}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end gap-2">
                    <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button type="submit">Save as Draft</Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="text-center py-8">Loading notes...</div>
        ) : filteredNotes.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No progress notes found.</p>
            <p className="text-sm">Document individual progress using SOAP format notes.</p>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Individual</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Author</TableHead>
                <TableHead>Assessment Summary</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredNotes.map((note) => (
                <TableRow key={note.id}>
                  <TableCell>{new Date(note.note_date).toLocaleDateString()}</TableCell>
                  <TableCell className="font-medium">
                    {note.ehr_individuals?.first_name} {note.ehr_individuals?.last_name}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{note.note_type}</Badge>
                  </TableCell>
                  <TableCell>
                    {note.author_name}
                    {note.author_credentials && (
                      <span className="text-muted-foreground">, {note.author_credentials}</span>
                    )}
                  </TableCell>
                  <TableCell className="max-w-xs truncate">
                    {note.assessment || "-"}
                  </TableCell>
                  <TableCell>
                    <Badge variant={note.status === "signed" ? "default" : "secondary"}>
                      {note.status === "signed" && <CheckCircle2 className="h-3 w-3 mr-1" />}
                      {note.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {note.status === "draft" && (
                      <Button size="sm" variant="outline" onClick={() => signNote(note.id)}>
                        Sign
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
