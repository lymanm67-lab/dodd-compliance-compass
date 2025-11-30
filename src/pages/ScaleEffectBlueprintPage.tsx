import { useState } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { PageSEOConfig } from "@/components/seo/PageSEO";
import { HowToSchema } from "@/components/seo/StructuredData";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Building2, 
  Shield, 
  Users, 
  Crown, 
  Star,
  CheckCircle2,
  AlertCircle,
  Circle,
  ArrowRight,
  Target,
  Lightbulb,
  BookOpen,
  TrendingUp,
  FileText
} from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { domains } from "@/complianceContent";
import { motion } from "framer-motion";

const iconMap: Record<string, React.ElementType> = {
  Structure: Building2,
  Compliance: Shield,
  Accountability: Users,
  Leadership: Crown,
  Excellence: Star,
};

interface BlueprintStrategy {
  level: "green" | "yellow" | "red";
  title: string;
  description: string;
  actions: string[];
  timeline: string;
  expectedOutcome: string;
}

const blueprintStrategies: Record<string, BlueprintStrategy[]> = {
  structure: [
    {
      level: "green",
      title: "Optimize & Scale",
      description: "Your structural foundation is solid. Focus on efficiency and scalability.",
      actions: [
        "Implement digital policy management for instant updates",
        "Create policy templates for new programs",
        "Develop self-audit checklists for staff",
        "Establish cross-training matrices"
      ],
      timeline: "Ongoing maintenance",
      expectedOutcome: "Reduced audit prep time by 50%"
    },
    {
      level: "yellow",
      title: "Strengthen Foundations",
      description: "Some structural gaps exist. Address these before they become citations.",
      actions: [
        "Audit all policies against current OAC requirements",
        "Update organizational chart with clear reporting lines",
        "Create missing job descriptions",
        "Implement annual policy review calendar"
      ],
      timeline: "30-60 days",
      expectedOutcome: "Eliminate 80% of structure-related citations"
    },
    {
      level: "red",
      title: "Emergency Rebuild",
      description: "Critical structural issues require immediate attention.",
      actions: [
        "Complete policy gap analysis within 7 days",
        "Develop emergency policy manual",
        "Create documented chain of command",
        "Establish policy acknowledgment system"
      ],
      timeline: "Immediate - 30 days",
      expectedOutcome: "Survey-ready structure within 30 days"
    }
  ],
  compliance: [
    {
      level: "green",
      title: "Proactive Excellence",
      description: "Compliance systems are working. Move from reactive to proactive.",
      actions: [
        "Implement predictive compliance tracking",
        "Create compliance dashboards for leadership",
        "Develop peer audit program",
        "Build compliance culture training"
      ],
      timeline: "Quarterly improvements",
      expectedOutcome: "Zero deficiencies at next survey"
    },
    {
      level: "yellow",
      title: "Close the Gaps",
      description: "Compliance gaps need attention before surveyors find them.",
      actions: [
        "Run certification expiration audit",
        "Review MUI reporting timelines",
        "Verify background check compliance",
        "Update billing documentation systems"
      ],
      timeline: "30-45 days",
      expectedOutcome: "Compliance rate above 95%"
    },
    {
      level: "red",
      title: "Compliance Recovery",
      description: "Significant risks detected. Implement emergency protocols.",
      actions: [
        "Complete staff certification audit within 48 hours",
        "Establish emergency MUI review process",
        "Verify all background checks immediately",
        "Engage compliance consultant for intensive support"
      ],
      timeline: "Immediate - 14 days",
      expectedOutcome: "Risk mitigation and survey readiness"
    }
  ],
  accountability: [
    {
      level: "green",
      title: "Performance Culture",
      description: "Staff accountability is strong. Enhance your competitive advantage.",
      actions: [
        "Implement recognition and rewards program",
        "Create career development pathways",
        "Build peer mentorship program",
        "Develop leadership pipeline"
      ],
      timeline: "Ongoing enhancement",
      expectedOutcome: "Industry-leading retention rates"
    },
    {
      level: "yellow",
      title: "Systematic Improvement",
      description: "Accountability systems need strengthening.",
      actions: [
        "Review and update training completion tracking",
        "Implement regular performance check-ins",
        "Create supervision documentation templates",
        "Establish clear performance expectations"
      ],
      timeline: "30-60 days",
      expectedOutcome: "Documented accountability for all staff"
    },
    {
      level: "red",
      title: "Accountability Overhaul",
      description: "Training and performance gaps create significant risk.",
      actions: [
        "Complete training records audit immediately",
        "Implement emergency supervision schedule",
        "Create performance improvement protocols",
        "Document all staff interactions"
      ],
      timeline: "Immediate - 21 days",
      expectedOutcome: "Complete training and supervision documentation"
    }
  ],
  leadership: [
    {
      level: "green",
      title: "Leadership Excellence",
      description: "Strong leadership foundation. Focus on succession and growth.",
      actions: [
        "Develop formal succession plan",
        "Create leadership development program",
        "Implement 360-degree feedback",
        "Build strategic planning capacity"
      ],
      timeline: "6-12 month roadmap",
      expectedOutcome: "Leadership continuity and growth"
    },
    {
      level: "yellow",
      title: "Leadership Development",
      description: "Leadership infrastructure needs attention.",
      actions: [
        "Identify and document key person dependencies",
        "Create emergency succession protocols",
        "Implement leadership training program",
        "Develop cross-functional leadership skills"
      ],
      timeline: "60-90 days",
      expectedOutcome: "Reduced key person risk"
    },
    {
      level: "red",
      title: "Leadership Stabilization",
      description: "Leadership gaps threaten organizational stability.",
      actions: [
        "Document critical leadership functions immediately",
        "Create emergency leadership backup plan",
        "Identify interim leadership candidates",
        "Engage executive coaching support"
      ],
      timeline: "Immediate - 30 days",
      expectedOutcome: "Leadership continuity assured"
    }
  ],
  excellence: [
    {
      level: "green",
      title: "Excellence Amplification",
      description: "Service quality is strong. Document and replicate success.",
      actions: [
        "Create service excellence playbooks",
        "Implement outcome tracking dashboards",
        "Develop best practice sharing programs",
        "Build continuous improvement culture"
      ],
      timeline: "Ongoing enhancement",
      expectedOutcome: "Documented excellence across all programs"
    },
    {
      level: "yellow",
      title: "Quality Enhancement",
      description: "Service quality systems need strengthening.",
      actions: [
        "Review individual outcome documentation",
        "Implement quality metrics tracking",
        "Create person-centered service protocols",
        "Develop staff quality training"
      ],
      timeline: "30-60 days",
      expectedOutcome: "Measurable quality improvements"
    },
    {
      level: "red",
      title: "Quality Recovery",
      description: "Service quality gaps require immediate attention.",
      actions: [
        "Audit all individual outcomes immediately",
        "Implement emergency quality protocols",
        "Create individual-focused service plans",
        "Engage quality improvement specialist"
      ],
      timeline: "Immediate - 21 days",
      expectedOutcome: "Quality metrics at compliance levels"
    }
  ]
};

export default function ScaleEffectBlueprintPage() {
  const [searchParams] = useSearchParams();
  const [selectedDomain, setSelectedDomain] = useState(searchParams.get('domain') || 'structure');
  
  // Get results from URL params if coming from Snapshot
  const snapshotResults = {
    structure: searchParams.get('structure') as 'green' | 'yellow' | 'red' | null,
    compliance: searchParams.get('compliance') as 'green' | 'yellow' | 'red' | null,
    accountability: searchParams.get('accountability') as 'green' | 'yellow' | 'red' | null,
    leadership: searchParams.get('leadership') as 'green' | 'yellow' | 'red' | null,
    excellence: searchParams.get('excellence') as 'green' | 'yellow' | 'red' | null,
  };
  
  const hasSnapshotResults = Object.values(snapshotResults).some(v => v !== null);

  const getStatusIcon = (level: string) => {
    switch (level) {
      case 'green':
        return <CheckCircle2 className="h-5 w-5 text-green-500" />;
      case 'yellow':
        return <AlertCircle className="h-5 w-5 text-yellow-500" />;
      case 'red':
        return <Circle className="h-5 w-5 text-red-500 fill-red-500" />;
      default:
        return null;
    }
  };

  const getStatusColor = (level: string) => {
    switch (level) {
      case 'green':
        return 'border-green-500/30 bg-green-500/5';
      case 'yellow':
        return 'border-yellow-500/30 bg-yellow-500/5';
      case 'red':
        return 'border-red-500/30 bg-red-500/5';
      default:
        return '';
    }
  };

  const scaleSteps = [
    { name: "Take the Snapshot", text: "Complete the compliance assessment to identify your current status across all 5 domains." },
    { name: "Review Your Results", text: "Analyze your traffic light indicators to understand which areas need immediate attention." },
    { name: "Follow the Blueprint", text: "Use the domain-specific strategies based on your results to create an action plan." },
    { name: "Track Progress", text: "Monitor improvements and retake the assessment to measure growth." },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <PageSEOConfig page="scaleBlueprint" />
      <HowToSchema 
        name="The SCALE Effect Blueprint for Compliance Excellence"
        description="Transform your Ohio DODD agency compliance using the SCALE Effect framework"
        steps={scaleSteps}
        totalTime="PT30M"
      />
      
      <main className="flex-grow">
        {/* Hero Section */}
        <section className="bg-gradient-to-br from-primary via-primary/90 to-primary/80 text-white py-16">
          <div className="container mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="max-w-4xl mx-auto text-center"
            >
              <Badge className="bg-white/20 text-white mb-4">The Framework for Compliance Excellence</Badge>
              <h1 className="text-4xl md:text-5xl font-display font-bold mb-6">
                The SCALE Effect Blueprint
              </h1>
              <p className="text-xl text-white/90 mb-8">
                A strategic framework that transforms compliance from a burden into your competitive advantage. 
                Each domain builds on the others to create sustainable excellence.
              </p>
              
              {hasSnapshotResults ? (
                <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 inline-block">
                  <p className="text-sm text-white/80 mb-3">Your Snapshot Results</p>
                  <div className="flex gap-4 flex-wrap justify-center">
                    {Object.entries(snapshotResults).map(([domain, status]) => {
                      if (!status) return null;
                      const domainInfo = domains.find(d => d.id === domain);
                      return (
                        <div key={domain} className="flex items-center gap-2">
                          {getStatusIcon(status)}
                          <span className="text-sm font-medium">{domainInfo?.scaleKey}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="flex gap-4 justify-center">
                  <Button asChild size="lg" className="bg-white text-primary hover:bg-white/90">
                    <Link to="/snapshot">Take the Snapshot Assessment</Link>
                  </Button>
                </div>
              )}
            </motion.div>
          </div>
        </section>

        {/* How SCALE Works */}
        <section className="py-16 bg-muted/30">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-display font-bold text-foreground mb-4">
                The SCALE Effect in Action
              </h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                Each letter represents a critical domain. Together, they create a compounding effect 
                where strength in one area amplifies the others.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-12">
              {domains.map((domain, index) => {
                const Icon = iconMap[domain.scaleKey];
                const snapshotStatus = snapshotResults[domain.id as keyof typeof snapshotResults];
                
                return (
                  <motion.div
                    key={domain.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Card 
                      className={`cursor-pointer transition-all hover:shadow-lg ${
                        selectedDomain === domain.id ? 'ring-2 ring-primary' : ''
                      } ${snapshotStatus ? getStatusColor(snapshotStatus) : ''}`}
                      onClick={() => setSelectedDomain(domain.id)}
                    >
                      <CardContent className="pt-6 text-center">
                        <div className={`w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center ${
                          snapshotStatus === 'green' ? 'bg-green-100' :
                          snapshotStatus === 'yellow' ? 'bg-yellow-100' :
                          snapshotStatus === 'red' ? 'bg-red-100' : 'bg-primary/10'
                        }`}>
                          <Icon className={`h-8 w-8 ${
                            snapshotStatus === 'green' ? 'text-green-600' :
                            snapshotStatus === 'yellow' ? 'text-yellow-600' :
                            snapshotStatus === 'red' ? 'text-red-600' : 'text-primary'
                          }`} />
                        </div>
                        <h3 className="text-2xl font-bold text-primary mb-1">{domain.scaleKey[0]}</h3>
                        <p className="text-sm font-medium text-foreground">{domain.scaleKey}</p>
                        {snapshotStatus && (
                          <div className="mt-2">
                            {getStatusIcon(snapshotStatus)}
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Domain Strategies */}
        <section className="py-16">
          <div className="container mx-auto px-4">
            <Tabs value={selectedDomain} onValueChange={setSelectedDomain} className="w-full">
              <TabsList className="grid grid-cols-5 mb-8 w-full max-w-2xl mx-auto">
                {domains.map(domain => (
                  <TabsTrigger key={domain.id} value={domain.id} className="text-xs md:text-sm">
                    {domain.scaleKey}
                  </TabsTrigger>
                ))}
              </TabsList>

              {domains.map(domain => {
                const strategies = blueprintStrategies[domain.id];
                const snapshotStatus = snapshotResults[domain.id as keyof typeof snapshotResults];
                const Icon = iconMap[domain.scaleKey];
                
                // If they have snapshot results, show the relevant strategy first
                const orderedStrategies = snapshotStatus 
                  ? [
                      strategies.find(s => s.level === snapshotStatus)!,
                      ...strategies.filter(s => s.level !== snapshotStatus)
                    ]
                  : strategies;

                return (
                  <TabsContent key={domain.id} value={domain.id}>
                    <div className="max-w-4xl mx-auto">
                      <div className="flex items-center gap-4 mb-8">
                        <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                          <Icon className="h-6 w-6 text-primary" />
                        </div>
                        <div>
                          <h3 className="text-2xl font-bold text-foreground">{domain.title}</h3>
                          <p className="text-muted-foreground">{domain.description}</p>
                        </div>
                      </div>

                      {snapshotStatus && (
                        <div className={`mb-8 p-4 rounded-lg border ${getStatusColor(snapshotStatus)}`}>
                          <div className="flex items-center gap-2">
                            {getStatusIcon(snapshotStatus)}
                            <span className="font-medium">
                              Your Snapshot Result: {snapshotStatus === 'green' ? 'Strong' : snapshotStatus === 'yellow' ? 'Needs Attention' : 'Critical'}
                            </span>
                          </div>
                          <p className="text-sm text-muted-foreground mt-2">
                            Based on your assessment, we recommend the "{orderedStrategies[0].title}" strategy below.
                          </p>
                        </div>
                      )}

                      <div className="space-y-6">
                        {orderedStrategies.map((strategy, index) => (
                          <Card 
                            key={strategy.level}
                            className={`transition-all ${
                              snapshotStatus === strategy.level ? 'ring-2 ring-primary' : ''
                            } ${index === 0 && snapshotStatus ? 'border-primary/50' : ''}`}
                          >
                            <CardHeader>
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                  {getStatusIcon(strategy.level)}
                                  <div>
                                    <CardTitle className="text-xl">{strategy.title}</CardTitle>
                                    <CardDescription>
                                      For agencies with <span className="font-medium">{strategy.level}</span> status
                                    </CardDescription>
                                  </div>
                                </div>
                                {snapshotStatus === strategy.level && (
                                  <Badge className="bg-primary text-white">Recommended for You</Badge>
                                )}
                              </div>
                            </CardHeader>
                            <CardContent>
                              <p className="text-muted-foreground mb-4">{strategy.description}</p>
                              
                              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                                <div className="bg-muted/50 p-4 rounded-lg">
                                  <div className="flex items-center gap-2 mb-2">
                                    <Target className="h-4 w-4 text-primary" />
                                    <span className="font-medium text-sm">Timeline</span>
                                  </div>
                                  <p className="text-sm text-muted-foreground">{strategy.timeline}</p>
                                </div>
                                <div className="bg-muted/50 p-4 rounded-lg md:col-span-2">
                                  <div className="flex items-center gap-2 mb-2">
                                    <TrendingUp className="h-4 w-4 text-green-500" />
                                    <span className="font-medium text-sm">Expected Outcome</span>
                                  </div>
                                  <p className="text-sm text-muted-foreground">{strategy.expectedOutcome}</p>
                                </div>
                              </div>

                              <div>
                                <div className="flex items-center gap-2 mb-3">
                                  <Lightbulb className="h-4 w-4 text-accent" />
                                  <span className="font-medium">Key Actions</span>
                                </div>
                                <ul className="space-y-2">
                                  {strategy.actions.map((action, actionIndex) => (
                                    <li key={actionIndex} className="flex items-start gap-2 text-sm text-muted-foreground">
                                      <CheckCircle2 className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                                      {action}
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    </div>
                  </TabsContent>
                );
              })}
            </Tabs>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-16 bg-primary text-white">
          <div className="container mx-auto px-4 text-center">
            <h2 className="text-3xl font-display font-bold mb-4">
              Ready to Implement Your Blueprint?
            </h2>
            <p className="text-white/80 max-w-2xl mx-auto mb-8">
              Our compliance experts can help you execute these strategies with personalized guidance 
              and hands-on support tailored to your agency's specific needs.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              {!hasSnapshotResults && (
                <Button asChild size="lg" className="bg-white text-primary hover:bg-white/90">
                  <Link to="/snapshot">
                    <FileText className="mr-2 h-5 w-5" />
                    Take the Snapshot First
                  </Link>
                </Button>
              )}
              <Button asChild size="lg" variant="outline" className="border-white text-white hover:bg-white/10">
                <Link to="/consultation">
                  <ArrowRight className="mr-2 h-5 w-5" />
                  Request Consultation
                </Link>
              </Button>
            </div>
          </div>
        </section>
      </main>
      
      <Footer />
    </div>
  );
}