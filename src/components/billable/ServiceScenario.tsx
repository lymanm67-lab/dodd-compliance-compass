import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Users,
  Clock,
  DollarSign,
  TrendingUp,
  PlayCircle,
  Calculator,
  Lightbulb,
  ArrowRight,
} from "lucide-react";

export interface ServiceScenarioData {
  serviceName: string;
  description: string;
  waivers: string[];
  underUtilized: boolean;
  demoRate: string;
  demoAnnual: string;
  tip?: string;
}

interface ServiceScenarioProps {
  service: ServiceScenarioData;
  onAddToCalculator: (service: ServiceScenarioData, clientCount: number, hoursPerWeek: number) => void;
  onEvaluate: (service: ServiceScenarioData) => void;
}

const parseRateRange = (rate: string): { min: number; max: number; unit: string } => {
  // Extract numbers from rate string
  const numbers = rate.match(/[\d.]+/g);
  if (!numbers || numbers.length === 0) return { min: 0, max: 0, unit: "unknown" };
  
  const min = parseFloat(numbers[0]);
  const max = numbers.length > 1 ? parseFloat(numbers[1]) : min;
  
  // Determine unit
  let unit = "hour";
  if (rate.includes("/day")) unit = "day";
  if (rate.includes("/mile")) unit = "mile";
  if (rate.includes("/month")) unit = "month";
  if (rate.includes("/meal")) unit = "meal";
  if (rate.includes("/assessment")) unit = "assessment";
  if (rate.includes("One-time") || rate.includes("Budget")) unit = "one-time";
  
  return { min, max, unit };
};

const scenarios: Record<string, {
  title: string;
  context: string;
  problem: string;
  solution: string;
  impact: string;
  typicalClients: number;
  typicalHours: number;
}> = {
  "Homemaker/Personal Care (HPC)": {
    title: "Maria's Morning Routine",
    context: "Maria, 45, has an intellectual disability and lives independently with waiver supports.",
    problem: "She needs help with morning routines including bathing, dressing, and breakfast prep.",
    solution: "HPC staff arrives at 7am, assists with personal hygiene, helps her choose appropriate clothes, and prepares breakfast.",
    impact: "Maria maintains her independence in her own apartment while staying safe and healthy.",
    typicalClients: 10,
    typicalHours: 15,
  },
  "Participant-Directed HPC": {
    title: "The Johnson Family",
    context: "David, 28, lives with his parents who provide significant daily care.",
    problem: "His mother provides 30+ hours of care weekly but doesn't realize she could be compensated.",
    solution: "Under Participant-Directed HPC, David's mother becomes his paid caregiver while maintaining their family dynamic.",
    impact: "Family receives $400-$500/week compensation while continuing natural support relationships.",
    typicalClients: 5,
    typicalHours: 20,
  },
  "Ohio Shared Living": {
    title: "Finding the Right Fit",
    context: "Susan, 32, needs 24/7 support but doesn't want to live in a group home.",
    problem: "Her family is seeking alternatives that feel more like family than institutional care.",
    solution: "A trained shared living provider welcomes Susan into their home, providing continuous support in a family environment.",
    impact: "Susan enjoys personalized care, family dinners, and community inclusion while the provider earns $27,000-$55,000/year.",
    typicalClients: 2,
    typicalHours: 168,
  },
  "Community Respite": {
    title: "The Caregiver's Break",
    context: "Tom's wife provides primary care for their adult son with DD while working part-time.",
    problem: "She's experiencing burnout but feels guilty taking time for herself.",
    solution: "Respite care provides 8-15 hours weekly, allowing her to attend appointments, exercise, or simply rest.",
    impact: "Caregivers who use respite report 40% less burnout and can sustain long-term caregiving.",
    typicalClients: 8,
    typicalHours: 10,
  },
  "Career Planning": {
    title: "James Finds His Path",
    context: "James, 24, completed high school but isn't sure what work he wants to do.",
    problem: "He's been in day programs but has never had a comprehensive career assessment.",
    solution: "Career Planning provides professional assessment of interests, skills, and goals to create an employment pathway.",
    impact: "James discovers a passion for working with animals and begins pursuing a kennel assistant role.",
    typicalClients: 5,
    typicalHours: 4,
  },
  "Individual Employment Support": {
    title: "Success at the Grocery Store",
    context: "Amanda got hired at a local grocery store as a bagger.",
    problem: "She needs ongoing support to maintain employment and navigate workplace challenges.",
    solution: "A job coach provides 10 hours/week of on-site and off-site support.",
    impact: "Amanda has been successfully employed for 2 years and received two raises.",
    typicalClients: 8,
    typicalHours: 10,
  },
  "Non-Medical Transportation": {
    title: "Getting to Work on Time",
    context: "Marcus works at a restaurant 15 miles from home.",
    problem: "Public transportation doesn't run early enough for his 5am shift.",
    solution: "Non-medical transportation provides reliable rides to and from work.",
    impact: "Marcus maintains perfect attendance and his employer is thrilled with his reliability.",
    typicalClients: 15,
    typicalHours: 8,
  },
  "Remote Support & Equipment": {
    title: "Independence with a Safety Net",
    context: "Kelly lives alone and wants to maintain independence.",
    problem: "Her parents worry about emergencies when no staff are present.",
    solution: "Remote monitoring provides video check-ins and emergency response while reducing HPC hours.",
    impact: "Kelly has privacy and independence while her family has peace of mind.",
    typicalClients: 3,
    typicalHours: 0,
  },
  "Money Management": {
    title: "Taking Control of Finances",
    context: "Robert receives Social Security but struggles to budget his monthly expenses.",
    problem: "He often runs out of money before month-end and makes impulsive purchases.",
    solution: "A money manager helps him create a budget, pay bills on time, and save for goals.",
    impact: "Robert now has a savings account and hasn't run out of money in 6 months.",
    typicalClients: 12,
    typicalHours: 3,
  },
};

// Default scenario for services without specific content
const defaultScenario = {
  title: "Real-World Application",
  context: "An individual receiving waiver services in Ohio.",
  problem: "Current services aren't fully meeting their needs or potential.",
  solution: "This service fills a gap in their support plan.",
  impact: "Better outcomes and quality of life while maximizing waiver benefits.",
  typicalClients: 5,
  typicalHours: 8,
};

export function ServiceScenario({ service, onAddToCalculator, onEvaluate }: ServiceScenarioProps) {
  const [clientCount, setClientCount] = useState(5);
  const [hoursPerWeek, setHoursPerWeek] = useState(10);
  const [open, setOpen] = useState(false);
  
  const scenario = scenarios[service.serviceName] || defaultScenario;
  const rate = parseRateRange(service.demoRate);
  
  // Calculate estimated revenue
  const calculateRevenue = () => {
    const avgRate = (rate.min + rate.max) / 2;
    
    switch (rate.unit) {
      case "hour":
        return avgRate * hoursPerWeek * clientCount * 52;
      case "day":
        return avgRate * (hoursPerWeek / 8) * clientCount * 52;
      case "mile":
        return avgRate * hoursPerWeek * 20 * clientCount * 52; // Assume 20 miles per hour of service
      case "month":
        return avgRate * clientCount * 12;
      case "meal":
        return avgRate * 2 * clientCount * 365; // 2 meals per day
      case "assessment":
        return avgRate * clientCount * 2; // 2 assessments per year
      case "one-time":
        return avgRate * clientCount;
      default:
        return 0;
    }
  };
  
  const estimatedRevenue = calculateRevenue();
  
  const handleOpenDialog = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    setOpen(true);
  };
  
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <Button 
        variant="ghost" 
        size="sm" 
        className="gap-1"
        onClick={handleOpenDialog}
      >
        <PlayCircle className="h-4 w-4" />
        View Scenario
      </Button>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Lightbulb className="h-5 w-5 text-primary" />
            {scenario.title}
          </DialogTitle>
          <DialogDescription>
            Real-world application of {service.serviceName}
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-6 py-4">
          {/* Scenario Story */}
          <Card className="border-primary/20 bg-primary/5">
            <CardContent className="p-4 space-y-3">
              <div>
                <Label className="text-xs text-muted-foreground uppercase">Context</Label>
                <p className="text-sm">{scenario.context}</p>
              </div>
              <div>
                <Label className="text-xs text-muted-foreground uppercase">Challenge</Label>
                <p className="text-sm">{scenario.problem}</p>
              </div>
              <div>
                <Label className="text-xs text-muted-foreground uppercase">Solution</Label>
                <p className="text-sm">{scenario.solution}</p>
              </div>
              <div>
                <Label className="text-xs text-muted-foreground uppercase">Impact</Label>
                <p className="text-sm font-medium text-primary">{scenario.impact}</p>
              </div>
            </CardContent>
          </Card>
          
          {/* Service Details */}
          <div className="grid grid-cols-2 gap-4">
            <div className="p-3 rounded-lg bg-muted/50 border">
              <Label className="text-xs text-muted-foreground">Rate Range</Label>
              <p className="font-semibold text-foreground">{service.demoRate}</p>
            </div>
            <div className="p-3 rounded-lg bg-muted/50 border">
              <Label className="text-xs text-muted-foreground">Applicable Waivers</Label>
              <div className="flex flex-wrap gap-1 mt-1">
                {service.waivers.map((waiver) => (
                  <Badge key={waiver} variant="secondary" className="text-xs">
                    {waiver}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
          
          {service.tip && (
            <div className="p-3 rounded-lg bg-accent/10 border border-accent/20">
              <div className="flex items-start gap-2">
                <TrendingUp className="h-4 w-4 text-accent mt-0.5" />
                <div>
                  <Label className="text-xs font-semibold text-accent">Pro Tip</Label>
                  <p className="text-sm text-muted-foreground">{service.tip}</p>
                </div>
              </div>
            </div>
          )}
          
          {/* Revenue Calculator */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Calculator className="h-4 w-4" />
                Quick Revenue Estimate
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between">
                  <Label className="text-sm">Number of Clients</Label>
                  <span className="text-sm font-medium">{clientCount}</span>
                </div>
                <Slider
                  value={[clientCount]}
                  onValueChange={(v) => setClientCount(v[0])}
                  min={1}
                  max={50}
                  step={1}
                  className="w-full"
                />
              </div>
              
              {rate.unit !== "one-time" && rate.unit !== "month" && (
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <Label className="text-sm">
                      {rate.unit === "hour" ? "Hours per Week (per client)" : 
                       rate.unit === "day" ? "Days per Week (per client)" :
                       "Service Units per Week"}
                    </Label>
                    <span className="text-sm font-medium">{hoursPerWeek}</span>
                  </div>
                  <Slider
                    value={[hoursPerWeek]}
                    onValueChange={(v) => setHoursPerWeek(v[0])}
                    min={1}
                    max={40}
                    step={1}
                    className="w-full"
                  />
                </div>
              )}
              
              <div className="p-4 rounded-lg bg-primary/10 border border-primary/20">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Estimated Annual Revenue</span>
                  <span className="text-2xl font-bold text-primary">
                    ${estimatedRevenue.toLocaleString()}
                  </span>
                </div>
              </div>
              
              <div className="flex gap-2">
                <Button 
                  className="flex-1 gap-2"
                  onClick={() => {
                    onAddToCalculator(service, clientCount, hoursPerWeek);
                    setOpen(false);
                  }}
                >
                  <DollarSign className="h-4 w-4" />
                  Add to Dashboard
                </Button>
                <Button 
                  variant="outline"
                  className="flex-1 gap-2"
                  onClick={() => {
                    onEvaluate(service);
                    setOpen(false);
                  }}
                >
                  <ArrowRight className="h-4 w-4" />
                  Evaluate This Idea
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  );
}
