import { useState, useEffect, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  Users, 
  Plus, 
  Search,
  Clock,
  CheckCircle2,
  AlertCircle,
  XCircle,
  FileText,
  Phone,
  Mail,
  Calendar,
  Building2,
  ArrowRight,
  Edit,
  MessageSquare,
  Bell,
  Settings,
  RefreshCw
} from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import { YouthReferralNotificationSettings } from "./YouthReferralNotificationSettings";
import { useAuth } from "@/hooks/useAuth";
import { useDemo } from "@/contexts/DemoContext";
import { DemoDataBadge } from "@/components/DemoDataBadge";
import { supabase } from "@/integrations/supabase/client";

interface Referral {
  id: string;
  youthName: string;
  youthAge: number;
  referralSource: "county_board" | "pcsa" | "community" | "self" | "hospital" | "other";
  referralSourceName: string;
  contactName: string;
  contactPhone: string;
  contactEmail: string;
  programs: string[];
  status: "pending" | "in_review" | "accepted" | "placed" | "declined" | "waitlist";
  priority: "high" | "medium" | "low";
  notes: string;
  createdAt: Date;
  updatedAt: Date;
  county: string;
}

interface ReferralNote {
  id: string;
  referralId: string;
  note: string;
  createdAt: Date;
  author: string;
}

const DEMO_REFERRALS: Referral[] = [
  {
    id: "1",
    youthName: "Marcus J.",
    youthAge: 19,
    referralSource: "pcsa",
    referralSourceName: "Franklin County Children Services",
    contactName: "Sarah Williams",
    contactPhone: "614-229-7000",
    contactEmail: "swilliams@fccs.us",
    programs: ["Bridges", "ILOH"],
    status: "in_review",
    priority: "high",
    notes: "Aging out of foster care in 30 days. Needs immediate housing.",
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
    county: "Franklin"
  },
  {
    id: "2",
    youthName: "Aaliyah T.",
    youthAge: 20,
    referralSource: "county_board",
    referralSourceName: "Cuyahoga County Board of DD",
    contactName: "Michael Chen",
    contactPhone: "216-241-8230",
    contactEmail: "mchen@cuyahogabdd.org",
    programs: ["PASSPORT", "Bridges"],
    status: "accepted",
    priority: "medium",
    notes: "DD eligible, completing transition planning with school.",
    createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
    updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    county: "Cuyahoga"
  },
  {
    id: "3",
    youthName: "Devon R.",
    youthAge: 18,
    referralSource: "community",
    referralSourceName: "Youth Homeless Shelter",
    contactName: "Lisa Johnson",
    contactPhone: "513-555-0123",
    contactEmail: "ljohnson@youthshelter.org",
    programs: ["OHTF"],
    status: "pending",
    priority: "high",
    notes: "Currently homeless, staying at emergency shelter.",
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
    updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
    county: "Hamilton"
  },
  {
    id: "4",
    youthName: "Jordan M.",
    youthAge: 21,
    referralSource: "pcsa",
    referralSourceName: "Summit County Children Services",
    contactName: "Robert Davis",
    contactPhone: "330-379-9094",
    contactEmail: "rdavis@summitcountycs.org",
    programs: ["ILOH"],
    status: "placed",
    priority: "low",
    notes: "Successfully placed. 6-month review coming up.",
    createdAt: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000),
    updatedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    county: "Summit"
  },
  {
    id: "5",
    youthName: "Kayla S.",
    youthAge: 19,
    referralSource: "hospital",
    referralSourceName: "OSU Medical Center",
    contactName: "Amanda Foster",
    contactPhone: "614-293-8000",
    contactEmail: "afoster@osumc.edu",
    programs: ["Bridges", "PASSPORT"],
    status: "waitlist",
    priority: "medium",
    notes: "Psychiatric stabilization complete, needs supported housing.",
    createdAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
    updatedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    county: "Franklin"
  }
];

const REFERRAL_SOURCES = [
  { value: "county_board", label: "County Board of DD" },
  { value: "pcsa", label: "PCSA (Children Services)" },
  { value: "community", label: "Community Partner" },
  { value: "self", label: "Self Referral" },
  { value: "hospital", label: "Hospital/Medical" },
  { value: "other", label: "Other" }
];

const STATUS_CONFIG = {
  pending: { label: "Pending Review", color: "bg-yellow-500", icon: Clock },
  in_review: { label: "In Review", color: "bg-blue-500", icon: FileText },
  accepted: { label: "Accepted", color: "bg-emerald-500", icon: CheckCircle2 },
  placed: { label: "Placed", color: "bg-primary", icon: CheckCircle2 },
  declined: { label: "Declined", color: "bg-destructive", icon: XCircle },
  waitlist: { label: "Waitlist", color: "bg-orange-500", icon: Clock }
};

const PRIORITY_CONFIG = {
  high: { label: "High Priority", color: "text-destructive bg-destructive/10" },
  medium: { label: "Medium", color: "text-amber-600 bg-amber-100" },
  low: { label: "Low", color: "text-emerald-600 bg-emerald-100" }
};

const OHIO_COUNTIES = [
  "Adams", "Allen", "Ashland", "Ashtabula", "Athens", "Auglaize", "Belmont", "Brown",
  "Butler", "Carroll", "Champaign", "Clark", "Clermont", "Clinton", "Columbiana",
  "Coshocton", "Crawford", "Cuyahoga", "Darke", "Defiance", "Delaware", "Erie",
  "Fairfield", "Fayette", "Franklin", "Fulton", "Gallia", "Geauga", "Greene",
  "Guernsey", "Hamilton", "Hancock", "Hardin", "Harrison", "Henry", "Highland",
  "Hocking", "Holmes", "Huron", "Jackson", "Jefferson", "Knox", "Lake", "Lawrence",
  "Licking", "Logan", "Lorain", "Lucas", "Madison", "Mahoning", "Marion", "Medina",
  "Meigs", "Mercer", "Miami", "Monroe", "Montgomery", "Morgan", "Morrow", "Muskingum",
  "Noble", "Ottawa", "Paulding", "Perry", "Pickaway", "Pike", "Portage", "Preble",
  "Putnam", "Richland", "Ross", "Sandusky", "Scioto", "Seneca", "Shelby", "Stark",
  "Summit", "Trumbull", "Tuscarawas", "Union", "Van Wert", "Vinton", "Warren",
  "Washington", "Wayne", "Williams", "Wood", "Wyandot"
];

export function YouthReferralTracker() {
  const { user } = useAuth();
  const { isDemoMode } = useDemo();
  const [activeTab, setActiveTab] = useState("referrals");
  const [referrals, setReferrals] = useState<Referral[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterSource, setFilterSource] = useState<string>("all");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [selectedReferral, setSelectedReferral] = useState<Referral | null>(null);

  const [newReferral, setNewReferral] = useState({
    youthName: "",
    youthAge: "",
    referralSource: "",
    referralSourceName: "",
    contactName: "",
    contactPhone: "",
    contactEmail: "",
    programs: [] as string[],
    priority: "medium",
    notes: "",
    county: ""
  });

  // Fetch referrals from database
  const fetchReferrals = useCallback(async () => {
    if (!user) {
      setReferrals(isDemoMode ? DEMO_REFERRALS : []);
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from("youth_referrals")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      
      // Map database fields to component interface
      const mappedReferrals: Referral[] = (data || []).map(r => ({
        id: r.id,
        youthName: r.youth_name,
        youthAge: r.youth_age || 18,
        referralSource: r.referral_source as Referral["referralSource"],
        referralSourceName: r.referral_source_name || "",
        contactName: r.contact_name || "",
        contactPhone: r.contact_phone || "",
        contactEmail: r.contact_email || "",
        programs: r.programs || [],
        status: r.status as Referral["status"],
        priority: r.priority as Referral["priority"],
        notes: r.notes || "",
        createdAt: new Date(r.created_at),
        updatedAt: new Date(r.updated_at),
        county: r.county
      }));
      
      setReferrals(mappedReferrals);
    } catch (err) {
      console.error("Error fetching referrals:", err);
      if (isDemoMode) {
        setReferrals(DEMO_REFERRALS);
      }
    } finally {
      setLoading(false);
    }
  }, [user, isDemoMode]);

  useEffect(() => {
    fetchReferrals();
  }, [fetchReferrals]);

  const filteredReferrals = referrals.filter(r => {
    const matchesSearch = r.youthName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.referralSourceName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.county.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === "all" || r.status === filterStatus;
    const matchesSource = filterSource === "all" || r.referralSource === filterSource;
    return matchesSearch && matchesStatus && matchesSource;
  });

  const stats = {
    total: referrals.length,
    pending: referrals.filter(r => r.status === "pending" || r.status === "in_review").length,
    placed: referrals.filter(r => r.status === "placed").length,
    highPriority: referrals.filter(r => r.priority === "high" && r.status !== "placed").length
  };

  const handleAddReferral = async () => {
    if (!newReferral.youthName || !newReferral.referralSource || !newReferral.county) {
      toast.error("Please fill in required fields");
      return;
    }

    if (!user) {
      // Demo mode - add locally
      const referral: Referral = {
        id: Date.now().toString(),
        youthName: newReferral.youthName,
        youthAge: parseInt(newReferral.youthAge) || 18,
        referralSource: newReferral.referralSource as Referral["referralSource"],
        referralSourceName: newReferral.referralSourceName,
        contactName: newReferral.contactName,
        contactPhone: newReferral.contactPhone,
        contactEmail: newReferral.contactEmail,
        programs: newReferral.programs,
        status: "pending",
        priority: newReferral.priority as Referral["priority"],
        notes: newReferral.notes,
        createdAt: new Date(),
        updatedAt: new Date(),
        county: newReferral.county
      };
      setReferrals(prev => [referral, ...prev]);
      toast.success("Referral added (demo mode)");
    } else {
      // Save to database
      try {
        const { data, error } = await supabase
          .from("youth_referrals")
          .insert({
            user_id: user.id,
            youth_name: newReferral.youthName,
            youth_age: parseInt(newReferral.youthAge) || null,
            referral_source: newReferral.referralSource,
            referral_source_name: newReferral.referralSourceName || null,
            contact_name: newReferral.contactName || null,
            contact_phone: newReferral.contactPhone || null,
            contact_email: newReferral.contactEmail || null,
            programs: newReferral.programs,
            status: "pending",
            priority: newReferral.priority,
            notes: newReferral.notes || null,
            county: newReferral.county
          })
          .select()
          .single();

        if (error) throw error;

        const newRef: Referral = {
          id: data.id,
          youthName: data.youth_name,
          youthAge: data.youth_age || 18,
          referralSource: data.referral_source as Referral["referralSource"],
          referralSourceName: data.referral_source_name || "",
          contactName: data.contact_name || "",
          contactPhone: data.contact_phone || "",
          contactEmail: data.contact_email || "",
          programs: data.programs || [],
          status: data.status as Referral["status"],
          priority: data.priority as Referral["priority"],
          notes: data.notes || "",
          createdAt: new Date(data.created_at),
          updatedAt: new Date(data.updated_at),
          county: data.county
        };

        setReferrals(prev => [newRef, ...prev]);
        toast.success("Referral added successfully");

        // Send notification
        try {
          await supabase.functions.invoke("youth-referral-notification", {
            body: {
              referralId: data.id,
              notificationType: "new_referral",
              newStatus: "pending",
              youthName: data.youth_name,
              county: data.county
            }
          });
        } catch (notifError) {
          console.error("Notification error:", notifError);
        }
      } catch (err) {
        console.error("Error adding referral:", err);
        toast.error("Failed to add referral");
        return;
      }
    }

    setIsAddDialogOpen(false);
    setNewReferral({
      youthName: "",
      youthAge: "",
      referralSource: "",
      referralSourceName: "",
      contactName: "",
      contactPhone: "",
      contactEmail: "",
      programs: [],
      priority: "medium",
      notes: "",
      county: ""
    });
  };

  const updateReferralStatus = async (id: string, status: Referral["status"]) => {
    const currentReferral = referrals.find(r => r.id === id);
    if (!currentReferral) return;

    const oldStatus = currentReferral.status;

    if (!user) {
      // Demo mode
      setReferrals(prev => prev.map(r => 
        r.id === id ? { ...r, status, updatedAt: new Date() } : r
      ));
      toast.success(`Status updated to ${STATUS_CONFIG[status].label}`);
      return;
    }

    try {
      const { error } = await supabase
        .from("youth_referrals")
        .update({ status })
        .eq("id", id);

      if (error) throw error;

      setReferrals(prev => prev.map(r => 
        r.id === id ? { ...r, status, updatedAt: new Date() } : r
      ));
      toast.success(`Status updated to ${STATUS_CONFIG[status].label}`);

      // Send notification
      try {
        const notificationType = status === "placed" ? "placement" : "status_change";
        await supabase.functions.invoke("youth-referral-notification", {
          body: {
            referralId: id,
            notificationType,
            oldStatus,
            newStatus: status,
            youthName: currentReferral.youthName,
            county: currentReferral.county
          }
        });
      } catch (notifError) {
        console.error("Notification error:", notifError);
      }
    } catch (err) {
      console.error("Error updating status:", err);
      toast.error("Failed to update status");
    }
  };

  const toggleProgram = (program: string) => {
    setNewReferral(prev => ({
      ...prev,
      programs: prev.programs.includes(program)
        ? prev.programs.filter(p => p !== program)
        : [...prev.programs, program]
    }));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div>
            <h3 className="text-xl font-semibold flex items-center gap-2">
              <Users className="h-5 w-5 text-primary" />
              Youth Referral Tracker
            </h3>
            <p className="text-sm text-muted-foreground">
              Manage referrals from County Boards, PCSAs, and community partners
            </p>
          </div>
          {isDemoMode && <DemoDataBadge />}
        </div>
        <div className="flex items-center gap-2">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => fetchReferrals()}
            className="gap-1"
          >
            <RefreshCw className="h-4 w-4" />
            Refresh
          </Button>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => setActiveTab("settings")}
            className="gap-1"
          >
            <Bell className="h-4 w-4" />
            Notifications
          </Button>
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Add Referral
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Add New Referral</DialogTitle>
              <DialogDescription>
                Enter youth and referral source information
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="youthName">Youth Name *</Label>
                  <Input 
                    id="youthName"
                    placeholder="First name and last initial"
                    value={newReferral.youthName}
                    onChange={(e) => setNewReferral(prev => ({ ...prev, youthName: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="youthAge">Age</Label>
                  <Input 
                    id="youthAge"
                    type="number"
                    placeholder="18"
                    min="16"
                    max="24"
                    value={newReferral.youthAge}
                    onChange={(e) => setNewReferral(prev => ({ ...prev, youthAge: e.target.value }))}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="referralSource">Referral Source *</Label>
                  <Select 
                    value={newReferral.referralSource}
                    onValueChange={(value) => setNewReferral(prev => ({ ...prev, referralSource: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select source" />
                    </SelectTrigger>
                    <SelectContent>
                      {REFERRAL_SOURCES.map(source => (
                        <SelectItem key={source.value} value={source.value}>
                          {source.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="county">County *</Label>
                  <Select 
                    value={newReferral.county}
                    onValueChange={(value) => setNewReferral(prev => ({ ...prev, county: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select county" />
                    </SelectTrigger>
                    <SelectContent>
                      {OHIO_COUNTIES.map(county => (
                        <SelectItem key={county} value={county}>
                          {county}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="referralSourceName">Organization Name</Label>
                <Input 
                  id="referralSourceName"
                  placeholder="e.g., Franklin County Children Services"
                  value={newReferral.referralSourceName}
                  onChange={(e) => setNewReferral(prev => ({ ...prev, referralSourceName: e.target.value }))}
                />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="contactName">Contact Name</Label>
                  <Input 
                    id="contactName"
                    placeholder="Referral contact"
                    value={newReferral.contactName}
                    onChange={(e) => setNewReferral(prev => ({ ...prev, contactName: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contactPhone">Phone</Label>
                  <Input 
                    id="contactPhone"
                    placeholder="614-555-0123"
                    value={newReferral.contactPhone}
                    onChange={(e) => setNewReferral(prev => ({ ...prev, contactPhone: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contactEmail">Email</Label>
                  <Input 
                    id="contactEmail"
                    type="email"
                    placeholder="contact@org.com"
                    value={newReferral.contactEmail}
                    onChange={(e) => setNewReferral(prev => ({ ...prev, contactEmail: e.target.value }))}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Programs of Interest</Label>
                <div className="flex flex-wrap gap-2">
                  {["Bridges", "ILOH", "OHTF", "PASSPORT"].map(program => (
                    <Badge 
                      key={program}
                      variant={newReferral.programs.includes(program) ? "default" : "outline"}
                      className="cursor-pointer"
                      onClick={() => toggleProgram(program)}
                    >
                      {program}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="priority">Priority</Label>
                <Select 
                  value={newReferral.priority}
                  onValueChange={(value) => setNewReferral(prev => ({ ...prev, priority: value }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="high">High Priority</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="low">Low</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">Notes</Label>
                <Textarea 
                  id="notes"
                  placeholder="Additional information about the referral..."
                  value={newReferral.notes}
                  onChange={(e) => setNewReferral(prev => ({ ...prev, notes: e.target.value }))}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>Cancel</Button>
              <Button onClick={handleAddReferral}>Add Referral</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="bg-primary/5 border-primary/20">
          <CardContent className="pt-4 text-center">
            <div className="text-2xl font-bold text-primary">{stats.total}</div>
            <div className="text-xs text-muted-foreground">Total Referrals</div>
          </CardContent>
        </Card>
        <Card className="bg-amber-500/10 border-amber-500/20">
          <CardContent className="pt-4 text-center">
            <div className="text-2xl font-bold text-amber-600">{stats.pending}</div>
            <div className="text-xs text-muted-foreground">Pending Review</div>
          </CardContent>
        </Card>
        <Card className="bg-emerald-500/10 border-emerald-500/20">
          <CardContent className="pt-4 text-center">
            <div className="text-2xl font-bold text-emerald-600">{stats.placed}</div>
            <div className="text-xs text-muted-foreground">Successfully Placed</div>
          </CardContent>
        </Card>
        <Card className="bg-destructive/10 border-destructive/20">
          <CardContent className="pt-4 text-center">
            <div className="text-2xl font-bold text-destructive">{stats.highPriority}</div>
            <div className="text-xs text-muted-foreground">High Priority</div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input 
                placeholder="Search by name, organization, or county..."
                className="pl-10"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                {Object.entries(STATUS_CONFIG).map(([key, config]) => (
                  <SelectItem key={key} value={key}>{config.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={filterSource} onValueChange={setFilterSource}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filter by source" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Sources</SelectItem>
                {REFERRAL_SOURCES.map(source => (
                  <SelectItem key={source.value} value={source.value}>{source.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Referrals List */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Referrals ({filteredReferrals.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[500px]">
            <div className="space-y-4">
              {filteredReferrals.map(referral => {
                const statusConfig = STATUS_CONFIG[referral.status];
                const StatusIcon = statusConfig.icon;
                const priorityConfig = PRIORITY_CONFIG[referral.priority];

                return (
                  <Card key={referral.id} className="border-l-4" style={{ borderLeftColor: `hsl(var(--${referral.priority === 'high' ? 'destructive' : referral.priority === 'medium' ? 'chart-4' : 'chart-3'}))` }}>
                    <CardContent className="pt-4">
                      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <h4 className="font-semibold">{referral.youthName}</h4>
                            <Badge variant="outline">{referral.youthAge} years old</Badge>
                            <Badge className={priorityConfig.color}>{priorityConfig.label}</Badge>
                          </div>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm mb-3">
                            <div className="flex items-center gap-2 text-muted-foreground">
                              <Building2 className="h-4 w-4" />
                              <span>{referral.referralSourceName || REFERRAL_SOURCES.find(s => s.value === referral.referralSource)?.label}</span>
                            </div>
                            <div className="flex items-center gap-2 text-muted-foreground">
                              <Calendar className="h-4 w-4" />
                              <span>{referral.county} County</span>
                            </div>
                            {referral.contactPhone && (
                              <div className="flex items-center gap-2 text-muted-foreground">
                                <Phone className="h-4 w-4" />
                                <a href={`tel:${referral.contactPhone}`} className="hover:text-primary">
                                  {referral.contactPhone}
                                </a>
                              </div>
                            )}
                            {referral.contactEmail && (
                              <div className="flex items-center gap-2 text-muted-foreground">
                                <Mail className="h-4 w-4" />
                                <a href={`mailto:${referral.contactEmail}`} className="hover:text-primary">
                                  {referral.contactEmail}
                                </a>
                              </div>
                            )}
                          </div>

                          <div className="flex flex-wrap gap-1 mb-2">
                            {referral.programs.map(program => (
                              <Badge key={program} variant="secondary" className="text-xs">
                                {program}
                              </Badge>
                            ))}
                          </div>

                          {referral.notes && (
                            <p className="text-sm text-muted-foreground italic">"{referral.notes}"</p>
                          )}

                          <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                            <span>Created: {format(referral.createdAt, "MMM d, yyyy")}</span>
                            <span>Updated: {format(referral.updatedAt, "MMM d, yyyy")}</span>
                          </div>
                        </div>

                        <div className="flex flex-col items-end gap-2">
                          <Badge className={`${statusConfig.color} text-white gap-1`}>
                            <StatusIcon className="h-3 w-3" />
                            {statusConfig.label}
                          </Badge>
                          
                          <Select 
                            value={referral.status}
                            onValueChange={(value) => updateReferralStatus(referral.id, value as Referral["status"])}
                          >
                            <SelectTrigger className="w-[140px] h-8 text-xs">
                              <SelectValue placeholder="Update status" />
                            </SelectTrigger>
                            <SelectContent>
                              {Object.entries(STATUS_CONFIG).map(([key, config]) => (
                                <SelectItem key={key} value={key} className="text-xs">
                                  {config.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          
                          <div className="flex gap-1">
                            <Button size="sm" variant="ghost" className="h-8 w-8 p-0">
                              <MessageSquare className="h-4 w-4" />
                            </Button>
                            <Button size="sm" variant="ghost" className="h-8 w-8 p-0">
                              <Edit className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}

              {filteredReferrals.length === 0 && (
                <div className="text-center py-12 text-muted-foreground">
                  <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No referrals found matching your criteria</p>
                </div>
              )}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
}
