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
  Info
} from "lucide-react";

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

export function BillableServicesSection() {
  const [expandedCategories, setExpandedCategories] = useState<string[]>([]);

  return (
    <ScrollAnimation variant="fadeUp" delay={0.3}>
      <Card className="mt-8 bg-card border-primary/20">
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
                  Official waiver services • Many providers leave money on the table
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
                <strong className="text-foreground">Demo Data:</strong> Rates shown are estimates based on 2024-2025 Ohio DODD waiver reimbursement schedules. 
                Actual rates vary by county and provider type. Services marked with{" "}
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
                      {category.services.map((service, idx) => (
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
                              <div className="flex flex-wrap gap-1">
                                {service.waivers.map((waiver) => (
                                  <Badge key={waiver} variant="outline" className="text-xs bg-background">
                                    {waiver}
                                  </Badge>
                                ))}
                              </div>
                              {service.tip && (
                                <div className="mt-3 p-2 rounded bg-accent/10 border border-accent/20">
                                  <p className="text-xs text-accent flex items-start gap-2">
                                    <TrendingUp className="h-3 w-3 shrink-0 mt-0.5" />
                                    <span><strong>Pro Tip:</strong> {service.tip}</span>
                                  </p>
                                </div>
                              )}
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
                      ))}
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
              <a href="#contact" className="text-accent hover:underline font-medium">
                Schedule a billing review →
              </a>
            </p>
          </div>
        </CardContent>
      </Card>
    </ScrollAnimation>
  );
}
