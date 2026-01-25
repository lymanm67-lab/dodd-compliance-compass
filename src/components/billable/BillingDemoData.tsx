import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { 
  Play, 
  Database, 
  Trash2, 
  AlertTriangle,
  CheckCircle,
  Sparkles
} from "lucide-react";
import { toast } from "sonner";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { format, subDays, subMonths } from "date-fns";

interface Claim {
  id: string;
  serviceDate: string;
  submittedDate: string;
  clientName: string;
  serviceType: string;
  amount: number;
  units: number;
  status: "pending" | "paid" | "denied" | "suspended";
  denialReason?: string;
  evvMatched: boolean;
  isDemo?: boolean;
}

interface BillingEvent {
  id: string;
  title: string;
  date: string;
  type: "deadline" | "submission" | "review" | "audit" | "reminder";
  description?: string;
  isRecurring?: boolean;
  completed?: boolean;
  createdAt: string;
  isDemo?: boolean;
}

const sampleClients = [
  "James Wilson", "Maria Garcia", "Robert Johnson", "Emily Chen", 
  "Michael Brown", "Sarah Davis", "David Martinez", "Jennifer Taylor",
  "William Anderson", "Lisa Thompson", "Christopher Lee", "Amanda White"
];

const sampleServices = [
  "HPC - Homemaker Personal Care",
  "Respite - In-Home",
  "Respite - Camp",
  "Adult Day Support",
  "Vocational Habilitation",
  "Remote Support",
  "Transportation",
  "Nursing - RN",
  "Nursing - LPN",
];

const denialReasons = [
  "Missing prior authorization",
  "Documentation incomplete",
  "Service not authorized for date",
  "Duplicate claim",
  "Timely filing exceeded",
  "EVV data mismatch",
];

export function BillingDemoData() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [claims, setClaims] = useLocalStorage<Claim[]>("billing-claims", []);
  const [events, setEvents] = useLocalStorage<BillingEvent[]>("billing-calendar-events", []);

  const generateDemoClaims = (): Claim[] => {
    const demoClaims: Claim[] = [];
    const now = new Date();

    // Generate 50+ claims over the past 6 months
    for (let i = 0; i < 60; i++) {
      const daysAgo = Math.floor(Math.random() * 180);
      const serviceDate = subDays(now, daysAgo);
      const submittedDate = subDays(now, Math.max(0, daysAgo - Math.floor(Math.random() * 7)));
      
      // Realistic status distribution: 70% paid, 15% pending, 10% denied, 5% suspended
      const rand = Math.random();
      let status: Claim["status"];
      if (rand < 0.70) status = "paid";
      else if (rand < 0.85) status = "pending";
      else if (rand < 0.95) status = "denied";
      else status = "suspended";

      const service = sampleServices[Math.floor(Math.random() * sampleServices.length)];
      const units = Math.floor(Math.random() * 20) + 1;
      
      // Calculate amount based on service type
      let ratePerUnit = 25;
      if (service.includes("Nursing")) ratePerUnit = 45;
      else if (service.includes("Respite")) ratePerUnit = 35;
      else if (service.includes("Transportation")) ratePerUnit = 15;

      const claim: Claim = {
        id: `demo-${i}-${Date.now()}`,
        serviceDate: format(serviceDate, "yyyy-MM-dd"),
        submittedDate: format(submittedDate, "yyyy-MM-dd"),
        clientName: sampleClients[Math.floor(Math.random() * sampleClients.length)],
        serviceType: service,
        amount: units * ratePerUnit,
        units,
        status,
        denialReason: status === "denied" 
          ? denialReasons[Math.floor(Math.random() * denialReasons.length)] 
          : undefined,
        evvMatched: Math.random() > 0.1, // 90% EVV match rate
        isDemo: true, // Mark as demo data for selective clearing
      };

      demoClaims.push(claim);
    }

    return demoClaims;
  };

  const generateDemoEvents = (): BillingEvent[] => {
    const demoEvents: BillingEvent[] = [];
    const now = new Date();

    // Add upcoming billing events
    const upcomingEvents = [
      { title: "January Claims Submission Deadline", type: "deadline" as const, daysOut: 3 },
      { title: "Weekly EVV Reconciliation", type: "review" as const, daysOut: 5 },
      { title: "Submit Nursing Claims", type: "submission" as const, daysOut: 7 },
      { title: "Monthly Billing Review Meeting", type: "review" as const, daysOut: 10 },
      { title: "Quarterly Audit Preparation", type: "audit" as const, daysOut: 14 },
      { title: "Prior Authorization Renewals Due", type: "deadline" as const, daysOut: 21 },
      { title: "Transportation Claims Review", type: "review" as const, daysOut: 28 },
      { title: "Annual Billing Audit", type: "audit" as const, daysOut: 45 },
    ];

    upcomingEvents.forEach((event, i) => {
      demoEvents.push({
        id: `demo-event-${i}-${Date.now()}`,
        title: event.title,
        date: format(subDays(now, -event.daysOut), "yyyy-MM-dd"),
        type: event.type,
        description: `Demo event for ${event.title}`,
        isRecurring: event.type === "review",
        completed: false,
        createdAt: now.toISOString(),
        isDemo: true, // Mark as demo data for selective clearing
      });
    });

    return demoEvents;
  };

  const handleLoadDemoData = async () => {
    setIsLoading(true);
    
    // Simulate loading time
    await new Promise(resolve => setTimeout(resolve, 1000));

    const demoClaims = generateDemoClaims();
    const demoEvents = generateDemoEvents();

    // Filter out existing demo data and merge with new demo data
    // This preserves any user-entered data
    const existingUserClaims = claims.filter(c => !c.isDemo);
    const existingUserEvents = events.filter(e => !e.isDemo);
    
    setClaims([...demoClaims, ...existingUserClaims]);
    setEvents([...demoEvents, ...existingUserEvents]);

    setIsLoading(false);
    setDialogOpen(false);
    
    toast.success(
      `Loaded ${demoClaims.length} demo claims and ${demoEvents.length} calendar events!`,
      {
        description: existingUserClaims.length > 0 
          ? `Your ${existingUserClaims.length} personal claims have been preserved.`
          : "Explore the billing features with realistic sample data",
      }
    );
  };

  const handleClearDemoData = () => {
    // Only clear demo data, preserve user-entered data
    const userClaims = claims.filter(c => !c.isDemo);
    const userEvents = events.filter(e => !e.isDemo);
    
    setClaims(userClaims);
    setEvents(userEvents);
    
    const preservedCount = userClaims.length + userEvents.length;
    toast.success(
      preservedCount > 0 
        ? `Demo data cleared. ${preservedCount} personal records preserved.`
        : "Demo data cleared"
    );
    setDialogOpen(false);
  };

  const hasDemoData = claims.some(c => c.isDemo) || events.some(e => e.isDemo);
  const hasUserData = claims.some(c => !c.isDemo) || events.some(e => !e.isDemo);

  return (
    <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="gap-2">
          {hasDemoData ? (
            <>
              <Database className="w-4 h-4 text-primary" />
              Demo Active
              <Badge variant="secondary" className="ml-1">
                {claims.length} claims
              </Badge>
            </>
          ) : (
            <>
              <Play className="w-4 h-4" />
              Load Demo Data
            </>
          )}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary" />
            Billing Demo Data
          </DialogTitle>
          <DialogDescription>
            Populate the billing system with realistic sample data to explore all features.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {hasDemoData ? (
            <div className="p-4 rounded-lg bg-primary/5 border border-primary/20">
              <div className="flex items-center gap-2 text-primary mb-2">
                <CheckCircle className="w-5 h-5" />
                <span className="font-medium">Demo Data Active</span>
              </div>
              <div className="text-sm text-muted-foreground space-y-1">
                <p>• {claims.length} sample claims loaded</p>
                <p>• {events.length} calendar events scheduled</p>
                <p>• Analytics dashboards populated</p>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="p-4 rounded-lg bg-muted/50 border">
                <h4 className="font-medium mb-2">Demo includes:</h4>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>✓ 60+ claims across 6 months</li>
                  <li>✓ Realistic status distribution (paid, pending, denied)</li>
                  <li>✓ Multiple service types and clients</li>
                  <li>✓ EVV match rate simulation</li>
                  <li>✓ Upcoming billing calendar events</li>
                  <li>✓ Denial reasons and patterns</li>
                </ul>
              </div>
              
              <div className="flex items-start gap-2 p-3 rounded-lg bg-amber-500/10 border border-amber-500/20">
                <AlertTriangle className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
                <p className="text-sm text-amber-700 dark:text-amber-400">
                  Loading demo data will replace any existing claims and calendar events.
                </p>
              </div>
            </div>
          )}
        </div>

        <DialogFooter className="gap-2">
          {hasDemoData ? (
            <>
              <Button variant="outline" onClick={() => setDialogOpen(false)}>
                Close
              </Button>
              <Button 
                variant="destructive" 
                onClick={handleClearDemoData}
                className="gap-2"
              >
                <Trash2 className="w-4 h-4" />
                Clear Demo Data
              </Button>
              <Button onClick={handleLoadDemoData} disabled={isLoading} className="gap-2">
                {isLoading ? (
                  <>
                    <Database className="w-4 h-4 animate-pulse" />
                    Regenerating...
                  </>
                ) : (
                  <>
                    <Database className="w-4 h-4" />
                    Regenerate Data
                  </>
                )}
              </Button>
            </>
          ) : (
            <>
              <Button variant="outline" onClick={() => setDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleLoadDemoData} disabled={isLoading} className="gap-2">
                {isLoading ? (
                  <>
                    <Database className="w-4 h-4 animate-pulse" />
                    Loading...
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4" />
                    Load Demo Data
                  </>
                )}
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
