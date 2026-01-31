import { useState } from "react";
import { Layout } from "@/components/Layout";
import { SEOHead } from "@/components/SEOHead";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { 
  Heart, 
  Users, 
  Home, 
  Briefcase, 
  GraduationCap,
  Shield,
  Star,
  ArrowRight,
  ExternalLink,
  Download,
  Lightbulb,
  Target,
  Compass,
  Sparkles,
  Baby,
  School,
  Building2,
  Flower2,
  TreePine,
  Info
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Link } from "react-router-dom";

// Life Domains from Charting the LifeCourse
const LIFE_DOMAINS = [
  {
    id: "daily-life",
    name: "Daily Life & Employment",
    icon: Briefcase,
    color: "bg-blue-500",
    textColor: "text-blue-600",
    bgLight: "bg-blue-500/10",
    description: "Routines, daily activities, work, and meaningful contribution",
    questions: [
      "What does a good day look like?",
      "What activities bring meaning and purpose?",
      "What are aspirations for work or volunteering?",
      "What supports are needed for daily routines?"
    ],
    examples: [
      "Morning routines that support independence",
      "Competitive integrated employment goals",
      "Volunteer opportunities in the community",
      "Technology for task management"
    ]
  },
  {
    id: "community-living",
    name: "Community Living",
    icon: Home,
    color: "bg-green-500",
    textColor: "text-green-600",
    bgLight: "bg-green-500/10",
    description: "Where and how one lives, housing options, and daily living supports",
    questions: [
      "Where does the person want to live?",
      "Who do they want to live with?",
      "What supports are needed at home?",
      "How can the home environment be optimized?"
    ],
    examples: [
      "Independent living with remote support",
      "Shared living arrangements",
      "Home modifications for accessibility",
      "Smart home technology"
    ]
  },
  {
    id: "social",
    name: "Social & Spirituality",
    icon: Heart,
    color: "bg-pink-500",
    textColor: "text-pink-600",
    bgLight: "bg-pink-500/10",
    description: "Relationships, friendships, faith, and personal connections",
    questions: [
      "Who are the important people in their life?",
      "How do they connect with others?",
      "What community groups bring meaning?",
      "How are spiritual needs met?"
    ],
    examples: [
      "Peer support groups and friendships",
      "Faith community involvement",
      "Social clubs and hobby groups",
      "Dating and relationship support"
    ]
  },
  {
    id: "health",
    name: "Healthy Living",
    icon: Shield,
    color: "bg-red-500",
    textColor: "text-red-600",
    bgLight: "bg-red-500/10",
    description: "Physical, mental, and emotional wellness",
    questions: [
      "What are their health goals?",
      "How do they manage healthcare?",
      "What mental health supports are needed?",
      "How is wellness promoted daily?"
    ],
    examples: [
      "Regular medical appointments",
      "Mental health counseling access",
      "Exercise and nutrition programs",
      "Stress management strategies"
    ]
  },
  {
    id: "safety",
    name: "Safety & Security",
    icon: Shield,
    color: "bg-amber-500",
    textColor: "text-amber-600",
    bgLight: "bg-amber-500/10",
    description: "Being safe, feeling secure, and crisis prevention",
    questions: [
      "What makes them feel safe?",
      "What are potential safety concerns?",
      "How are emergencies handled?",
      "What crisis prevention is in place?"
    ],
    examples: [
      "Emergency response planning",
      "Behavioral crisis prevention",
      "Financial safety and protection",
      "Abuse prevention education"
    ]
  },
  {
    id: "citizenship",
    name: "Citizenship & Advocacy",
    icon: Star,
    color: "bg-purple-500",
    textColor: "text-purple-600",
    bgLight: "bg-purple-500/10",
    description: "Rights, self-advocacy, community participation, voting",
    questions: [
      "How do they exercise their rights?",
      "What advocacy support is needed?",
      "How are they involved in decisions?",
      "What civic activities interest them?"
    ],
    examples: [
      "Self-advocacy training",
      "Voting participation",
      "Speaking at public events",
      "Joining advocacy organizations"
    ]
  }
];

// Life Stages
const LIFE_STAGES = [
  {
    id: "early-childhood",
    name: "Early Childhood",
    age: "0-5 years",
    icon: Baby,
    focus: "Foundation building, early intervention, family support",
    keyActivities: [
      "Early intervention services",
      "Developmental screenings",
      "Family training and support",
      "Inclusive preschool preparation"
    ]
  },
  {
    id: "school-age",
    name: "School Age",
    age: "6-13 years",
    icon: School,
    focus: "Education, social development, skill building",
    keyActivities: [
      "IEP development and monitoring",
      "Social skills development",
      "Extracurricular activities",
      "Community connections"
    ]
  },
  {
    id: "transition",
    name: "Transition to Adulthood",
    age: "14-22 years",
    icon: GraduationCap,
    focus: "Career exploration, adult services planning",
    keyActivities: [
      "Transition planning in IEP",
      "Work experiences and internships",
      "Adult services enrollment",
      "Independent living skills"
    ]
  },
  {
    id: "adulthood",
    name: "Adulthood",
    age: "22-60 years",
    icon: Building2,
    focus: "Employment, independent living, relationships",
    keyActivities: [
      "Competitive employment",
      "Community living options",
      "Relationship development",
      "Financial independence"
    ]
  },
  {
    id: "aging",
    name: "Aging",
    age: "60+ years",
    icon: TreePine,
    focus: "Health management, legacy, continued engagement",
    keyActivities: [
      "Retirement planning",
      "Health and wellness focus",
      "Legacy and life review",
      "Continued community involvement"
    ]
  }
];

// LifeCourse Tools
const LIFECOURSE_TOOLS = [
  {
    name: "Life Trajectory",
    description: "Map current situation, vision, and path to get there",
    icon: Compass,
    use: "Goal setting and planning"
  },
  {
    name: "Star Tool",
    description: "Identify integrated supports across all life domains",
    icon: Star,
    use: "Resource mapping"
  },
  {
    name: "Life Domain Vision",
    description: "Explore what a good life looks like in each domain",
    icon: Target,
    use: "Person-centered planning"
  },
  {
    name: "Exploring Integrated Supports",
    description: "Blend natural, community, and paid supports",
    icon: Users,
    use: "Support coordination"
  }
];

export default function LifeCoursePage() {
  const [selectedDomain, setSelectedDomain] = useState<string | null>(null);

  return (
    <Layout>
      <SEOHead
        title="Charting the LifeCourse Framework | Ohio DODD"
        description="Explore the Charting the LifeCourse framework used by Ohio DODD. Life domains, life stages, and person-centered planning tools for individuals with developmental disabilities."
      />

      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 rounded-xl bg-primary/10">
              <Flower2 className="h-8 w-8 text-primary" />
            </div>
            <div>
              <h1 className="text-lg sm:text-2xl md:text-3xl font-bold whitespace-nowrap">Charting the LifeCourse</h1>
              <p className="text-xs sm:text-sm text-muted-foreground">Person-Centered Framework</p>
            </div>
          </div>
          
          <Alert className="bg-primary/5 border-primary/30">
            <Lightbulb className="h-4 w-4" />
            <AlertTitle>What is Charting the LifeCourse?</AlertTitle>
            <AlertDescription>
              Charting the LifeCourse is a framework developed at UMKC that helps individuals and families 
              think about life experiences and supports across all life stages. Ohio DODD has adopted this 
              framework for person-centered planning and waiver services.
            </AlertDescription>
          </Alert>
        </div>

        <Tabs defaultValue="domains" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 lg:w-auto lg:inline-grid">
            <TabsTrigger value="domains">Life Domains</TabsTrigger>
            <TabsTrigger value="stages">Life Stages</TabsTrigger>
            <TabsTrigger value="tools">Planning Tools</TabsTrigger>
            <TabsTrigger value="integration">DODD Integration</TabsTrigger>
          </TabsList>

          {/* Life Domains Tab */}
          <TabsContent value="domains" className="space-y-6">
            <p className="text-muted-foreground">
              The LifeCourse framework identifies six life domains that represent areas important to 
              everyone's quality of life. Click each domain to explore key questions and examples.
            </p>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {LIFE_DOMAINS.map((domain) => {
                const Icon = domain.icon;
                const isSelected = selectedDomain === domain.id;
                
                return (
                  <Card 
                    key={domain.id}
                    className={cn(
                      "cursor-pointer transition-all hover:shadow-lg",
                      isSelected && "ring-2 ring-primary"
                    )}
                    onClick={() => setSelectedDomain(isSelected ? null : domain.id)}
                  >
                    <CardHeader className="pb-2">
                      <div className="flex items-center gap-3">
                        <div className={cn("p-2 rounded-lg", domain.bgLight)}>
                          <Icon className={cn("h-5 w-5", domain.textColor)} />
                        </div>
                        <CardTitle className="text-lg">{domain.name}</CardTitle>
                      </div>
                      <CardDescription>{domain.description}</CardDescription>
                    </CardHeader>
                    
                    {isSelected && (
                      <CardContent className="space-y-4">
                        <div>
                          <h4 className="font-semibold text-sm mb-2 flex items-center gap-2">
                            <Lightbulb className="h-4 w-4 text-amber-500" />
                            Discovery Questions
                          </h4>
                          <ul className="space-y-1">
                            {domain.questions.map((q, idx) => (
                              <li key={idx} className="text-sm text-muted-foreground">• {q}</li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <h4 className="font-semibold text-sm mb-2 flex items-center gap-2">
                            <Sparkles className="h-4 w-4 text-green-500" />
                            Examples
                          </h4>
                          <ul className="space-y-1">
                            {domain.examples.map((ex, idx) => (
                              <li key={idx} className="text-sm text-muted-foreground">• {ex}</li>
                            ))}
                          </ul>
                        </div>
                      </CardContent>
                    )}
                  </Card>
                );
              })}
            </div>

            <Card className="bg-muted/50">
              <CardContent className="pt-6">
                <div className="flex items-start gap-4">
                  <Info className="h-5 w-5 text-muted-foreground mt-0.5" />
                  <div>
                    <h4 className="font-semibold mb-1">Integrated Support Star</h4>
                    <p className="text-sm text-muted-foreground">
                      For each life domain, consider three types of supports: <strong>Personal/Family</strong> (natural supports), 
                      <strong> Community</strong> (generic resources available to everyone), and <strong>Paid Services</strong> 
                      (DD-specific services). The goal is to build an integrated network of supports.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Life Stages Tab */}
          <TabsContent value="stages" className="space-y-6">
            <p className="text-muted-foreground">
              The LifeCourse framework recognizes that needs and priorities change across different life stages. 
              Planning should consider both current needs and future aspirations.
            </p>

            <div className="relative">
              {/* Timeline connector */}
              <div className="absolute left-[39px] top-0 bottom-0 w-0.5 bg-border hidden md:block" />
              
              <div className="space-y-4">
                {LIFE_STAGES.map((stage, idx) => {
                  const Icon = stage.icon;
                  return (
                    <Card key={stage.id} className="md:ml-12 relative">
                      {/* Timeline dot */}
                      <div className="hidden md:flex absolute -left-12 top-6 w-6 h-6 rounded-full bg-primary items-center justify-center">
                        <Icon className="h-3 w-3 text-primary-foreground" />
                      </div>
                      
                      <CardHeader className="pb-2">
                        <div className="flex items-center gap-3">
                          <div className="md:hidden p-2 rounded-lg bg-primary/10">
                            <Icon className="h-5 w-5 text-primary" />
                          </div>
                          <div>
                            <CardTitle className="text-lg">{stage.name}</CardTitle>
                            <Badge variant="outline" className="mt-1">{stage.age}</Badge>
                          </div>
                        </div>
                        <CardDescription className="mt-2">{stage.focus}</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <ul className="grid grid-cols-2 gap-2">
                          {stage.keyActivities.map((activity, actIdx) => (
                            <li key={actIdx} className="flex items-center gap-2 text-sm">
                              <ArrowRight className="h-3 w-3 text-primary" />
                              {activity}
                            </li>
                          ))}
                        </ul>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </div>
          </TabsContent>

          {/* Tools Tab */}
          <TabsContent value="tools" className="space-y-6">
            <p className="text-muted-foreground">
              The LifeCourse framework includes several planning tools that can be used by individuals, 
              families, and support teams for person-centered planning.
            </p>

            <div className="grid gap-4 md:grid-cols-2">
              {LIFECOURSE_TOOLS.map((tool) => {
                const Icon = tool.icon;
                return (
                  <Card key={tool.name}>
                    <CardHeader>
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-primary/10">
                          <Icon className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <CardTitle className="text-lg">{tool.name}</CardTitle>
                          <Badge variant="secondary" className="mt-1">{tool.use}</Badge>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground">{tool.description}</p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Access Official LifeCourse Tools</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button variant="outline" className="w-full justify-start" asChild>
                  <a 
                    href="https://www.lifecoursetools.com/lifecourse-library/" 
                    target="_blank" 
                    rel="noopener noreferrer"
                  >
                    <ExternalLink className="h-4 w-4 mr-2" />
                    LifeCourse Tools Library (UMKC)
                  </a>
                </Button>
                <Button variant="outline" className="w-full justify-start" asChild>
                  <a 
                    href="https://dodd.ohio.gov/wps/portal/gov/dodd/about-us/resources/charting-the-lifecourse" 
                    target="_blank" 
                    rel="noopener noreferrer"
                  >
                    <ExternalLink className="h-4 w-4 mr-2" />
                    Ohio DODD LifeCourse Resources
                  </a>
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* DODD Integration Tab */}
          <TabsContent value="integration" className="space-y-6">
            <Alert>
              <Info className="h-4 w-4" />
              <AlertTitle>Ohio DODD & LifeCourse</AlertTitle>
              <AlertDescription>
                Ohio DODD has integrated the Charting the LifeCourse framework into its person-centered 
                planning process, waiver services, and provider expectations.
              </AlertDescription>
            </Alert>

            <Accordion type="single" collapsible className="w-full">
              <AccordionItem value="isp">
                <AccordionTrigger>Individual Service Plan (ISP)</AccordionTrigger>
                <AccordionContent className="space-y-2">
                  <p className="text-sm text-muted-foreground">
                    The ISP process incorporates LifeCourse principles by:
                  </p>
                  <ul className="text-sm space-y-1">
                    <li>• Exploring the person's vision across all life domains</li>
                    <li>• Identifying integrated supports (personal, community, paid)</li>
                    <li>• Setting goals that align with the person's desired life trajectory</li>
                    <li>• Recognizing the person as the expert on their own life</li>
                  </ul>
                </AccordionContent>
              </AccordionItem>
              
              <AccordionItem value="waiver">
                <AccordionTrigger>Waiver Services Alignment</AccordionTrigger>
                <AccordionContent className="space-y-2">
                  <p className="text-sm text-muted-foreground">
                    Ohio's waivers are designed to support all life domains:
                  </p>
                  <ul className="text-sm space-y-1">
                    <li>• <strong>Daily Life & Employment:</strong> Vocational services, career planning</li>
                    <li>• <strong>Community Living:</strong> Residential services, home mods</li>
                    <li>• <strong>Social:</strong> Community integration, adult day</li>
                    <li>• <strong>Healthy Living:</strong> Nursing, nutrition consultation</li>
                    <li>• <strong>Safety:</strong> Remote support, behavioral supports</li>
                    <li>• <strong>Citizenship:</strong> Self-advocacy support</li>
                  </ul>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="provider">
                <AccordionTrigger>Provider Expectations</AccordionTrigger>
                <AccordionContent className="space-y-2">
                  <p className="text-sm text-muted-foreground">
                    DODD expects providers to embrace LifeCourse principles:
                  </p>
                  <ul className="text-sm space-y-1">
                    <li>• Support people to have meaningful days, not just "busy" days</li>
                    <li>• Help people build natural supports and community connections</li>
                    <li>• Focus on building skills, not creating dependency</li>
                    <li>• Recognize and support people's citizenship and rights</li>
                    <li>• Partner with families as allies</li>
                  </ul>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="training">
                <AccordionTrigger>Training Requirements</AccordionTrigger>
                <AccordionContent className="space-y-2">
                  <p className="text-sm text-muted-foreground">
                    DSPs and supervisors should understand LifeCourse concepts:
                  </p>
                  <ul className="text-sm space-y-1">
                    <li>• Person-centered thinking and planning</li>
                    <li>• Presumption of competence</li>
                    <li>• Building integrated support networks</li>
                    <li>• Community connector skills</li>
                  </ul>
                  <Button asChild className="mt-4">
                    <Link to="/training">
                      View Training Requirements
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                  </Button>
                </AccordionContent>
              </AccordionItem>
            </Accordion>

            <div className="grid md:grid-cols-3 gap-4">
              <Button variant="outline" className="h-auto py-4 flex-col" asChild>
                <Link to="/waiver-comparison">
                  <Users className="h-5 w-5 mb-2" />
                  <span>Compare Waivers</span>
                  <span className="text-xs text-muted-foreground">Service options</span>
                </Link>
              </Button>
              <Button variant="outline" className="h-auto py-4 flex-col" asChild>
                <Link to="/billable-services">
                  <Briefcase className="h-5 w-5 mb-2" />
                  <span>Billable Services</span>
                  <span className="text-xs text-muted-foreground">Revenue guide</span>
                </Link>
              </Button>
              <Button variant="outline" className="h-auto py-4 flex-col" asChild>
                <Link to="/resources">
                  <Download className="h-5 w-5 mb-2" />
                  <span>DODD Resources</span>
                  <span className="text-xs text-muted-foreground">Official documents</span>
                </Link>
              </Button>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}
