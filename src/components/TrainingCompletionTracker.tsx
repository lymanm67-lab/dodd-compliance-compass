import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useTrainingCompletions, NewTrainingCompletion } from "@/hooks/useTrainingCompletions";
import { useDODDTrainingEvents } from "@/hooks/useDODDTrainingEvents";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { format, differenceInDays } from "date-fns";
import {
  Plus,
  GraduationCap,
  Calendar,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Heart,
  Trash2,
  FileText,
  User,
  Loader2,
  Award,
} from "lucide-react";
import { useEffect, useState as useReactState } from "react";
import { BulkTrainingImport } from "@/components/BulkTrainingImport";
import { TrainingCertificateGenerator } from "@/components/TrainingCertificateGenerator";

interface StaffMember {
  id: string;
  first_name: string;
  last_name: string;
}

export function TrainingCompletionTracker() {
  const { user } = useAuth();
  const { completions, loading, addCompletion, deleteCompletion, getExpiringCompletions, getEmpathyCompletions } = useTrainingCompletions();
  const { events } = useDODDTrainingEvents();
  
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [staffMembers, setStaffMembers] = useReactState<StaffMember[]>([]);
  const [loadingStaff, setLoadingStaff] = useReactState(false);
  const [submitting, setSubmitting] = useReactState(false);
  
  // Form state
  const [selectedStaff, setSelectedStaff] = useState("");
  const [selectedEvent, setSelectedEvent] = useState("");
  const [trainingName, setTrainingName] = useState("");
  const [completionDate, setCompletionDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const [expirationDate, setExpirationDate] = useState("");
  const [notes, setNotes] = useState("");

  // Fetch staff members
  useEffect(() => {
    const fetchStaff = async () => {
      if (!user) return;
      setLoadingStaff(true);
      try {
        const { data, error } = await supabase
          .from("staff_members")
          .select("id, first_name, last_name")
          .eq("user_id", user.id)
          .order("first_name");
        
        if (error) throw error;
        setStaffMembers(data || []);
      } catch (error) {
        console.error("Error fetching staff:", error);
      } finally {
        setLoadingStaff(false);
      }
    };
    fetchStaff();
  }, [user]);

  const handleEventSelect = (eventId: string) => {
    setSelectedEvent(eventId);
    const event = events.find((e) => e.id === eventId);
    if (event) {
      setTrainingName(event.title);
      if (event.event_date) {
        setCompletionDate(event.event_date);
      }
    }
  };

  const handleSubmit = async () => {
    if (!selectedStaff || !trainingName || !completionDate) return;
    
    setSubmitting(true);
    const newCompletion: NewTrainingCompletion = {
      staff_id: selectedStaff,
      training_event_id: selectedEvent || null,
      training_name: trainingName,
      completion_date: completionDate,
      expiration_date: expirationDate || null,
      notes: notes || null,
    };

    await addCompletion(newCompletion);
    
    // Reset form
    setSelectedStaff("");
    setSelectedEvent("");
    setTrainingName("");
    setCompletionDate(format(new Date(), "yyyy-MM-dd"));
    setExpirationDate("");
    setNotes("");
    setIsAddDialogOpen(false);
    setSubmitting(false);
  };

  const expiringCompletions = getExpiringCompletions(30);
  const empathyCompletions = getEmpathyCompletions();

  const getStatusBadge = (completion: any) => {
    if (!completion.expiration_date) {
      return <Badge variant="outline" className="bg-gray-50">No Expiration</Badge>;
    }

    const daysUntil = differenceInDays(new Date(completion.expiration_date), new Date());
    
    if (daysUntil < 0) {
      return <Badge variant="destructive">Expired</Badge>;
    } else if (daysUntil <= 7) {
      return <Badge className="bg-red-100 text-red-800 hover:bg-red-100">Expires in {daysUntil}d</Badge>;
    } else if (daysUntil <= 30) {
      return <Badge className="bg-amber-100 text-amber-800 hover:bg-amber-100">Expires in {daysUntil}d</Badge>;
    } else {
      return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Valid</Badge>;
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="py-8 flex items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <GraduationCap className="h-5 w-5 text-primary" />
              Training Completion Tracker
            </CardTitle>
            <CardDescription>
              Track staff training completions and certifications
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <BulkTrainingImport 
              staffMembers={staffMembers} 
              onImportComplete={() => window.location.reload()} 
            />
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Record Training
                </Button>
              </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Record Training Completion</DialogTitle>
                <DialogDescription>
                  Add a new training completion record for a staff member.
                </DialogDescription>
              </DialogHeader>
              
              <div className="space-y-4 mt-4">
                <div className="space-y-2">
                  <Label>Staff Member *</Label>
                  <Select value={selectedStaff} onValueChange={setSelectedStaff}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select staff member" />
                    </SelectTrigger>
                    <SelectContent>
                      {staffMembers.map((staff) => (
                        <SelectItem key={staff.id} value={staff.id}>
                          {staff.first_name} {staff.last_name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Link to DODD Training Event (Optional)</Label>
                  <Select value={selectedEvent} onValueChange={handleEventSelect}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select training event" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">Custom Training</SelectItem>
                      {events.map((event) => (
                        <SelectItem key={event.id} value={event.id}>
                          {event.is_empathy_training && "💗 "}
                          {event.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Training Name *</Label>
                  <Input
                    value={trainingName}
                    onChange={(e) => setTrainingName(e.target.value)}
                    placeholder="e.g., First Aid/CPR, Medication Administration"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Completion Date *</Label>
                    <Input
                      type="date"
                      value={completionDate}
                      onChange={(e) => setCompletionDate(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Expiration Date</Label>
                    <Input
                      type="date"
                      value={expirationDate}
                      onChange={(e) => setExpirationDate(e.target.value)}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Notes</Label>
                  <Textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Additional details or certificate info..."
                    rows={2}
                  />
                </div>

                <Button
                  onClick={handleSubmit}
                  disabled={!selectedStaff || !trainingName || !completionDate || submitting}
                  className="w-full"
                >
                  {submitting ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <CheckCircle2 className="h-4 w-4 mr-2" />
                  )}
                  Record Completion
                </Button>
              </div>
            </DialogContent>
          </Dialog>
          </div>
        </div>
      </CardHeader>

      <CardContent>
        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-4 text-center">
            <div className="text-2xl font-bold text-blue-700">{completions.length}</div>
            <div className="text-sm text-blue-600">Total Records</div>
          </div>
          <div className="bg-gradient-to-br from-pink-50 to-pink-100 rounded-lg p-4 text-center">
            <div className="text-2xl font-bold text-pink-700">{empathyCompletions.length}</div>
            <div className="text-sm text-pink-600">Empathy Training</div>
          </div>
          <div className="bg-gradient-to-br from-amber-50 to-amber-100 rounded-lg p-4 text-center">
            <div className="text-2xl font-bold text-amber-700">{expiringCompletions.length}</div>
            <div className="text-sm text-amber-600">Expiring Soon</div>
          </div>
          <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-4 text-center">
            <div className="text-2xl font-bold text-green-700">{staffMembers.length}</div>
            <div className="text-sm text-green-600">Staff Members</div>
          </div>
        </div>

        <Tabs defaultValue="all">
          <TabsList className="w-full justify-start">
            <TabsTrigger value="all">All ({completions.length})</TabsTrigger>
            <TabsTrigger value="empathy">
              <Heart className="h-3 w-3 mr-1" />
              Empathy ({empathyCompletions.length})
            </TabsTrigger>
            <TabsTrigger value="expiring">
              <AlertTriangle className="h-3 w-3 mr-1" />
              Expiring ({expiringCompletions.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="mt-4">
            <ScrollArea className="h-[400px]">
              {completions.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <GraduationCap className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No training completions recorded yet.</p>
                  <p className="text-sm">Click "Record Training" to add your first entry.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {completions.map((completion) => (
                    <div
                      key={completion.id}
                      className="border rounded-lg p-4 hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-medium">
                              {completion.training_event?.is_empathy_training && (
                                <Heart className="h-4 w-4 text-pink-500 inline mr-1" />
                              )}
                              {completion.training_name}
                            </span>
                            {getStatusBadge(completion)}
                          </div>
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <User className="h-3 w-3" />
                              {completion.staff_member?.first_name} {completion.staff_member?.last_name}
                            </span>
                            <span className="flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              {format(new Date(completion.completion_date), "MMM d, yyyy")}
                            </span>
                            {completion.expiration_date && (
                              <span className="flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                Expires: {format(new Date(completion.expiration_date), "MMM d, yyyy")}
                              </span>
                            )}
                          </div>
                          {completion.notes && (
                            <p className="text-sm text-muted-foreground mt-2 flex items-start gap-1">
                              <FileText className="h-3 w-3 mt-0.5 shrink-0" />
                              {completion.notes}
                            </p>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <TrainingCertificateGenerator
                            staffName={`${completion.staff_member?.first_name || ""} ${completion.staff_member?.last_name || ""}`}
                            trainingName={completion.training_name}
                            completionDate={completion.completion_date}
                            expirationDate={completion.expiration_date}
                          />
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => deleteCompletion(completion.id)}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>
          </TabsContent>

          <TabsContent value="empathy" className="mt-4">
            <ScrollArea className="h-[400px]">
              {empathyCompletions.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Heart className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No Empathy Initiative training recorded yet.</p>
                  <p className="text-sm">Link completions to DODD Empathy training events.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {empathyCompletions.map((completion) => (
                    <div
                      key={completion.id}
                      className="border border-pink-200 bg-pink-50/50 rounded-lg p-4"
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <Heart className="h-4 w-4 text-pink-500" />
                            <span className="font-medium">{completion.training_name}</span>
                            {getStatusBadge(completion)}
                          </div>
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <span>
                              {completion.staff_member?.first_name} {completion.staff_member?.last_name}
                            </span>
                            <span>
                              {format(new Date(completion.completion_date), "MMM d, yyyy")}
                            </span>
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-destructive hover:text-destructive"
                          onClick={() => deleteCompletion(completion.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>
          </TabsContent>

          <TabsContent value="expiring" className="mt-4">
            <ScrollArea className="h-[400px]">
              {expiringCompletions.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <CheckCircle2 className="h-12 w-12 mx-auto mb-4 text-green-500 opacity-50" />
                  <p>No training expiring in the next 30 days!</p>
                  <p className="text-sm">Great job staying current on training requirements.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {expiringCompletions.map((completion) => (
                    <div
                      key={completion.id}
                      className="border border-amber-200 bg-amber-50/50 rounded-lg p-4"
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <AlertTriangle className="h-4 w-4 text-amber-500" />
                            <span className="font-medium">{completion.training_name}</span>
                            {getStatusBadge(completion)}
                          </div>
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <span>
                              {completion.staff_member?.first_name} {completion.staff_member?.last_name}
                            </span>
                            <span>
                              Expires: {format(new Date(completion.expiration_date!), "MMM d, yyyy")}
                            </span>
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-destructive hover:text-destructive"
                          onClick={() => deleteCompletion(completion.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
