import { useState, useMemo, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PageSEOConfig } from "@/components/seo/PageSEO";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Layout } from "@/components/Layout";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { useDemo, demoStaffMembers, demoTrainingStatuses } from "@/contexts/DemoContext";
import { useDemoSettings } from "@/components/DemoSettingsPanel";
import { DemoDataIndicator } from "@/components/DemoDataBadge";
import { CustomStaffManager } from "@/components/CustomStaffManager";
import { toast } from "sonner";
import {
  StaffMember,
  StaffTrainingStatus,
  TrainingRequirement,
  sampleStaff,
  trainingRequirements,
} from "@/complianceModels";
import {
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Plus,
  CalendarIcon,
  Search,
  User,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { format, addMonths, parseISO, differenceInDays, isPast } from "date-fns";

export default function TrainingPage() {
  const [storedStaff, setStoredStaff] = useLocalStorage<StaffMember[]>("staffMembers", sampleStaff);
  const [storedTrainingStatuses, setStoredTrainingStatuses] = useLocalStorage<StaffTrainingStatus[]>("trainingStatuses", []);
  const { isDemoMode } = useDemo();
  const { settings } = useDemoSettings();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStaff, setSelectedStaff] = useState<StaffMember | null>(null);
  const [showAddTraining, setShowAddTraining] = useState(false);
  const [selectedTraining, setSelectedTraining] = useState("");
  const [completedDate, setCompletedDate] = useState<Date | undefined>();
  const [showDemoGlow, setShowDemoGlow] = useState(false);
  
  // Use demo data if in demo mode and no stored data
  const shouldShowDemoData = isDemoMode && settings.showTraining && storedTrainingStatuses.length === 0;
  const staff = shouldShowDemoData ? (demoStaffMembers as StaffMember[]) : storedStaff;
  const setStaff = setStoredStaff;
  const trainingStatuses = shouldShowDemoData ? demoTrainingStatuses : storedTrainingStatuses;
  const setTrainingStatuses = setStoredTrainingStatuses;

  // Show glow effect when demo data loads
  useEffect(() => {
    if (shouldShowDemoData && !showDemoGlow) {
      setShowDemoGlow(true);
      toast.info("Demo data loaded", { description: "Viewing sample training data" });
      const timer = setTimeout(() => setShowDemoGlow(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [shouldShowDemoData]);

  const getTrainingStatus = (staffId: string, trainingId: string) => {
    const status = trainingStatuses.find(
      s => s.staffId === staffId && s.trainingId === trainingId
    );
    
    if (!status) return { status: "missing", label: "Not Recorded", color: "text-muted-foreground" };
    
    if (status.expiresOn) {
      const expDate = parseISO(status.expiresOn);
      const daysUntil = differenceInDays(expDate, new Date());
      
      if (isPast(expDate)) {
        return { status: "expired", label: "Expired", color: "text-traffic-red", expiresOn: status.expiresOn };
      }
      if (daysUntil <= 30) {
        return { status: "expiring", label: `${daysUntil}d left`, color: "text-traffic-yellow", expiresOn: status.expiresOn };
      }
      return { status: "current", label: "Current", color: "text-traffic-green", expiresOn: status.expiresOn };
    }
    
    return { status: "current", label: "Current", color: "text-traffic-green" };
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "current": return CheckCircle2;
      case "expiring": return AlertTriangle;
      case "expired": return XCircle;
      default: return XCircle;
    }
  };

  const filteredStaff = useMemo(() => {
    if (!searchTerm) return staff;
    const term = searchTerm.toLowerCase();
    return staff.filter(s => 
      s.name.toLowerCase().includes(term) ||
      s.role.toLowerCase().includes(term) ||
      s.location?.toLowerCase().includes(term)
    );
  }, [staff, searchTerm]);

  const staffTrainingSummary = useMemo(() => {
    return staff.map(member => {
      const applicableTrainings = trainingRequirements.filter(t =>
        t.appliesToRoles.includes(member.role) || t.appliesToRoles.includes("DSP")
      );
      
      let current = 0;
      let expiring = 0;
      let expired = 0;
      let missing = 0;

      applicableTrainings.forEach(training => {
        const status = getTrainingStatus(member.id, training.id);
        if (status.status === "current") current++;
        else if (status.status === "expiring") expiring++;
        else if (status.status === "expired") expired++;
        else missing++;
      });

      return { ...member, current, expiring, expired, missing, total: applicableTrainings.length };
    });
  }, [staff, trainingStatuses]);

  const handleAddTraining = () => {
    if (!selectedStaff || !selectedTraining || !completedDate) return;

    const training = trainingRequirements.find(t => t.id === selectedTraining);
    if (!training) return;

    const expiresOn = format(addMonths(completedDate, training.renewalMonths), "yyyy-MM-dd");

    setTrainingStatuses(prev => {
      const filtered = prev.filter(
        s => !(s.staffId === selectedStaff.id && s.trainingId === selectedTraining)
      );
      return [
        ...filtered,
        {
          staffId: selectedStaff.id,
          trainingId: selectedTraining,
          completedOn: format(completedDate, "yyyy-MM-dd"),
          expiresOn,
        }
      ];
    });

    setShowAddTraining(false);
    setSelectedTraining("");
    setCompletedDate(undefined);
  };

  return (
    <Layout>
      <PageSEOConfig page="training" />
      <div className="py-6 px-4">
        <div className="container mx-auto max-w-6xl">
          {/* Demo Data Indicator */}
          <DemoDataIndicator 
            show={shouldShowDemoData} 
            label="Viewing sample training data" 
            className="mb-4"
            showGlow={showDemoGlow}
          />
          
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h1 className="text-3xl font-display font-bold text-foreground">
                Training Matrix
              </h1>
              <p className="text-muted-foreground mt-1">
                Track staff training and certification status
              </p>
            </div>
          </div>

          {/* Custom Staff Manager */}
          <Card className="mb-6">
            <CardContent className="py-4">
              <CustomStaffManager staff={staff} onStaffChange={setStaff} />
            </CardContent>
          </Card>

          {/* Risk Framing Note */}
          <Card className="mb-6 bg-navy/5 border-navy/20">
            <CardContent className="py-4">
              <p className="text-sm text-muted-foreground">
                <strong className="text-foreground">Why this matters:</strong> Expired training doesn't just mean 
                a checkbox is missing — it's a citation waiting to happen, a liability risk, and potential burnout 
                for staff covering gaps. Current training protects your individuals, your staff, and your agency.
              </p>
            </CardContent>
          </Card>

          {/* Search */}
          <div className="relative mb-6">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by name, role, or location..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* Staff Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredStaff.map(member => {
              const summary = staffTrainingSummary.find(s => s.id === member.id);
              
              return (
                <Card 
                  key={member.id}
                  className="cursor-pointer hover:shadow-md transition-shadow"
                  onClick={() => setSelectedStaff(member)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-navy/10 flex items-center justify-center">
                          <User className="h-5 w-5 text-navy" />
                        </div>
                        <div>
                          <p className="font-medium text-foreground">{member.name}</p>
                          <p className="text-sm text-muted-foreground">{member.role}</p>
                        </div>
                      </div>
                    </div>
                    
                    {summary && (
                      <div className="flex gap-2 flex-wrap">
                        {summary.current > 0 && (
                          <Badge variant="outline" className="bg-traffic-green/10 text-traffic-green border-traffic-green/30">
                            {summary.current} current
                          </Badge>
                        )}
                        {summary.expiring > 0 && (
                          <Badge variant="outline" className="bg-traffic-yellow/10 text-traffic-yellow border-traffic-yellow/30">
                            {summary.expiring} expiring
                          </Badge>
                        )}
                        {summary.expired > 0 && (
                          <Badge variant="outline" className="bg-traffic-red/10 text-traffic-red border-traffic-red/30">
                            {summary.expired} expired
                          </Badge>
                        )}
                        {summary.missing > 0 && (
                          <Badge variant="outline">
                            {summary.missing} missing
                          </Badge>
                        )}
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Staff Detail Dialog */}
          <Dialog open={!!selectedStaff} onOpenChange={(open) => !open && setSelectedStaff(null)}>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>{selectedStaff?.name}</DialogTitle>
                <DialogDescription>
                  {selectedStaff?.role} • {selectedStaff?.location || "No location"}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-3 my-4">
                {trainingRequirements
                  .filter(t => selectedStaff && (t.appliesToRoles.includes(selectedStaff.role) || t.appliesToRoles.includes("DSP")))
                  .map(training => {
                    const status = selectedStaff ? getTrainingStatus(selectedStaff.id, training.id) : null;
                    const StatusIcon = status ? getStatusIcon(status.status) : XCircle;

                    return (
                      <div
                        key={training.id}
                        className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
                      >
                        <div className="flex items-center gap-3">
                          <StatusIcon className={cn("h-5 w-5", status?.color)} />
                          <div>
                            <p className="font-medium text-sm">{training.name}</p>
                            {status?.expiresOn && (
                              <p className="text-xs text-muted-foreground">
                                Expires: {format(parseISO(status.expiresOn), "MMM d, yyyy")}
                              </p>
                            )}
                          </div>
                        </div>
                        <Badge variant="outline" className={cn("text-xs", status?.color)}>
                          {status?.label}
                        </Badge>
                      </div>
                    );
                  })}
              </div>

              <DialogFooter>
                <Button onClick={() => setShowAddTraining(true)} className="bg-gold text-navy hover:bg-gold/90">
                  <Plus className="h-4 w-4 mr-2" />
                  Record Training
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {/* Add Training Dialog */}
          <Dialog open={showAddTraining} onOpenChange={setShowAddTraining}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Record Training Completion</DialogTitle>
                <DialogDescription>
                  Add training record for {selectedStaff?.name}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 my-4">
                <div className="space-y-2">
                  <Label>Training</Label>
                  <Select value={selectedTraining} onValueChange={setSelectedTraining}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select training..." />
                    </SelectTrigger>
                    <SelectContent>
                      {trainingRequirements
                        .filter(t => selectedStaff && (t.appliesToRoles.includes(selectedStaff.role) || t.appliesToRoles.includes("DSP")))
                        .map(t => (
                          <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Completion Date</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn(
                          "w-full justify-start text-left font-normal",
                          !completedDate && "text-muted-foreground"
                        )}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {completedDate ? format(completedDate, "PPP") : "Select date"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={completedDate}
                        onSelect={setCompletedDate}
                        disabled={(date) => date > new Date()}
                        initialFocus
                        className={cn("p-3 pointer-events-auto")}
                      />
                    </PopoverContent>
                  </Popover>
                </div>
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => setShowAddTraining(false)}>
                  Cancel
                </Button>
                <Button 
                  onClick={handleAddTraining}
                  disabled={!selectedTraining || !completedDate}
                  className="bg-gold text-navy hover:bg-gold/90"
                >
                  Save Record
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </Layout>
  );
}
