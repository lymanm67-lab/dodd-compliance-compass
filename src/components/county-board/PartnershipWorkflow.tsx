import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "sonner";
import {
  Handshake,
  Send,
  Clock,
  CheckCircle2,
  FileText,
  ArrowRight,
  Building2,
  Mail,
  Phone,
  AlertCircle,
} from "lucide-react";

type RequestStatus = "draft" | "submitted" | "under_review" | "approved" | "rejected";

interface PartnershipRequest {
  id: string;
  countyBoard: string;
  contactName: string;
  contactEmail: string;
  agencyName: string;
  servicesOffered: string[];
  coverLetter: string;
  status: RequestStatus;
  submittedAt: string;
  lastUpdated: string;
}

const DEMO_REQUESTS: PartnershipRequest[] = [
  {
    id: "pr-001",
    countyBoard: "Franklin County Board of DD",
    contactName: "Jed Morison",
    contactEmail: "contact@fcbdd.org",
    agencyName: "My Agency",
    servicesOffered: ["Homemaker/Personal Care", "Adult Day Support"],
    coverLetter: "We are a certified DODD provider seeking to partner with Franklin County...",
    status: "approved",
    submittedAt: "2026-01-15",
    lastUpdated: "2026-01-22",
  },
  {
    id: "pr-002",
    countyBoard: "Cuyahoga County Board of DD",
    contactName: "Kelly Petty",
    contactEmail: "info@cuyahogabdd.org",
    agencyName: "My Agency",
    servicesOffered: ["Residential Services", "Vocational Habilitation"],
    coverLetter: "We would like to explore partnership opportunities with Cuyahoga County...",
    status: "under_review",
    submittedAt: "2026-02-01",
    lastUpdated: "2026-02-05",
  },
];

const PIPELINE_STAGES: { key: RequestStatus; label: string; color: string }[] = [
  { key: "draft", label: "Draft", color: "bg-muted text-muted-foreground" },
  { key: "submitted", label: "Submitted", color: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400" },
  { key: "under_review", label: "Under Review", color: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400" },
  { key: "approved", label: "Approved", color: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" },
  { key: "rejected", label: "Rejected", color: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400" },
];

const SERVICE_OPTIONS = [
  "Homemaker/Personal Care",
  "Adult Day Support",
  "Residential Services",
  "Vocational Habilitation",
  "Non-Medical Transportation",
  "Respite",
  "Remote Support",
  "Career Planning",
  "Self-Empowered Life Funding",
];

export function PartnershipWorkflow() {
  const [requests, setRequests] = useState<PartnershipRequest[]>(DEMO_REQUESTS);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    countyBoard: "",
    agencyName: "",
    servicesOffered: [] as string[],
    coverLetter: "",
  });

  const statusBadge = (status: RequestStatus) => {
    const stage = PIPELINE_STAGES.find(s => s.key === status);
    return <Badge className={stage?.color}>{stage?.label}</Badge>;
  };

  const handleSubmit = () => {
    if (!formData.countyBoard || !formData.agencyName) {
      toast.error("Please fill in required fields");
      return;
    }
    const newReq: PartnershipRequest = {
      id: `pr-${Date.now()}`,
      countyBoard: formData.countyBoard,
      contactName: "County Board Contact",
      contactEmail: "contact@countyboard.org",
      agencyName: formData.agencyName,
      servicesOffered: formData.servicesOffered,
      coverLetter: formData.coverLetter,
      status: "submitted",
      submittedAt: new Date().toISOString().split("T")[0],
      lastUpdated: new Date().toISOString().split("T")[0],
    };
    setRequests(prev => [newReq, ...prev]);
    setDialogOpen(false);
    setFormData({ countyBoard: "", agencyName: "", servicesOffered: [], coverLetter: "" });
    toast.success("Partnership request submitted!");
  };

  const toggleService = (service: string) => {
    setFormData(prev => ({
      ...prev,
      servicesOffered: prev.servicesOffered.includes(service)
        ? prev.servicesOffered.filter(s => s !== service)
        : [...prev.servicesOffered, service],
    }));
  };

  const approvedCount = requests.filter(r => r.status === "approved").length;
  const pendingCount = requests.filter(r => ["submitted", "under_review"].includes(r.status)).length;

  return (
    <div className="space-y-4">
      {/* Pipeline Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="border-0 shadow-sm">
          <CardContent className="py-3 text-center">
            <div className="text-2xl font-bold text-primary">{requests.length}</div>
            <div className="text-xs text-muted-foreground">Total Requests</div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm">
          <CardContent className="py-3 text-center">
            <div className="text-2xl font-bold text-green-600">{approvedCount}</div>
            <div className="text-xs text-muted-foreground">Approved</div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm">
          <CardContent className="py-3 text-center">
            <div className="text-2xl font-bold text-amber-600">{pendingCount}</div>
            <div className="text-xs text-muted-foreground">Pending</div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm">
          <CardContent className="py-3 text-center">
            <div className="text-2xl font-bold text-foreground">88</div>
            <div className="text-xs text-muted-foreground">Ohio Counties</div>
          </CardContent>
        </Card>
      </div>

      {/* New Request Button */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogTrigger asChild>
          <Button className="gap-2">
            <Handshake className="h-4 w-4" /> New Partnership Request
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Handshake className="h-5 w-5 text-primary" /> Request Partnership
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>County Board *</Label>
              <Select value={formData.countyBoard} onValueChange={v => setFormData(p => ({ ...p, countyBoard: v }))}>
                <SelectTrigger><SelectValue placeholder="Select county board" /></SelectTrigger>
                <SelectContent>
                  {["Franklin County Board of DD", "Cuyahoga County Board of DD", "Hamilton County DD Services", "Summit DD", "Montgomery County Board of DD"].map(b => (
                    <SelectItem key={b} value={b}>{b}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Your Agency Name *</Label>
              <Input value={formData.agencyName} onChange={e => setFormData(p => ({ ...p, agencyName: e.target.value }))} />
            </div>
            <div>
              <Label>Services Offered</Label>
              <div className="flex flex-wrap gap-1.5 mt-1">
                {SERVICE_OPTIONS.map(s => (
                  <Badge
                    key={s}
                    variant={formData.servicesOffered.includes(s) ? "default" : "outline"}
                    className="cursor-pointer text-xs"
                    onClick={() => toggleService(s)}
                  >
                    {s}
                  </Badge>
                ))}
              </div>
            </div>
            <div>
              <Label>Cover Letter / Notes</Label>
              <Textarea
                value={formData.coverLetter}
                onChange={e => setFormData(p => ({ ...p, coverLetter: e.target.value }))}
                placeholder="Introduce your agency and partnership goals..."
                rows={3}
              />
            </div>
            <Button onClick={handleSubmit} className="w-full gap-2">
              <Send className="h-4 w-4" /> Submit Request
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Request List */}
      <div className="space-y-3">
        {requests.map(req => (
          <Card key={req.id} className="border-0 shadow-sm hover:shadow-md transition-shadow">
            <CardContent className="py-4">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Building2 className="h-4 w-4 text-primary" />
                    <span className="font-semibold text-sm">{req.countyBoard}</span>
                    {statusBadge(req.status)}
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {req.servicesOffered.map(s => (
                      <Badge key={s} variant="secondary" className="text-[10px]">{s}</Badge>
                    ))}
                  </div>
                  <div className="flex items-center gap-4 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> Submitted: {req.submittedAt}</span>
                    <span className="flex items-center gap-1"><ArrowRight className="h-3 w-3" /> Updated: {req.lastUpdated}</span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" className="gap-1 text-xs">
                    <FileText className="h-3 w-3" /> View
                  </Button>
                  {req.status === "approved" && (
                    <Button size="sm" className="gap-1 text-xs">
                      <Mail className="h-3 w-3" /> Contact
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}