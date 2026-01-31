import { useState } from "react";
import { Layout } from "@/components/Layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Bookmark, 
  Calendar, 
  CheckCircle2, 
  Clock, 
  FileText, 
  Plus, 
  Shield, 
  TrendingUp,
  AlertTriangle,
  Search,
  Edit,
  Trash2,
} from "lucide-react";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { toast } from "@/hooks/use-toast";
import { PDF_BRANDING } from "@/lib/pdfBranding";

interface TrademarkEntry {
  id: string;
  name: string;
  type: "trademark" | "servicemark" | "copyright" | "patent";
  status: "pending" | "filed" | "published" | "registered" | "expired" | "abandoned";
  filingDate: string;
  registrationNumber?: string;
  class?: string;
  description: string;
  renewalDate?: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

const statusColors: Record<string, string> = {
  pending: "bg-yellow-500/10 text-yellow-700 border-yellow-200",
  filed: "bg-blue-500/10 text-blue-700 border-blue-200",
  published: "bg-purple-500/10 text-purple-700 border-purple-200",
  registered: "bg-green-500/10 text-green-700 border-green-200",
  expired: "bg-red-500/10 text-red-700 border-red-200",
  abandoned: "bg-gray-500/10 text-gray-700 border-gray-200",
};

const statusProgress: Record<string, number> = {
  pending: 20,
  filed: 40,
  published: 60,
  registered: 100,
  expired: 0,
  abandoned: 0,
};

const defaultTrademarks: TrademarkEntry[] = [
  {
    id: "tm-1",
    name: "Compliance Compass App™",
    type: "trademark",
    status: "registered",
    filingDate: "2024-01-15",
    registrationNumber: "Pending",
    class: "Class 42",
    description: "Software as a service for compliance management",
    renewalDate: "2034-01-15",
    notes: "Primary brand trademark",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "tm-2",
    name: "I CAN'T™ Framework",
    type: "trademark",
    status: "filed",
    filingDate: "2024-03-01",
    class: "Class 41",
    description: "Educational framework for barrier assessment",
    notes: "Part of leadership methodology suite",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "tm-3",
    name: "I WILL™ Framework",
    type: "trademark",
    status: "filed",
    filingDate: "2024-03-01",
    class: "Class 41",
    description: "Educational framework for action planning",
    notes: "Part of leadership methodology suite",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "tm-4",
    name: "Bridge to Action™",
    type: "trademark",
    status: "pending",
    filingDate: "2024-04-15",
    class: "Class 41",
    description: "Methodology connecting barriers to actions",
    notes: "Connects I CAN'T to I WILL frameworks",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "tm-5",
    name: "SCALE Effect™",
    type: "trademark",
    status: "registered",
    filingDate: "2024-02-01",
    registrationNumber: "Pending",
    class: "Class 42",
    description: "Compliance assessment blueprint",
    renewalDate: "2034-02-01",
    notes: "Core assessment methodology",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "tm-6",
    name: "SERVE™ Values",
    type: "trademark",
    status: "pending",
    filingDate: "2024-05-01",
    class: "Class 41",
    description: "Leadership values framework",
    notes: "Organizational culture development",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

export function TrademarkTrackingPage() {
  const [trademarks, setTrademarks] = useLocalStorage<TrademarkEntry[]>("trademarkTracking", defaultTrademarks);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newEntry, setNewEntry] = useState<Partial<TrademarkEntry>>({
    name: "",
    type: "trademark",
    status: "pending",
    filingDate: "",
    description: "",
    notes: "",
  });

  const filteredTrademarks = trademarks.filter(tm => {
    const matchesSearch = tm.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tm.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = filterStatus === "all" || tm.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const stats = {
    total: trademarks.length,
    registered: trademarks.filter(t => t.status === "registered").length,
    pending: trademarks.filter(t => t.status === "pending" || t.status === "filed").length,
    upcomingRenewals: trademarks.filter(t => {
      if (!t.renewalDate) return false;
      const renewal = new Date(t.renewalDate);
      const now = new Date();
      const sixMonths = new Date();
      sixMonths.setMonth(now.getMonth() + 6);
      return renewal <= sixMonths;
    }).length,
  };

  const handleSave = () => {
    if (!newEntry.name || !newEntry.filingDate) {
      toast({ title: "Missing Information", description: "Please fill in required fields.", variant: "destructive" });
      return;
    }

    if (editingId) {
      setTrademarks(prev => prev.map(t => 
        t.id === editingId 
          ? { ...t, ...newEntry, updatedAt: new Date().toISOString() } as TrademarkEntry
          : t
      ));
      toast({ title: "Updated", description: "Trademark entry updated successfully." });
    } else {
      const entry: TrademarkEntry = {
        ...newEntry as TrademarkEntry,
        id: `tm-${Date.now()}`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      setTrademarks(prev => [...prev, entry]);
      toast({ title: "Added", description: "New trademark entry added." });
    }

    setNewEntry({ name: "", type: "trademark", status: "pending", filingDate: "", description: "", notes: "" });
    setEditingId(null);
    setIsDialogOpen(false);
  };

  const handleEdit = (entry: TrademarkEntry) => {
    setNewEntry(entry);
    setEditingId(entry.id);
    setIsDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    setTrademarks(prev => prev.filter(t => t.id !== id));
    toast({ title: "Deleted", description: "Trademark entry removed." });
  };

  return (
    <Layout>
      <div className="py-8 px-4">
        <div className="container mx-auto max-w-6xl">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center">
                <Bookmark className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl md:text-3xl font-display font-bold text-foreground whitespace-nowrap">
                  Trademark Tracking
                </h1>
                <p className="text-xs sm:text-sm text-muted-foreground">
                  Monitor IP registrations
                </p>
              </div>
            </div>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button className="gap-2" onClick={() => {
                  setNewEntry({ name: "", type: "trademark", status: "pending", filingDate: "", description: "", notes: "" });
                  setEditingId(null);
                }}>
                  <Plus className="h-4 w-4" />
                  Add Entry
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                  <DialogTitle>{editingId ? "Edit" : "Add"} Trademark Entry</DialogTitle>
                  <DialogDescription>
                    Track intellectual property registrations and renewals
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label>Name *</Label>
                    <Input 
                      value={newEntry.name || ""} 
                      onChange={e => setNewEntry({ ...newEntry, name: e.target.value })}
                      placeholder="e.g., My Trademark™"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Type</Label>
                      <Select value={newEntry.type} onValueChange={v => setNewEntry({ ...newEntry, type: v as any })}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="trademark">Trademark</SelectItem>
                          <SelectItem value="servicemark">Service Mark</SelectItem>
                          <SelectItem value="copyright">Copyright</SelectItem>
                          <SelectItem value="patent">Patent</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>Status</Label>
                      <Select value={newEntry.status} onValueChange={v => setNewEntry({ ...newEntry, status: v as any })}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="pending">Pending</SelectItem>
                          <SelectItem value="filed">Filed</SelectItem>
                          <SelectItem value="published">Published</SelectItem>
                          <SelectItem value="registered">Registered</SelectItem>
                          <SelectItem value="expired">Expired</SelectItem>
                          <SelectItem value="abandoned">Abandoned</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Filing Date *</Label>
                      <Input 
                        type="date"
                        value={newEntry.filingDate || ""} 
                        onChange={e => setNewEntry({ ...newEntry, filingDate: e.target.value })}
                      />
                    </div>
                    <div>
                      <Label>Class</Label>
                      <Input 
                        value={newEntry.class || ""} 
                        onChange={e => setNewEntry({ ...newEntry, class: e.target.value })}
                        placeholder="e.g., Class 42"
                      />
                    </div>
                  </div>
                  <div>
                    <Label>Description</Label>
                    <Textarea 
                      value={newEntry.description || ""} 
                      onChange={e => setNewEntry({ ...newEntry, description: e.target.value })}
                      placeholder="Brief description of the mark..."
                      rows={2}
                    />
                  </div>
                  <div>
                    <Label>Notes</Label>
                    <Textarea 
                      value={newEntry.notes || ""} 
                      onChange={e => setNewEntry({ ...newEntry, notes: e.target.value })}
                      placeholder="Additional notes..."
                      rows={2}
                    />
                  </div>
                  <Button onClick={handleSave} className="w-full">
                    {editingId ? "Update" : "Add"} Entry
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <Card>
              <CardContent className="p-4 text-center">
                <Shield className="h-8 w-8 text-primary mx-auto mb-2" />
                <div className="text-3xl font-bold text-primary">{stats.total}</div>
                <p className="text-sm text-muted-foreground">Total Entries</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <CheckCircle2 className="h-8 w-8 text-green-500 mx-auto mb-2" />
                <div className="text-3xl font-bold text-green-600">{stats.registered}</div>
                <p className="text-sm text-muted-foreground">Registered</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <Clock className="h-8 w-8 text-yellow-500 mx-auto mb-2" />
                <div className="text-3xl font-bold text-yellow-600">{stats.pending}</div>
                <p className="text-sm text-muted-foreground">In Progress</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <Calendar className="h-8 w-8 text-orange-500 mx-auto mb-2" />
                <div className="text-3xl font-bold text-orange-600">{stats.upcomingRenewals}</div>
                <p className="text-sm text-muted-foreground">Renewals Due</p>
              </CardContent>
            </Card>
          </div>

          {/* Search & Filter */}
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input 
                placeholder="Search trademarks..." 
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="filed">Filed</SelectItem>
                <SelectItem value="published">Published</SelectItem>
                <SelectItem value="registered">Registered</SelectItem>
                <SelectItem value="expired">Expired</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Trademark List */}
          <div className="space-y-4">
            {filteredTrademarks.map(trademark => (
              <Card key={trademark.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-semibold">{trademark.name}</h3>
                        <Badge variant="outline" className={statusColors[trademark.status]}>
                          {trademark.status.charAt(0).toUpperCase() + trademark.status.slice(1)}
                        </Badge>
                        <Badge variant="secondary" className="text-xs">
                          {trademark.type}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mb-3">{trademark.description}</p>
                      <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          Filed: {new Date(trademark.filingDate).toLocaleDateString()}
                        </span>
                        {trademark.class && (
                          <span className="flex items-center gap-1">
                            <FileText className="h-3 w-3" />
                            {trademark.class}
                          </span>
                        )}
                        {trademark.renewalDate && (
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            Renewal: {new Date(trademark.renewalDate).toLocaleDateString()}
                          </span>
                        )}
                      </div>
                      {trademark.notes && (
                        <p className="text-xs text-muted-foreground mt-2 italic">{trademark.notes}</p>
                      )}
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <div className="flex gap-2">
                        <Button variant="ghost" size="sm" onClick={() => handleEdit(trademark)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm" className="text-destructive" onClick={() => handleDelete(trademark.id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                      <div className="w-24">
                        <Progress value={statusProgress[trademark.status]} className="h-2" />
                        <p className="text-xs text-center text-muted-foreground mt-1">
                          {statusProgress[trademark.status]}%
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}

            {filteredTrademarks.length === 0 && (
              <Card>
                <CardContent className="py-12 text-center">
                  <Bookmark className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No trademarks found matching your criteria.</p>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Legal Notice */}
          <Card className="mt-8 bg-muted/50">
            <CardContent className="py-4">
              <p className="text-xs text-muted-foreground text-center">
                {PDF_BRANDING.trademarkNotice}
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}

export default TrademarkTrackingPage;
