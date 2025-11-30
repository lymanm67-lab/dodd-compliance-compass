import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { ScrollAnimation } from "@/components/ScrollAnimation";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  DollarSign, 
  AlertTriangle,
  TrendingUp,
  Home,
  Briefcase,
  Car,
  Heart,
  Wrench,
  Users,
  Info,
  PlayCircle,
  ArrowRight,
  BarChart3,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { ServiceScenario, ServiceScenarioData } from "@/components/billable/ServiceScenario";
import { RevenueDashboard, RevenueItem } from "@/components/billable/RevenueDashboard";
import { useRevenueCalculator } from "@/hooks/useRevenueCalculator";

interface BillableService {
  name: string;
  description: string;
  waivers: string[];
  underUtilized: boolean;
  demoRate?: string;
  demoAnnual?: string;
  tip?: string;
}

interface ServiceCategory {
  id: string;
  name: string;
  icon: React.ElementType;
  description: string;
  services: BillableService[];
}

const serviceCategories: ServiceCategory[] = [
  {
    id: "personal-care",
    name: "Personal Care & Home Support",
    icon: Home,
    description: "Daily living assistance and home-based support services",
    services: [
      {
        name: "Homemaker/Personal Care (HPC)",
        description: "Assistance with daily living activities including bathing, dressing, meal preparation, and light housekeeping",
        waivers: ["IO", "Level 1", "SELF"],
        underUtilized: false,
        demoRate: "$18.50 - $22.00/hr",
        demoAnnual: "$15,000 - $45,000"
      },
      {
        name: "Participant-Directed HPC",
        description: "Self-directed personal care where individuals hire and manage their own caregivers",
        waivers: ["IO", "Level 1", "SELF"],
        underUtilized: true,
        demoRate: "$15.00 - $18.00/hr",
        demoAnnual: "$12,000 - $35,000",
        tip: "Many families don't know they can hire family members as paid caregivers under certain conditions"
      },
      {
        name: "Ohio Shared Living",
        description: "Live-in caregiver arrangement where provider shares their home with the individual",
        waivers: ["IO"],
        underUtilized: true,
        demoRate: "$75 - $150/day",
        demoAnnual: "$27,000 - $55,000",
        tip: "Often overlooked as an alternative to group homes with potential cost savings"
      },
      {
        name: "Community Respite",
        description: "Short-term relief for primary caregivers in community settings",
        waivers: ["IO", "Level 1", "SELF"],
        underUtilized: true,
        demoRate: "$15.00 - $20.00/hr",
        demoAnnual: "$2,000 - $8,000",
        tip: "Underutilized by families who don't realize respite is a billable service"
      },
      {
        name: "Residential Respite",
        description: "Overnight respite care in a licensed residential facility",
        waivers: ["IO"],
        underUtilized: true,
        demoRate: "$200 - $350/day",
        demoAnnual: "$3,000 - $10,000",
        tip: "Great for planned family vacations or caregiver emergencies"
      }
    ]
  },
  {
    id: "employment",
    name: "Employment & Day Services",
    icon: Briefcase,
    description: "Work-related support and structured day programming",
    services: [
      {
        name: "Adult Day Support",
        description: "Structured day program activities focused on skill development and community integration",
        waivers: ["IO", "Level 1"],
        underUtilized: false,
        demoRate: "$45 - $85/day",
        demoAnnual: "$10,000 - $20,000"
      },
      {
        name: "Vocational Habilitation",
        description: "Pre-employment training and work readiness skill development",
        waivers: ["IO", "Level 1"],
        underUtilized: true,
        demoRate: "$12.00 - $18.00/hr",
        demoAnnual: "$5,000 - $15,000",
        tip: "Can be billed alongside other employment services for comprehensive support"
      },
      {
        name: "Career Planning",
        description: "Assessment and planning services to identify employment goals and pathways",
        waivers: ["IO", "Level 1", "SELF"],
        underUtilized: true,
        demoRate: "$50 - $75/hr",
        demoAnnual: "$1,500 - $4,000",
        tip: "Limited hours available but often not maximized by providers"
      },
      {
        name: "Individual Employment Support",
        description: "Job coaching and support for competitive integrated employment",
        waivers: ["IO", "Level 1", "SELF"],
        underUtilized: true,
        demoRate: "$18.00 - $25.00/hr",
        demoAnnual: "$8,000 - $20,000",
        tip: "High demand service as Employment First initiatives expand"
      },
      {
        name: "Group Employment Support",
        description: "Supported employment in group settings like enclaves or mobile work crews",
        waivers: ["IO"],
        underUtilized: false,
        demoRate: "$15.00 - $20.00/hr",
        demoAnnual: "$6,000 - $15,000"
      }
    ]
  },
  {
    id: "transportation",
    name: "Transportation Services",
    icon: Car,
    description: "Getting individuals where they need to go",
    services: [
      {
        name: "Non-Medical Transportation",
        description: "Transportation to day programs, employment, and community activities",
        waivers: ["IO", "Level 1", "SELF"],
        underUtilized: true,
        demoRate: "$0.58 - $0.67/mile",
        demoAnnual: "$3,000 - $8,000",
        tip: "Many providers don't bill mileage correctly or track all eligible trips"
      },
      {
        name: "Transportation (Staffed)",
        description: "Transportation with staff support for individuals requiring assistance during travel",
        waivers: ["IO"],
        underUtilized: true,
        demoRate: "$12.00 - $18.00/hr + mileage",
        demoAnnual: "$5,000 - $12,000",
        tip: "Can bill staff time in addition to mileage when support is needed"
      },
      {
        name: "Self-Directed Transportation",
        description: "Participant-directed transportation budget for flexibility",
        waivers: ["IO", "SELF"],
        underUtilized: true,
        demoRate: "Budget-based",
        demoAnnual: "$2,000 - $6,000",
        tip: "Allows individuals to choose their own transportation options"
      },
      {
        name: "Vehicle Modification",
        description: "Adaptations to vehicles for accessibility (lifts, hand controls, etc.)",
        waivers: ["IO", "Level 1", "SELF"],
        underUtilized: true,
        demoRate: "Up to $10,000/5 years",
        demoAnnual: "One-time",
        tip: "Often forgotten during ISP planning but can significantly improve independence"
      }
    ]
  },
  {
    id: "health",
    name: "Health & Medical Services",
    icon: Heart,
    description: "Healthcare support and medical-related services",
    services: [
      {
        name: "Waiver Nursing",
        description: "Skilled nursing services beyond what Medicaid State Plan covers",
        waivers: ["IO"],
        underUtilized: false,
        demoRate: "$35 - $55/hr",
        demoAnnual: "$10,000 - $50,000"
      },
      {
        name: "Waiver Nursing Delegation",
        description: "RN delegation of nursing tasks to unlicensed staff with oversight",
        waivers: ["IO"],
        underUtilized: true,
        demoRate: "$45 - $65/hr",
        demoAnnual: "$2,000 - $8,000",
        tip: "Allows DSPs to perform certain nursing tasks, reducing RN costs"
      },
      {
        name: "Nutrition Services",
        description: "Dietary assessment, meal planning, and nutrition education",
        waivers: ["IO", "Level 1", "SELF"],
        underUtilized: true,
        demoRate: "$50 - $75/hr",
        demoAnnual: "$500 - $2,000",
        tip: "Rarely utilized but valuable for individuals with dietary restrictions or weight management needs"
      },
      {
        name: "Health Care Assessment",
        description: "Comprehensive health assessment to identify medical needs and coordinate care",
        waivers: ["IO"],
        underUtilized: true,
        demoRate: "$150 - $300/assessment",
        demoAnnual: "$300 - $600",
        tip: "Annual assessments often not billed even when completed"
      },
      {
        name: "Home Delivered Meals",
        description: "Nutritious meals delivered to individuals who cannot prepare meals independently",
        waivers: ["IO", "Level 1", "SELF"],
        underUtilized: true,
        demoRate: "$8 - $12/meal",
        demoAnnual: "$2,000 - $4,000",
        tip: "Can supplement HPC services and reduce caregiver burden"
      }
    ]
  },
  {
    id: "specialized",
    name: "Specialized Services & Equipment",
    icon: Wrench,
    description: "Adaptive equipment and specialized support services",
    services: [
      {
        name: "Remote Support & Equipment",
        description: "Technology-based monitoring and support for independent living",
        waivers: ["IO", "Level 1", "SELF"],
        underUtilized: true,
        demoRate: "$50 - $200/month equipment + monitoring",
        demoAnnual: "$3,000 - $10,000",
        tip: "Growing service area with new technology options - can reduce HPC hours while maintaining safety"
      },
      {
        name: "Specialized Medical Equipment & Supplies",
        description: "Adaptive equipment and medical supplies not covered by Medicaid State Plan",
        waivers: ["IO", "Level 1", "SELF"],
        underUtilized: true,
        demoRate: "Varies by item",
        demoAnnual: "$1,000 - $5,000",
        tip: "Many items can be billed that families purchase out-of-pocket"
      },
      {
        name: "Environmental Accessibility Adaptations",
        description: "Home modifications for accessibility (ramps, grab bars, bathroom modifications)",
        waivers: ["IO", "Level 1", "SELF"],
        underUtilized: true,
        demoRate: "Up to $10,000/5 years",
        demoAnnual: "One-time",
        tip: "Often not considered during ISP planning but can enable independent living"
      },
      {
        name: "Assistive Technology",
        description: "Devices and equipment to increase independence (AAC devices, adaptive switches, etc.)",
        waivers: ["IO", "Level 1", "SELF"],
        underUtilized: true,
        demoRate: "Up to $5,000/year",
        demoAnnual: "$1,000 - $5,000",
        tip: "Technology rapidly evolving - many new options available"
      },
      {
        name: "Assistive Technology — Service Animal Training",
        description: "Training for service animals to assist individuals with disabilities",
        waivers: ["IO"],
        underUtilized: true,
        demoRate: "Up to $15,000",
        demoAnnual: "One-time",
        tip: "Rarely utilized but can provide significant support for qualified individuals"
      }
    ]
  },
  {
    id: "community",
    name: "Community & Support Services",
    icon: Users,
    description: "Integration, communication, and financial support services",
    services: [
      {
        name: "Money Management",
        description: "Assistance with budgeting, bill paying, and financial planning",
        waivers: ["IO", "Level 1"],
        underUtilized: true,
        demoRate: "$15.00 - $20.00/hr",
        demoAnnual: "$1,500 - $4,000",
        tip: "Frequently missed! Many individuals need this service but it's not included in their ISP"
      },
      {
        name: "Interpreter Services",
        description: "Sign language or foreign language interpretation for service delivery",
        waivers: ["IO", "Level 1", "SELF"],
        underUtilized: true,
        demoRate: "$25 - $50/hr",
        demoAnnual: "$1,000 - $5,000",
        tip: "Critical for individuals with hearing impairments or non-English speakers"
      }
    ]
  }
];

// Calculate totals for demo data
const totalServices = serviceCategories.reduce((acc, cat) => acc + cat.services.length, 0);
const underUtilizedCount = serviceCategories.reduce(
  (acc, cat) => acc + cat.services.filter(s => s.underUtilized).length, 
  0
);

// Parse rate for revenue calculation
const parseRateForRevenue = (rate: string, hoursPerWeek: number, clientCount: number): number => {
  const numbers = rate.match(/[\d.]+/g);
  if (!numbers || numbers.length === 0) return 0;
  
  const min = parseFloat(numbers[0]);
  const max = numbers.length > 1 ? parseFloat(numbers[1]) : min;
  const avgRate = (min + max) / 2;
  
  if (rate.includes("/hr")) {
    return avgRate * hoursPerWeek * clientCount * 52;
  } else if (rate.includes("/day")) {
    return avgRate * (hoursPerWeek / 8) * clientCount * 52;
  } else if (rate.includes("/mile")) {
    return avgRate * hoursPerWeek * 20 * clientCount * 52;
  } else if (rate.includes("/month")) {
    return avgRate * clientCount * 12;
  } else if (rate.includes("/meal")) {
    return avgRate * 2 * clientCount * 365;
  } else if (rate.includes("/assessment")) {
    return avgRate * clientCount * 2;
  }
  return avgRate * clientCount;
};

export function BillableServicesSection() {
  const [expandedCategories, setExpandedCategories] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState("services");
  const navigate = useNavigate();
  const { items, addItem, removeItem, clearAll } = useRevenueCalculator();
  
  const handleAddToCalculator = (service: ServiceScenarioData, clientCount: number, hoursPerWeek: number) => {
    const estimatedAnnual = parseRateForRevenue(service.demoRate, hoursPerWeek, clientCount);
    addItem({
      serviceName: service.serviceName,
      clientCount,
      hoursPerWeek,
      estimatedAnnual,
    });
  };
  
  const handleEvaluate = (service: ServiceScenarioData) => {
    // Pre-fill idea evaluator with service info
    const prefillData = {
      ideaCategory: "new_service",
      description: `Add ${service.serviceName} to our service offerings. ${service.description}${service.tip ? ` Pro tip: ${service.tip}` : ""}`,
    };
    
    // Store in sessionStorage to pass to Idea Evaluator
    sessionStorage.setItem("idea-evaluator-prefill", JSON.stringify(prefillData));
    toast.success(`Evaluating ${service.serviceName}...`);
    navigate("/idea-evaluator");
  };

  return (
    <ScrollAnimation variant="fadeUp" delay={0.3}>
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <TabsList>
            <TabsTrigger value="services" className="gap-2">
              <DollarSign className="h-4 w-4" />
              Services Guide
            </TabsTrigger>
            <TabsTrigger value="calculator" className="gap-2">
              <BarChart3 className="h-4 w-4" />
              Revenue Calculator
            </TabsTrigger>
          </TabsList>
          
          <RevenueDashboard 
            items={items}
            onRemoveItem={removeItem}
            onClearAll={clearAll}
          />
        </div>
        
        <TabsContent value="services">
          <Card className="bg-card border-primary/20">
            <CardContent className="p-6 md:p-8">
              {/* Header */}
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                    <DollarSign className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-display text-xl font-bold text-foreground">
                      Ohio DODD Billable Services Guide
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      Interactive scenarios • Click any service to explore revenue potential
                    </p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <Badge variant="outline" className="bg-primary/5">
                    {totalServices} Services
                  </Badge>
                  <Badge variant="outline" className="bg-destructive/10 text-destructive border-destructive/20">
                    <AlertTriangle className="h-3 w-3 mr-1" />
                    {underUtilizedCount} Under-Billed
                  </Badge>
                </div>
              </div>

              {/* Info Box */}
              <div className="mb-6 p-4 rounded-lg bg-muted/50 border border-border/50">
                <div className="flex items-start gap-3">
                  <Info className="h-5 w-5 text-muted-foreground shrink-0 mt-0.5" />
                  <div className="text-sm text-muted-foreground">
                    <strong className="text-foreground">Interactive Scenarios:</strong> Click "View Scenario" on any service to see a real-world example, 
                    calculate potential revenue, and evaluate the opportunity using our SCALE framework. Services marked with{" "}
                    <Badge variant="outline" className="bg-destructive/10 text-destructive border-destructive/20 text-xs mx-1">
                      Under-Billed
                    </Badge>
                    are commonly missed by providers.
                  </div>
                </div>
              </div>

              {/* Service Categories Accordion */}
              <Accordion 
                type="multiple" 
                value={expandedCategories}
                onValueChange={setExpandedCategories}
                className="space-y-3"
              >
                {serviceCategories.map((category) => {
                  const CategoryIcon = category.icon;
                  const underBilledInCategory = category.services.filter(s => s.underUtilized).length;
                  
                  return (
                    <AccordionItem 
                      key={category.id} 
                      value={category.id}
                      className="border border-border/50 rounded-lg overflow-hidden bg-background"
                    >
                      <AccordionTrigger className="px-4 py-3 hover:bg-muted/50 hover:no-underline">
                        <div className="flex items-center gap-3 text-left">
                          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                            <CategoryIcon className="h-5 w-5 text-primary" />
                          </div>
                          <div className="flex-grow">
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-foreground">{category.name}</span>
                              <Badge variant="secondary" className="text-xs">
                                {category.services.length} services
                              </Badge>
                              {underBilledInCategory > 0 && (
                                <Badge variant="outline" className="bg-destructive/10 text-destructive border-destructive/20 text-xs">
                                  {underBilledInCategory} under-billed
                                </Badge>
                              )}
                            </div>
                            <p className="text-sm text-muted-foreground">{category.description}</p>
                          </div>
                        </div>
                      </AccordionTrigger>
                      <AccordionContent className="px-4 pb-4">
                        <div className="space-y-3 pt-2">
                          {category.services.map((service, idx) => {
                            const scenarioData: ServiceScenarioData = {
                              serviceName: service.name,
                              description: service.description,
                              waivers: service.waivers,
                              underUtilized: service.underUtilized,
                              demoRate: service.demoRate || "",
                              demoAnnual: service.demoAnnual || "",
                              tip: service.tip,
                            };
                            
                            return (
                              <div 
                                key={idx}
                                className={`p-4 rounded-lg border transition-colors ${
                                  service.underUtilized 
                                    ? "bg-destructive/5 border-destructive/20" 
                                    : "bg-muted/30 border-border/50"
                                }`}
                              >
                                <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-3">
                                  <div className="flex-grow">
                                    <div className="flex items-center gap-2 mb-1">
                                      <h4 className="font-semibold text-foreground">{service.name}</h4>
                                      {service.underUtilized && (
                                        <Badge variant="outline" className="bg-destructive/10 text-destructive border-destructive/20 text-xs">
                                          <AlertTriangle className="h-3 w-3 mr-1" />
                                          Under-Billed
                                        </Badge>
                                      )}
                                    </div>
                                    <p className="text-sm text-muted-foreground mb-2">{service.description}</p>
                                    <div className="flex flex-wrap gap-1 mb-3">
                                      {service.waivers.map((waiver) => (
                                        <Badge key={waiver} variant="outline" className="text-xs bg-background">
                                          {waiver}
                                        </Badge>
                                      ))}
                                    </div>
                                    {service.tip && (
                                      <div className="p-2 rounded bg-accent/10 border border-accent/20 mb-3">
                                        <p className="text-xs text-accent flex items-start gap-2">
                                          <TrendingUp className="h-3 w-3 shrink-0 mt-0.5" />
                                          <span><strong>Pro Tip:</strong> {service.tip}</span>
                                        </p>
                                      </div>
                                    )}
                                    
                                    {/* Action Buttons */}
                                    <div className="flex flex-wrap gap-2">
                                      <ServiceScenario 
                                        service={scenarioData}
                                        onAddToCalculator={handleAddToCalculator}
                                        onEvaluate={handleEvaluate}
                                      />
                                      <Button 
                                        variant="outline" 
                                        size="sm" 
                                        className="gap-1"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          handleEvaluate(scenarioData);
                                        }}
                                      >
                                        <ArrowRight className="h-4 w-4" />
                                        Evaluate Idea
                                      </Button>
                                    </div>
                                  </div>
                                  <div className="md:text-right shrink-0">
                                    <div className="text-sm">
                                      <span className="text-muted-foreground">Rate: </span>
                                      <span className="font-medium text-foreground">{service.demoRate}</span>
                                    </div>
                                    {service.demoAnnual && (
                                      <div className="text-sm">
                                        <span className="text-muted-foreground">Est. Annual: </span>
                                        <span className="font-medium text-accent">{service.demoAnnual}</span>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </AccordionContent>
                    </AccordionItem>
                  );
                })}
              </Accordion>

              {/* Bottom CTA */}
              <div className="mt-6 p-4 rounded-lg bg-gradient-to-r from-primary/5 to-accent/5 border border-primary/20">
                <p className="text-sm text-muted-foreground text-center">
                  <strong className="text-foreground">Not maximizing your billing?</strong> Our compliance advisors 
                  can review your service plans and identify opportunities you may be missing.{" "}
                  <a href="/consultation" className="text-accent hover:underline font-medium">
                    Schedule a billing review →
                  </a>
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="calculator">
          <Card className="bg-card border-primary/20">
            <CardContent className="p-6 md:p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center">
                  <BarChart3 className="h-6 w-6 text-accent" />
                </div>
                <div>
                  <h3 className="font-display text-xl font-bold text-foreground">
                    Revenue Calculator
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Add services from the guide to calculate potential revenue
                  </p>
                </div>
              </div>
              
              {items.length > 0 ? (
                <div className="space-y-4">
                  {/* Summary */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Card className="bg-primary/5 border-primary/20">
                      <CardContent className="p-4">
                        <p className="text-sm text-muted-foreground">Total Potential Revenue</p>
                        <p className="text-3xl font-bold text-primary">
                          ${items.reduce((sum, i) => sum + i.estimatedAnnual, 0).toLocaleString()}
                        </p>
                        <p className="text-xs text-muted-foreground">per year</p>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardContent className="p-4">
                        <p className="text-sm text-muted-foreground">Services Selected</p>
                        <p className="text-3xl font-bold">{items.length}</p>
                        <p className="text-xs text-muted-foreground">billable services</p>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardContent className="p-4">
                        <p className="text-sm text-muted-foreground">Total Clients</p>
                        <p className="text-3xl font-bold">
                          {items.reduce((sum, i) => sum + i.clientCount, 0)}
                        </p>
                        <p className="text-xs text-muted-foreground">across all services</p>
                      </CardContent>
                    </Card>
                  </div>
                  
                  {/* Items List */}
                  <div className="space-y-2">
                    {items.map((item) => (
                      <div key={item.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50 border">
                        <div>
                          <p className="font-medium">{item.serviceName}</p>
                          <p className="text-sm text-muted-foreground">
                            {item.clientCount} clients • {item.hoursPerWeek} hrs/week
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-semibold text-accent">
                            ${item.estimatedAnnual.toLocaleString()}/yr
                          </span>
                          <Button variant="ghost" size="sm" onClick={() => removeItem(item.id)}>
                            ×
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  <div className="flex gap-3 justify-end">
                    <Button variant="outline" onClick={clearAll}>Clear All</Button>
                    <Button onClick={() => navigate("/consultation")} className="gap-2">
                      Schedule Billing Review
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="text-center py-12">
                  <DollarSign className="h-12 w-12 mx-auto mb-4 text-muted-foreground/50" />
                  <p className="text-muted-foreground mb-4">
                    No services added yet. Browse the Services Guide tab and click "View Scenario" 
                    on any service to add it to your calculator.
                  </p>
                  <Button variant="outline" onClick={() => setActiveTab("services")}>
                    Browse Services
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </ScrollAnimation>
  );
}
