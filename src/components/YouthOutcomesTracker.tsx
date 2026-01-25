import { useState, useEffect, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Switch } from "@/components/ui/switch";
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
  TrendingUp, 
  Plus, 
  Home,
  Briefcase,
  GraduationCap,
  Heart,
  Shield,
  Users,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  Calendar,
  Edit,
  Trash2,
  BarChart3,
  Target,
  Download,
  Bell
} from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useDemo } from "@/contexts/DemoContext";
import { DemoDataBadge } from "@/components/DemoDataBadge";
import { YouthOutcomesPDFExport } from "@/components/YouthOutcomesPDFExport";
import { YouthRiskAlerts } from "@/components/YouthRiskAlerts";

interface YouthOutcome {
  id: string;
  user_id: string;
  referral_id: string | null;
  youth_name: string;
  placement_date: string | null;
  program: string;
  county: string;
  housing_status: string;
  housing_type: string | null;
  months_stable: number;
  housing_notes: string | null;
  employment_status: string;
  employer_name: string | null;
  hourly_wage: number | null;
  hours_per_week: number | null;
  employment_start_date: string | null;
  employment_notes: string | null;
  education_status: string;
  school_name: string | null;
  expected_completion: string | null;
  education_notes: string | null;
  has_bank_account: boolean;
  has_id_documents: boolean;
  has_health_insurance: boolean;
  has_primary_care: boolean;
  life_skills_notes: string | null;
  has_mentor: boolean;
  mentor_contact: string | null;
  support_network_rating: number | null;
  overall_progress: string;
  case_notes: string | null;
  next_review_date: string | null;
  created_at: string;
  updated_at: string;
}

const DEMO_OUTCOMES: YouthOutcome[] = [
  {
    id: "1",
    user_id: "demo",
    referral_id: null,
    youth_name: "Jordan M.",
    placement_date: "2025-10-15",
    program: "Bridges",
    county: "Franklin",
    housing_status: "stable",
    housing_type: "Apartment",
    months_stable: 3,
    housing_notes: "Settled well into 1BR apartment",
    employment_status: "part_time",
    employer_name: "Target",
    hourly_wage: 15.50,
    hours_per_week: 25,
    employment_start_date: "2025-11-01",
    employment_notes: "Working as team member, considering management track",
    education_status: "college",
    school_name: "Columbus State CC",
    expected_completion: "2027-05-15",
    education_notes: "Pursuing Associates in Business",
    has_bank_account: true,
    has_id_documents: true,
    has_health_insurance: true,
    has_primary_care: true,
    life_skills_notes: "Excellent progress on budgeting",
    has_mentor: true,
    mentor_contact: "CASA volunteer - Sarah",
    support_network_rating: 4,
    overall_progress: "thriving",
    case_notes: "Outstanding progress across all domains",
    next_review_date: "2026-02-15",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: "2",
    user_id: "demo",
    referral_id: null,
    youth_name: "Aaliyah T.",
    placement_date: "2025-09-01",
    program: "ILOH",
    county: "Cuyahoga",
    housing_status: "stable",
    housing_type: "Shared Housing",
    months_stable: 4,
    housing_notes: "Living with roommate, good arrangement",
    employment_status: "full_time",
    employer_name: "Cleveland Clinic",
    hourly_wage: 18.00,
    hours_per_week: 40,
    employment_start_date: "2025-09-15",
    employment_notes: "Patient transport, interested in healthcare career",
    education_status: "vocational",
    school_name: "Medical Assistant Program",
    expected_completion: "2026-06-01",
    education_notes: "On track to complete certification",
    has_bank_account: true,
    has_id_documents: true,
    has_health_insurance: true,
    has_primary_care: true,
    life_skills_notes: null,
    has_mentor: true,
    mentor_contact: "Workplace mentor - Dr. James",
    support_network_rating: 5,
    overall_progress: "on_track",
    case_notes: "Strong work ethic, building savings",
    next_review_date: "2026-03-01",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: "3",
    user_id: "demo",
    referral_id: null,
    youth_name: "Marcus J.",
    placement_date: "2025-12-01",
    program: "Bridges",
    county: "Hamilton",
    housing_status: "at_risk",
    housing_type: "Apartment",
    months_stable: 1,
    housing_notes: "Behind on rent, working with case manager",
    employment_status: "job_searching",
    employer_name: null,
    hourly_wage: null,
    hours_per_week: null,
    employment_start_date: null,
    employment_notes: "Lost job due to transportation issues",
    education_status: "ged_program",
    school_name: "Cincinnati Adult Education",
    expected_completion: "2026-04-15",
    education_notes: "Passed 2 of 4 GED sections",
    has_bank_account: true,
    has_id_documents: true,
    has_health_insurance: true,
    has_primary_care: false,
    life_skills_notes: "Needs support with budgeting",
    has_mentor: false,
    mentor_contact: null,
    support_network_rating: 2,
    overall_progress: "needs_support",
    case_notes: "Priority: employment and rent assistance",
    next_review_date: "2026-01-30",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  }
];

const HOUSING_STATUS_CONFIG = {
  stable: { label: "Stable", color: "bg-emerald-500", textColor: "text-emerald-600" },
  at_risk: { label: "At Risk", color: "bg-amber-500", textColor: "text-amber-600" },
  unstable: { label: "Unstable", color: "bg-orange-500", textColor: "text-orange-600" },
  homeless: { label: "Homeless", color: "bg-destructive", textColor: "text-destructive" }
};

const EMPLOYMENT_STATUS_CONFIG = {
  full_time: { label: "Full-Time", color: "bg-emerald-500" },
  part_time: { label: "Part-Time", color: "bg-blue-500" },
  job_searching: { label: "Job Searching", color: "bg-amber-500" },
  unemployed: { label: "Unemployed", color: "bg-gray-500" },
  not_seeking: { label: "Not Seeking", color: "bg-gray-400" },
  in_training: { label: "In Training", color: "bg-purple-500" }
};

const EDUCATION_STATUS_CONFIG = {
  high_school: { label: "High School", color: "bg-blue-500" },
  ged_program: { label: "GED Program", color: "bg-indigo-500" },
  college: { label: "College", color: "bg-purple-500" },
  vocational: { label: "Vocational", color: "bg-teal-500" },
  completed: { label: "Completed", color: "bg-emerald-500" },
  not_enrolled: { label: "Not Enrolled", color: "bg-gray-500" }
};

const PROGRESS_CONFIG = {
  thriving: { label: "Thriving", color: "bg-emerald-500", icon: TrendingUp },
  on_track: { label: "On Track", color: "bg-blue-500", icon: CheckCircle2 },
  needs_support: { label: "Needs Support", color: "bg-amber-500", icon: AlertTriangle },
  at_risk: { label: "At Risk", color: "bg-orange-500", icon: AlertCircle },
  crisis: { label: "Crisis", color: "bg-destructive", icon: AlertCircle }
};

const OHIO_COUNTIES = [
  "Adams", "Allen", "Ashland", "Ashtabula", "Athens", "Franklin", "Cuyahoga", "Hamilton", "Summit", "Montgomery"
];

export function YouthOutcomesTracker() {
  const { user } = useAuth();
  const { isDemoMode } = useDemo();
  const [outcomes, setOutcomes] = useState<YouthOutcome[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [selectedOutcome, setSelectedOutcome] = useState<YouthOutcome | null>(null);
  const [filterProgress, setFilterProgress] = useState<string>("all");

  const [newOutcome, setNewOutcome] = useState({
    youth_name: "",
    program: "",
    county: "",
    placement_date: "",
    housing_status: "stable",
    housing_type: "",
    employment_status: "unemployed",
    employer_name: "",
    hourly_wage: "",
    education_status: "not_enrolled",
    school_name: "",
    has_bank_account: false,
    has_id_documents: false,
    has_health_insurance: false,
    has_primary_care: false,
    has_mentor: false,
    overall_progress: "on_track",
    case_notes: ""
  });

  const fetchOutcomes = useCallback(async () => {
    if (!user) {
      setOutcomes(isDemoMode ? DEMO_OUTCOMES : []);
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from("youth_outcomes")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setOutcomes(data || []);
    } catch (err) {
      console.error("Error fetching outcomes:", err);
      if (isDemoMode) {
        setOutcomes(DEMO_OUTCOMES);
      }
    } finally {
      setLoading(false);
    }
  }, [user, isDemoMode]);

  useEffect(() => {
    fetchOutcomes();
  }, [fetchOutcomes]);

  const handleAddOutcome = async () => {
    if (!newOutcome.youth_name || !newOutcome.program || !newOutcome.county) {
      toast.error("Please fill in required fields");
      return;
    }

    if (!user) {
      // Demo mode - add locally
      const demoOutcome: YouthOutcome = {
        id: Date.now().toString(),
        user_id: "demo",
        referral_id: null,
        youth_name: newOutcome.youth_name,
        placement_date: newOutcome.placement_date || null,
        program: newOutcome.program,
        county: newOutcome.county,
        housing_status: newOutcome.housing_status,
        housing_type: newOutcome.housing_type || null,
        months_stable: 0,
        housing_notes: null,
        employment_status: newOutcome.employment_status,
        employer_name: newOutcome.employer_name || null,
        hourly_wage: newOutcome.hourly_wage ? parseFloat(newOutcome.hourly_wage) : null,
        hours_per_week: null,
        employment_start_date: null,
        employment_notes: null,
        education_status: newOutcome.education_status,
        school_name: newOutcome.school_name || null,
        expected_completion: null,
        education_notes: null,
        has_bank_account: newOutcome.has_bank_account,
        has_id_documents: newOutcome.has_id_documents,
        has_health_insurance: newOutcome.has_health_insurance,
        has_primary_care: newOutcome.has_primary_care,
        life_skills_notes: null,
        has_mentor: newOutcome.has_mentor,
        mentor_contact: null,
        support_network_rating: null,
        overall_progress: newOutcome.overall_progress,
        case_notes: newOutcome.case_notes || null,
        next_review_date: null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      setOutcomes(prev => [demoOutcome, ...prev]);
      toast.success("Outcome record added (demo mode)");
    } else {
      try {
        const { data, error } = await supabase
          .from("youth_outcomes")
          .insert({
            user_id: user.id,
            youth_name: newOutcome.youth_name,
            placement_date: newOutcome.placement_date || null,
            program: newOutcome.program,
            county: newOutcome.county,
            housing_status: newOutcome.housing_status,
            housing_type: newOutcome.housing_type || null,
            employment_status: newOutcome.employment_status,
            employer_name: newOutcome.employer_name || null,
            hourly_wage: newOutcome.hourly_wage ? parseFloat(newOutcome.hourly_wage) : null,
            education_status: newOutcome.education_status,
            school_name: newOutcome.school_name || null,
            has_bank_account: newOutcome.has_bank_account,
            has_id_documents: newOutcome.has_id_documents,
            has_health_insurance: newOutcome.has_health_insurance,
            has_primary_care: newOutcome.has_primary_care,
            has_mentor: newOutcome.has_mentor,
            overall_progress: newOutcome.overall_progress,
            case_notes: newOutcome.case_notes || null
          })
          .select()
          .single();

        if (error) throw error;
        setOutcomes(prev => [data as YouthOutcome, ...prev]);
        toast.success("Outcome record added");
      } catch (err) {
        console.error("Error adding outcome:", err);
        toast.error("Failed to add outcome");
        return;
      }
    }

    setIsAddDialogOpen(false);
    setNewOutcome({
      youth_name: "",
      program: "",
      county: "",
      placement_date: "",
      housing_status: "stable",
      housing_type: "",
      employment_status: "unemployed",
      employer_name: "",
      hourly_wage: "",
      education_status: "not_enrolled",
      school_name: "",
      has_bank_account: false,
      has_id_documents: false,
      has_health_insurance: false,
      has_primary_care: false,
      has_mentor: false,
      overall_progress: "on_track",
      case_notes: ""
    });
  };

  const filteredOutcomes = outcomes.filter(o => 
    filterProgress === "all" || o.overall_progress === filterProgress
  );

  const stats = {
    total: outcomes.length,
    thriving: outcomes.filter(o => o.overall_progress === "thriving").length,
    onTrack: outcomes.filter(o => o.overall_progress === "on_track").length,
    needsSupport: outcomes.filter(o => ["needs_support", "at_risk", "crisis"].includes(o.overall_progress)).length,
    employed: outcomes.filter(o => ["full_time", "part_time"].includes(o.employment_status)).length,
    inEducation: outcomes.filter(o => !["not_enrolled", "completed"].includes(o.education_status)).length,
    stableHousing: outcomes.filter(o => o.housing_status === "stable").length
  };

  const lifeSkillsProgress = (outcome: YouthOutcome) => {
    const checks = [
      outcome.has_bank_account,
      outcome.has_id_documents,
      outcome.has_health_insurance,
      outcome.has_primary_care,
      outcome.has_mentor
    ];
    return (checks.filter(Boolean).length / checks.length) * 100;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div>
            <h3 className="text-xl font-semibold flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-primary" />
              Youth Outcomes Tracker
            </h3>
            <p className="text-sm text-muted-foreground">
              Monitor housing stability, employment, and education metrics for placed youth
            </p>
          </div>
          {isDemoMode && <DemoDataBadge />}
        </div>
        <div className="flex items-center gap-2">
          <YouthOutcomesPDFExport outcomes={outcomes} stats={stats} />
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Plus className="h-4 w-4" />
                Add Youth
              </Button>
            </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Add Youth Outcome Record</DialogTitle>
              <DialogDescription>
                Track outcomes for a placed youth
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="youth_name">Youth Name *</Label>
                  <Input 
                    id="youth_name"
                    placeholder="First name and last initial"
                    value={newOutcome.youth_name}
                    onChange={(e) => setNewOutcome(prev => ({ ...prev, youth_name: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="placement_date">Placement Date</Label>
                  <Input 
                    id="placement_date"
                    type="date"
                    value={newOutcome.placement_date}
                    onChange={(e) => setNewOutcome(prev => ({ ...prev, placement_date: e.target.value }))}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="program">Program *</Label>
                  <Select 
                    value={newOutcome.program}
                    onValueChange={(value) => setNewOutcome(prev => ({ ...prev, program: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select program" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Bridges">Bridges</SelectItem>
                      <SelectItem value="ILOH">ILOH</SelectItem>
                      <SelectItem value="OHTF">Ohio Housing Trust Fund</SelectItem>
                      <SelectItem value="PASSPORT">PASSPORT</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="county">County *</Label>
                  <Select 
                    value={newOutcome.county}
                    onValueChange={(value) => setNewOutcome(prev => ({ ...prev, county: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select county" />
                    </SelectTrigger>
                    <SelectContent>
                      {OHIO_COUNTIES.map(county => (
                        <SelectItem key={county} value={county}>{county}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Housing */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Housing Status</Label>
                  <Select 
                    value={newOutcome.housing_status}
                    onValueChange={(value) => setNewOutcome(prev => ({ ...prev, housing_status: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(HOUSING_STATUS_CONFIG).map(([key, config]) => (
                        <SelectItem key={key} value={key}>{config.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="housing_type">Housing Type</Label>
                  <Input 
                    id="housing_type"
                    placeholder="e.g., Apartment, Shared Housing"
                    value={newOutcome.housing_type}
                    onChange={(e) => setNewOutcome(prev => ({ ...prev, housing_type: e.target.value }))}
                  />
                </div>
              </div>

              {/* Employment */}
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Employment Status</Label>
                  <Select 
                    value={newOutcome.employment_status}
                    onValueChange={(value) => setNewOutcome(prev => ({ ...prev, employment_status: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(EMPLOYMENT_STATUS_CONFIG).map(([key, config]) => (
                        <SelectItem key={key} value={key}>{config.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="employer_name">Employer</Label>
                  <Input 
                    id="employer_name"
                    placeholder="Company name"
                    value={newOutcome.employer_name}
                    onChange={(e) => setNewOutcome(prev => ({ ...prev, employer_name: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="hourly_wage">Hourly Wage</Label>
                  <Input 
                    id="hourly_wage"
                    type="number"
                    placeholder="15.00"
                    value={newOutcome.hourly_wage}
                    onChange={(e) => setNewOutcome(prev => ({ ...prev, hourly_wage: e.target.value }))}
                  />
                </div>
              </div>

              {/* Education */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Education Status</Label>
                  <Select 
                    value={newOutcome.education_status}
                    onValueChange={(value) => setNewOutcome(prev => ({ ...prev, education_status: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(EDUCATION_STATUS_CONFIG).map(([key, config]) => (
                        <SelectItem key={key} value={key}>{config.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="school_name">School/Program</Label>
                  <Input 
                    id="school_name"
                    placeholder="School or program name"
                    value={newOutcome.school_name}
                    onChange={(e) => setNewOutcome(prev => ({ ...prev, school_name: e.target.value }))}
                  />
                </div>
              </div>

              {/* Life Skills Checkboxes */}
              <div className="space-y-3">
                <Label>Life Skills Milestones</Label>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { key: "has_bank_account", label: "Has Bank Account" },
                    { key: "has_id_documents", label: "Has ID Documents" },
                    { key: "has_health_insurance", label: "Has Health Insurance" },
                    { key: "has_primary_care", label: "Has Primary Care Provider" },
                    { key: "has_mentor", label: "Has Mentor" }
                  ].map(item => (
                    <div key={item.key} className="flex items-center gap-2">
                      <Switch 
                        checked={newOutcome[item.key as keyof typeof newOutcome] as boolean}
                        onCheckedChange={(checked) => setNewOutcome(prev => ({ ...prev, [item.key]: checked }))}
                      />
                      <Label className="text-sm cursor-pointer">{item.label}</Label>
                    </div>
                  ))}
                </div>
              </div>

              {/* Overall Progress */}
              <div className="space-y-2">
                <Label>Overall Progress</Label>
                <Select 
                  value={newOutcome.overall_progress}
                  onValueChange={(value) => setNewOutcome(prev => ({ ...prev, overall_progress: value }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(PROGRESS_CONFIG).map(([key, config]) => (
                      <SelectItem key={key} value={key}>{config.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="case_notes">Case Notes</Label>
                <Textarea 
                  id="case_notes"
                  placeholder="Additional notes about the youth's progress..."
                  value={newOutcome.case_notes}
                  onChange={(e) => setNewOutcome(prev => ({ ...prev, case_notes: e.target.value }))}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleAddOutcome}>Add Youth</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        </div>
      </div>

      {/* Risk Alerts Section */}
      <YouthRiskAlerts outcomes={outcomes} />

      {/* Stats Overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
        {[
          { label: "Total Youth", value: stats.total, icon: Users, color: "text-primary" },
          { label: "Thriving", value: stats.thriving, icon: TrendingUp, color: "text-emerald-500" },
          { label: "On Track", value: stats.onTrack, icon: CheckCircle2, color: "text-blue-500" },
          { label: "Needs Support", value: stats.needsSupport, icon: AlertTriangle, color: "text-amber-500" },
          { label: "Employed", value: stats.employed, icon: Briefcase, color: "text-purple-500" },
          { label: "In Education", value: stats.inEducation, icon: GraduationCap, color: "text-indigo-500" },
          { label: "Stable Housing", value: stats.stableHousing, icon: Home, color: "text-teal-500" }
        ].map((stat, i) => (
          <Card key={i}>
            <CardContent className="pt-4 text-center">
              <stat.icon className={`h-5 w-5 mx-auto mb-1 ${stat.color}`} />
              <div className="text-2xl font-bold">{stat.value}</div>
              <div className="text-xs text-muted-foreground">{stat.label}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Filter */}
      <div className="flex items-center gap-4">
        <Label className="text-sm">Filter by Progress:</Label>
        <Select value={filterProgress} onValueChange={setFilterProgress}>
          <SelectTrigger className="w-[180px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Youth</SelectItem>
            {Object.entries(PROGRESS_CONFIG).map(([key, config]) => (
              <SelectItem key={key} value={key}>{config.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Youth Cards */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredOutcomes.map(outcome => {
          const progressConfig = PROGRESS_CONFIG[outcome.overall_progress as keyof typeof PROGRESS_CONFIG] || PROGRESS_CONFIG.on_track;
          const housingConfig = HOUSING_STATUS_CONFIG[outcome.housing_status as keyof typeof HOUSING_STATUS_CONFIG] || HOUSING_STATUS_CONFIG.stable;
          const employmentConfig = EMPLOYMENT_STATUS_CONFIG[outcome.employment_status as keyof typeof EMPLOYMENT_STATUS_CONFIG] || EMPLOYMENT_STATUS_CONFIG.unemployed;
          const educationConfig = EDUCATION_STATUS_CONFIG[outcome.education_status as keyof typeof EDUCATION_STATUS_CONFIG] || EDUCATION_STATUS_CONFIG.not_enrolled;

          return (
            <Card key={outcome.id} className="overflow-hidden">
              <div className={`h-1 ${progressConfig.color}`} />
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-lg">{outcome.youth_name}</CardTitle>
                    <CardDescription>
                      {outcome.program} • {outcome.county} County
                    </CardDescription>
                  </div>
                  <Badge className={`${progressConfig.color} text-white`}>
                    {progressConfig.label}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Quick Stats */}
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="p-2 rounded-lg bg-muted/50">
                    <Home className={`h-4 w-4 mx-auto mb-1 ${housingConfig.textColor}`} />
                    <div className="text-xs font-medium">{housingConfig.label}</div>
                  </div>
                  <div className="p-2 rounded-lg bg-muted/50">
                    <Briefcase className="h-4 w-4 mx-auto mb-1 text-muted-foreground" />
                    <div className="text-xs font-medium">{employmentConfig.label}</div>
                  </div>
                  <div className="p-2 rounded-lg bg-muted/50">
                    <GraduationCap className="h-4 w-4 mx-auto mb-1 text-muted-foreground" />
                    <div className="text-xs font-medium">{educationConfig.label}</div>
                  </div>
                </div>

                {/* Life Skills Progress */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs text-muted-foreground">Life Skills Progress</span>
                    <span className="text-xs font-medium">{Math.round(lifeSkillsProgress(outcome))}%</span>
                  </div>
                  <Progress value={lifeSkillsProgress(outcome)} className="h-2" />
                </div>

                {/* Details */}
                {outcome.employer_name && (
                  <div className="text-sm">
                    <span className="text-muted-foreground">Employer:</span>{" "}
                    <span className="font-medium">{outcome.employer_name}</span>
                    {outcome.hourly_wage && (
                      <span className="text-muted-foreground"> • ${outcome.hourly_wage}/hr</span>
                    )}
                  </div>
                )}
                {outcome.school_name && (
                  <div className="text-sm">
                    <span className="text-muted-foreground">School:</span>{" "}
                    <span className="font-medium">{outcome.school_name}</span>
                  </div>
                )}

                {outcome.case_notes && (
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {outcome.case_notes}
                  </p>
                )}

                {outcome.next_review_date && (
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Calendar className="h-3 w-3" />
                    Next Review: {format(new Date(outcome.next_review_date), "MMM d, yyyy")}
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {filteredOutcomes.length === 0 && (
        <Card className="py-12 text-center">
          <CardContent>
            <Target className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-lg font-semibold mb-2">No Youth Records</h3>
            <p className="text-muted-foreground mb-4">
              Add youth records to start tracking outcomes
            </p>
            <Button onClick={() => setIsAddDialogOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Add First Youth
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
