import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Checkbox } from "@/components/ui/checkbox";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Users, 
  Search, 
  RefreshCw, 
  CheckCircle, 
  PlayCircle,
  Mail,
  Download,
  Upload,
  UserPlus,
  Pencil,
  Trash2,
} from "lucide-react";
import { format, formatDistanceToNow } from "date-fns";

interface WebinarRegistration {
  id: string;
  email: string;
  name: string | null;
  webinar_id: string;
  webinar_name: string;
  registered_at: string;
  attended: boolean;
  attended_at: string | null;
  watched_replay: boolean;
  replay_watched_at: string | null;
  source: string | null;
  utm_source: string | null;
  follow_up_sent: boolean;
}

export function WebinarRegistrationTracker() {
  const [registrations, setRegistrations] = useState<WebinarRegistration[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [importing, setImporting] = useState(false);
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [addingManual, setAddingManual] = useState(false);
  const [manualForm, setManualForm] = useState({ email: "", name: "", webinar_name: "From 40 Hours to 5: How to Audit-Proof Your Ohio Agency — Live Demo", source: "manual" });
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editingReg, setEditingReg] = useState<WebinarRegistration | null>(null);
  const [editForm, setEditForm] = useState({ email: "", name: "", webinar_name: "", source: "", attended: false, watched_replay: false, follow_up_sent: false });
  const [savingEdit, setSavingEdit] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleManualAdd = async () => {
    if (!manualForm.email || !manualForm.email.includes("@")) {
      toast({ title: "Invalid email", description: "Please enter a valid email address.", variant: "destructive" });
      return;
    }
    setAddingManual(true);
    const { error } = await supabase.from("webinar_registrations").insert({
      email: manualForm.email.trim(),
      name: manualForm.name.trim() || null,
      webinar_id: "manual-entry",
      webinar_name: manualForm.webinar_name || "From 40 Hours to 5: How to Audit-Proof Your Ohio Agency — Live Demo",
      webinar_url: "",
      source: manualForm.source || "manual",
    });
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Registration added", description: `${manualForm.email} has been registered.` });
      setManualForm({ email: "", name: "", webinar_name: "From 40 Hours to 5: How to Audit-Proof Your Ohio Agency — Live Demo", source: "manual" });
      setAddDialogOpen(false);
      fetchRegistrations();
    }
    setAddingManual(false);
  };

  const openEditDialog = (reg: WebinarRegistration) => {
    setEditingReg(reg);
    setEditForm({ email: reg.email, name: reg.name || "", webinar_name: reg.webinar_name, source: reg.source || "manual", attended: reg.attended, watched_replay: reg.watched_replay, follow_up_sent: reg.follow_up_sent });
    setEditDialogOpen(true);
  };

  const handleEditSave = async () => {
    if (!editingReg || !editForm.email.includes("@")) {
      toast({ title: "Invalid email", description: "Please enter a valid email.", variant: "destructive" });
      return;
    }
    setSavingEdit(true);
    const { error } = await supabase.from("webinar_registrations").update({
      email: editForm.email.trim(),
      name: editForm.name.trim() || null,
      webinar_name: editForm.webinar_name,
      source: editForm.source || "manual",
      attended: editForm.attended,
      attended_at: editForm.attended ? (editingReg.attended ? editingReg.attended_at : new Date().toISOString()) : null,
      watched_replay: editForm.watched_replay,
      replay_watched_at: editForm.watched_replay ? (editingReg.watched_replay ? editingReg.replay_watched_at : new Date().toISOString()) : null,
      follow_up_sent: editForm.follow_up_sent,
    }).eq("id", editingReg.id);
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Updated", description: "Registration updated successfully." });
      setEditDialogOpen(false);
      setEditingReg(null);
      fetchRegistrations();
    }
    setSavingEdit(false);
  };

  const handleDelete = async (reg: WebinarRegistration) => {
    if (!confirm(`Delete registration for ${reg.email}?`)) return;
    const { error } = await supabase.from("webinar_registrations").delete().eq("id", reg.id);
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Deleted", description: `${reg.email} registration removed.` });
      fetchRegistrations();
    }
  };

  const fetchRegistrations = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("webinar_registrations")
      .select("*")
      .order("registered_at", { ascending: false })
      .limit(200);

    if (error) {
      console.error("Error fetching registrations:", error);
    } else {
      setRegistrations(data || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchRegistrations();
  }, []);

  const markAsAttended = async (ids: string[]) => {
    const { error } = await supabase
      .from("webinar_registrations")
      .update({ attended: true, attended_at: new Date().toISOString() })
      .in("id", ids);

    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Marked as attended", description: `${ids.length} registrations updated` });
      fetchRegistrations();
      setSelectedIds(new Set());
    }
  };

  const markAsReplayWatched = async (ids: string[]) => {
    const { error } = await supabase
      .from("webinar_registrations")
      .update({ watched_replay: true, replay_watched_at: new Date().toISOString() })
      .in("id", ids);

    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Marked as watched replay", description: `${ids.length} registrations updated` });
      fetchRegistrations();
      setSelectedIds(new Set());
    }
  };

  const exportNoShows = () => {
    const noShows = registrations.filter(r => !r.attended && !r.watched_replay);
    const csv = [
      "Email,Name,Webinar,Registered At,Source",
      ...noShows.map(r => 
        `${r.email},${r.name || ""},${r.webinar_name},${r.registered_at},${r.source || ""}`
      )
    ].join("\n");

    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `webinar-no-shows-${format(new Date(), "yyyy-MM-dd")}.csv`;
    a.click();
  };

  const handleBatchImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setImporting(true);
    const text = await file.text();
    const lines = text.split("\n").filter(l => l.trim());
    
    if (lines.length < 2) {
      toast({ title: "Invalid CSV", description: "CSV must have a header row and at least one data row.", variant: "destructive" });
      setImporting(false);
      return;
    }

    const headers = lines[0].split(",").map(h => h.trim().toLowerCase().replace(/"/g, ""));
    const emailIdx = headers.findIndex(h => h === "email");
    const nameIdx = headers.findIndex(h => h === "name");
    const webinarIdIdx = headers.findIndex(h => h.includes("webinar_id") || h.includes("webinar id"));
    const webinarNameIdx = headers.findIndex(h => h.includes("webinar_name") || h.includes("webinar name") || h === "webinar");

    if (emailIdx === -1) {
      toast({ title: "Missing column", description: "CSV must contain an 'email' column.", variant: "destructive" });
      setImporting(false);
      return;
    }

    const rawRows = lines.slice(1).map(line => {
      const cols = line.split(",").map(c => c.trim().replace(/^"|"$/g, ""));
      return {
        email: (cols[emailIdx] || "").toLowerCase().trim(),
        name: nameIdx >= 0 ? cols[nameIdx] || null : null,
        webinar_id: webinarIdIdx >= 0 ? cols[webinarIdIdx] || "batch-import" : "batch-import",
        webinar_name: webinarNameIdx >= 0 ? cols[webinarNameIdx] || "Imported Webinar" : "Imported Webinar",
        webinar_url: "",
        source: "csv-import",
      };
    }).filter(r => r.email && r.email.includes("@"));

    // Deduplicate within CSV
    const seen = new Set<string>();
    const deduped = rawRows.filter(r => {
      if (seen.has(r.email)) return false;
      seen.add(r.email);
      return true;
    });

    // Filter out emails already in the database
    const existingEmails = new Set(registrations.map(r => r.email.toLowerCase().trim()));
    const rows = deduped.filter(r => !existingEmails.has(r.email));
    const skipped = deduped.length - rows.length;

    if (rows.length === 0) {
      toast({ title: "No new registrations", description: `All ${deduped.length} emails already exist or are invalid.` });
      setImporting(false);
      return;
    }

    const { error } = await supabase.from("webinar_registrations").insert(rows);
    
    if (error) {
      toast({ title: "Import failed", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Import successful", description: `${rows.length} imported${skipped > 0 ? `, ${skipped} duplicates skipped` : ""}.` });
      fetchRegistrations();
    }

    setImporting(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const toggleSelect = (id: string) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedIds(newSelected);
  };

  const selectAll = () => {
    if (selectedIds.size === filteredRegistrations.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredRegistrations.map(r => r.id)));
    }
  };

  const filteredRegistrations = searchTerm
    ? registrations.filter(r => 
        r.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.webinar_name.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : registrations;

  const anyoneAttended = registrations.some(r => r.attended);
  const stats = {
    total: registrations.length,
    attended: registrations.filter(r => r.attended).length,
    replay: registrations.filter(r => r.watched_replay).length,
    pending: registrations.filter(r => !r.attended && !r.watched_replay).length,
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Stats Row */}
      <div className="grid grid-cols-4 gap-1.5 sm:gap-4">
        <Card className="min-w-0">
          <CardContent className="pt-3 sm:pt-6 px-2 sm:px-6 pb-3 sm:pb-6">
            <div className="text-base sm:text-2xl font-bold text-purple-500">{stats.total}</div>
            <div className="text-[9px] sm:text-sm text-muted-foreground truncate">Total Reg.</div>
          </CardContent>
        </Card>
        <Card className="min-w-0">
          <CardContent className="pt-3 sm:pt-6 px-2 sm:px-6 pb-3 sm:pb-6">
            <div className="text-base sm:text-2xl font-bold text-green-500">{stats.attended}</div>
            <div className="text-[9px] sm:text-sm text-muted-foreground truncate">Attended</div>
          </CardContent>
        </Card>
        <Card className="min-w-0">
          <CardContent className="pt-3 sm:pt-6 px-2 sm:px-6 pb-3 sm:pb-6">
            <div className="text-base sm:text-2xl font-bold text-blue-500">{stats.replay}</div>
            <div className="text-[9px] sm:text-sm text-muted-foreground truncate">Replay</div>
          </CardContent>
        </Card>
        <Card className="min-w-0">
          <CardContent className="pt-3 sm:pt-6 px-2 sm:px-6 pb-3 sm:pb-6">
            <div className="text-base sm:text-2xl font-bold text-orange-500">{stats.pending}</div>
            <div className="text-[9px] sm:text-sm text-muted-foreground truncate">{anyoneAttended ? "No-Shows" : "Pending"}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="flex items-center gap-2 text-sm sm:text-base">
                <Users className="h-4 w-4 sm:h-5 sm:w-5 text-purple-500" />
                Webinar Registrations
              </CardTitle>
              <CardDescription className="text-xs sm:text-sm">
                Track and manage all webinar registrants
              </CardDescription>
            </div>
            <div className="flex gap-1.5 flex-wrap">
              <input
                type="file"
                ref={fileInputRef}
                accept=".csv"
                className="hidden"
                onChange={handleBatchImport}
              />
              <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
                <DialogTrigger asChild>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button size="sm" className="h-8 text-xs">
                      <UserPlus className="h-3.5 w-3.5 lg:mr-1" />
                      <span className="hidden lg:inline">Add Registration</span>
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent className="lg:hidden"><p>Add Registration</p></TooltipContent>
                </Tooltip>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Add Registration Manually</DialogTitle>
                    <DialogDescription>Register a new attendee for a webinar.</DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 pt-2">
                    <div className="space-y-2">
                      <Label htmlFor="manual-email">Email *</Label>
                      <Input
                        id="manual-email"
                        type="email"
                        placeholder="attendee@example.com"
                        value={manualForm.email}
                        onChange={(e) => setManualForm(f => ({ ...f, email: e.target.value }))}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="manual-name">Name</Label>
                      <Input
                        id="manual-name"
                        placeholder="Full name"
                        value={manualForm.name}
                        onChange={(e) => setManualForm(f => ({ ...f, name: e.target.value }))}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="manual-webinar">Webinar Name</Label>
                      <Input
                        id="manual-webinar"
                        placeholder="Webinar name"
                        value={manualForm.webinar_name}
                        onChange={(e) => setManualForm(f => ({ ...f, webinar_name: e.target.value }))}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="manual-source">Source</Label>
                      <Select value={manualForm.source} onValueChange={(v) => setManualForm(f => ({ ...f, source: v }))}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="manual">Manual Entry</SelectItem>
                          <SelectItem value="phone">Phone</SelectItem>
                          <SelectItem value="in-person">In-Person</SelectItem>
                          <SelectItem value="referral">Referral</SelectItem>
                          <SelectItem value="social">Social Media</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <Button className="w-full" onClick={handleManualAdd} disabled={addingManual}>
                      {addingManual ? "Adding..." : "Add Registration"}
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8 text-xs"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={importing}
                  >
                    <Upload className="h-3.5 w-3.5 lg:mr-1" />
                    <span className="hidden lg:inline">{importing ? "Importing..." : "Import CSV"}</span>
                  </Button>
                </TooltipTrigger>
                <TooltipContent className="lg:hidden"><p>Import CSV</p></TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="outline" size="sm" className="h-8 text-xs" onClick={exportNoShows}>
                    <Download className="h-3.5 w-3.5 lg:mr-1" />
                    <span className="hidden lg:inline">Export No-Shows</span>
                  </Button>
                </TooltipTrigger>
                <TooltipContent className="lg:hidden"><p>Export No-Shows</p></TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="outline" size="sm" className="h-8 text-xs" onClick={fetchRegistrations}>
                    <RefreshCw className="h-3.5 w-3.5" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent><p>Refresh</p></TooltipContent>
              </Tooltip>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {/* Search and Actions */}
          <div className="flex flex-col gap-2 sm:flex-row sm:gap-4 mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search email, name, webinar..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            {selectedIds.size > 0 && (
              <div className="flex gap-1.5 flex-wrap">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button 
                      size="sm" 
                      variant="outline"
                      className="h-8 text-xs"
                      onClick={() => markAsAttended(Array.from(selectedIds))}
                    >
                      <CheckCircle className="h-3.5 w-3.5 text-green-500 sm:mr-1" />
                      <span className="hidden sm:inline">Attended ({selectedIds.size})</span>
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent className="sm:hidden"><p>Mark Attended ({selectedIds.size})</p></TooltipContent>
                </Tooltip>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button 
                      size="sm" 
                      variant="outline"
                      className="h-8 text-xs"
                      onClick={() => markAsReplayWatched(Array.from(selectedIds))}
                    >
                      <PlayCircle className="h-3.5 w-3.5 text-blue-500 sm:mr-1" />
                      <span className="hidden sm:inline">Replay ({selectedIds.size})</span>
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent className="sm:hidden"><p>Mark Replay ({selectedIds.size})</p></TooltipContent>
                </Tooltip>
              </div>
            )}
          </div>

          {loading ? (
            <div className="text-center py-8 text-muted-foreground">Loading registrations...</div>
          ) : filteredRegistrations.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Users className="h-12 w-12 mx-auto mb-4 opacity-30" />
              <p>No registrations found</p>
            </div>
          ) : (
            <ScrollArea className="h-[500px]">
              <table className="w-full">
                <thead className="sticky top-0 bg-background border-b">
                  <tr className="text-left text-xs text-muted-foreground">
                    <th className="p-2">
                      <Checkbox
                        checked={selectedIds.size === filteredRegistrations.length}
                        onCheckedChange={selectAll}
                      />
                    </th>
                    <th className="p-2">Email</th>
                    <th className="p-2 hidden md:table-cell">Webinar</th>
                    <th className="p-2 hidden sm:table-cell">Status</th>
                    <th className="p-2 text-right whitespace-nowrap">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {filteredRegistrations.map((reg) => (
                    <tr key={reg.id} className="hover:bg-muted/50">
                      <td className="p-2">
                        <Checkbox
                          checked={selectedIds.has(reg.id)}
                          onCheckedChange={() => toggleSelect(reg.id)}
                        />
                      </td>
                      <td className="p-2 max-w-[140px] sm:max-w-none">
                        <div className="font-medium text-sm truncate">{reg.email}</div>
                        {reg.name && (
                          <div className="text-xs text-muted-foreground truncate">{reg.name}</div>
                        )}
                      </td>
                      <td className="p-2 hidden md:table-cell">
                        <div className="text-sm truncate max-w-[160px]">{reg.webinar_name}</div>
                      </td>
                      <td className="p-2 hidden sm:table-cell">
                        <div className="flex flex-wrap gap-1">
                          {reg.attended && (
                            <Badge className="text-[10px] bg-green-500/10 text-green-500 border-green-500/20">
                              <CheckCircle className="h-3 w-3 sm:mr-1" />
                              <span className="hidden lg:inline">Attended</span>
                            </Badge>
                          )}
                          {reg.watched_replay && (
                            <Badge className="text-[10px] bg-blue-500/10 text-blue-500 border-blue-500/20">
                              <PlayCircle className="h-3 w-3 sm:mr-1" />
                              <span className="hidden lg:inline">Replay</span>
                            </Badge>
                          )}
                          {!reg.attended && !reg.watched_replay && (
                            <Badge variant="outline" className="text-[10px] text-orange-500">
                              Pending
                            </Badge>
                          )}
                          {reg.follow_up_sent && (
                            <Badge variant="outline" className="text-[10px]">
                              <Mail className="h-3 w-3 sm:mr-1" />
                              <span className="hidden lg:inline">Follow-up</span>
                            </Badge>
                          )}
                        </div>
                      </td>
                      <td className="p-2 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEditDialog(reg)}>
                                <Pencil className="h-3.5 w-3.5" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent><p>Edit</p></TooltipContent>
                          </Tooltip>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive hover:text-destructive" onClick={() => handleDelete(reg)}>
                                <Trash2 className="h-3.5 w-3.5" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent><p>Delete</p></TooltipContent>
                          </Tooltip>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </ScrollArea>
          )}
        </CardContent>
      </Card>

      {/* Edit Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Registration</DialogTitle>
            <DialogDescription>Update this registrant's details.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div className="space-y-2">
              <Label htmlFor="edit-email">Email *</Label>
              <Input id="edit-email" type="email" value={editForm.email} onChange={(e) => setEditForm(f => ({ ...f, email: e.target.value }))} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-name">Name</Label>
              <Input id="edit-name" value={editForm.name} onChange={(e) => setEditForm(f => ({ ...f, name: e.target.value }))} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-webinar">Webinar Name</Label>
              <Input id="edit-webinar" value={editForm.webinar_name} onChange={(e) => setEditForm(f => ({ ...f, webinar_name: e.target.value }))} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-source">Source</Label>
              <Select value={editForm.source} onValueChange={(v) => setEditForm(f => ({ ...f, source: v }))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="manual">Manual Entry</SelectItem>
                  <SelectItem value="phone">Phone</SelectItem>
                  <SelectItem value="in-person">In-Person</SelectItem>
                  <SelectItem value="referral">Referral</SelectItem>
                  <SelectItem value="social">Social Media</SelectItem>
                  <SelectItem value="csv-import">CSV Import</SelectItem>
                  <SelectItem value="direct">Direct</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-3 rounded-lg border p-3">
              <Label className="text-sm font-medium">Attendance Status</Label>
              <div className="flex items-center justify-between">
                <Label htmlFor="edit-attended" className="text-sm font-normal">Attended Live</Label>
                <Checkbox id="edit-attended" checked={editForm.attended} onCheckedChange={(v) => setEditForm(f => ({ ...f, attended: !!v }))} />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="edit-replay" className="text-sm font-normal">Watched Replay</Label>
                <Checkbox id="edit-replay" checked={editForm.watched_replay} onCheckedChange={(v) => setEditForm(f => ({ ...f, watched_replay: !!v }))} />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="edit-followup" className="text-sm font-normal">Follow-up Sent</Label>
                <Checkbox id="edit-followup" checked={editForm.follow_up_sent} onCheckedChange={(v) => setEditForm(f => ({ ...f, follow_up_sent: !!v }))} />
              </div>
            </div>
            <Button className="w-full" onClick={handleEditSave} disabled={savingEdit}>
              {savingEdit ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
