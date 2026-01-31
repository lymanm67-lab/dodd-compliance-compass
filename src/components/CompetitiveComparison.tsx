import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle2, X, Star, Trophy, Zap, Shield, Clock, DollarSign, Info } from "lucide-react";
import { motion } from "framer-motion";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

interface ComparisonFeature {
  feature: string;
  complianceCompass: boolean | string;
  enterprisePlatforms: boolean | string;
  regionalSoftware: boolean | string;
  traditionalConsultants: boolean | string;
}

// Updated comparison with named competitor categories
const comparisonData: ComparisonFeature[] = [
  {
    feature: "Ohio DODD-Specific Content",
    complianceCompass: true,
    enterprisePlatforms: "Generic",
    regionalSoftware: true,
    traditionalConsultants: true,
  },
  {
    feature: "24/7 AI Compliance Coach",
    complianceCompass: true,
    enterprisePlatforms: false,
    regionalSoftware: false,
    traditionalConsultants: false,
  },
  {
    feature: "Self-Service Mock Audit",
    complianceCompass: true,
    enterprisePlatforms: false,
    regionalSoftware: false,
    traditionalConsultants: "Manual",
  },
  {
    feature: "AI-Powered POC Generator",
    complianceCompass: true,
    enterprisePlatforms: false,
    regionalSoftware: false,
    traditionalConsultants: "Manual",
  },
  {
    feature: "Real-Time DODD Updates",
    complianceCompass: true,
    enterprisePlatforms: "Delayed",
    regionalSoftware: "Limited",
    traditionalConsultants: "Limited",
  },
  {
    feature: "Staff Training Tracking",
    complianceCompass: true,
    enterprisePlatforms: true,
    regionalSoftware: true,
    traditionalConsultants: "Manual",
  },
  {
    feature: "Site Visit Prep Checklist",
    complianceCompass: true,
    enterprisePlatforms: false,
    regionalSoftware: "Basic",
    traditionalConsultants: true,
  },
  {
    feature: "Agency Lifecycle Support",
    complianceCompass: true,
    enterprisePlatforms: false,
    regionalSoftware: false,
    traditionalConsultants: true,
  },
  {
    feature: "SCALE Effect Framework",
    complianceCompass: true,
    enterprisePlatforms: false,
    regionalSoftware: false,
    traditionalConsultants: false,
  },
  {
    feature: "DRIVEN POC Framework",
    complianceCompass: true,
    enterprisePlatforms: false,
    regionalSoftware: false,
    traditionalConsultants: false,
  },
  {
    feature: "EVV Integration",
    complianceCompass: "Coming Soon",
    enterprisePlatforms: true,
    regionalSoftware: true,
    traditionalConsultants: false,
  },
  {
    feature: "Cost (Monthly)",
    complianceCompass: "From $0",
    enterprisePlatforms: "$500+",
    regionalSoftware: "$200+",
    traditionalConsultants: "$2,000+",
  },
];

// Competitor categories with examples
const competitorCategories = {
  enterprisePlatforms: {
    name: "Enterprise I/DD Platforms",
    examples: "eVero, Therap, etc.",
    description: "Large-scale platforms designed for enterprise I/DD organizations nationwide",
  },
  regionalSoftware: {
    name: "Regional Software",
    examples: "Brittco, Primary Solutions, etc.",
    description: "Ohio-focused software primarily for billing and documentation",
  },
  traditionalConsultants: {
    name: "Traditional Consultants",
    examples: "Individual consultants",
    description: "Human consultants providing periodic compliance guidance",
  },
};

const renderValue = (value: boolean | string) => {
  if (value === true) {
    return <CheckCircle2 className="h-5 w-5 text-primary" />;
  }
  if (value === false) {
    return <X className="h-5 w-5 text-destructive" />;
  }
  return <span className="text-xs text-muted-foreground">{value}</span>;
};

export function CompetitiveComparison() {
  const rankings = [
    {
      rank: 1,
      title: "Compliance Compass App",
      score: "99/100",
      icon: Trophy,
      color: "text-accent",
      bgColor: "bg-accent/10",
      description: "Complete Ohio DODD compliance platform with AI-powered tools",
      features: ["24/7 AI Coach", "Self-Service Mock Audit", "Automated POC"],
    },
    {
      rank: 2,
      title: "Enterprise I/DD Platforms",
      score: "65/100",
      icon: Zap,
      color: "text-blue-500",
      bgColor: "bg-blue-500/10",
      description: "Generic platforms, not Ohio-specific, expensive",
      features: ["EVV", "Billing", "EHR"],
    },
    {
      rank: 3,
      title: "Regional Software",
      score: "58/100",
      icon: Shield,
      color: "text-secondary-foreground",
      bgColor: "bg-secondary/10",
      description: "Ohio-focused but limited compliance tools",
      features: ["Billing", "Documentation"],
    },
    {
      rank: 4,
      title: "Traditional Consulting",
      score: "45/100",
      icon: Clock,
      color: "text-muted-foreground",
      bgColor: "bg-muted/30",
      description: "Expert guidance but no daily tools, very expensive",
      features: ["Human expertise"],
    },
  ];
  return (
    <section className="py-16 px-4" id="comparison">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <Badge variant="outline" className="mb-4 border-primary/30 text-primary">
            Competitive Analysis
          </Badge>
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            How Does <span className="text-primary">Compliance Compass App</span> Compare?
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            See why Ohio DODD agencies choose Compliance Compass App over traditional solutions
          </p>
        </motion.div>

        {/* Rankings Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 mb-12">
          {rankings.slice(0, 3).map((item, index) => (
            <motion.div
              key={item.rank}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className={`relative overflow-hidden ${item.rank === 1 ? 'border-accent/50 shadow-lg shadow-accent/10' : ''}`}>
                {item.rank === 1 && (
                  <div className="absolute top-0 right-0 bg-accent text-accent-foreground text-xs font-bold px-3 py-1 rounded-bl-lg">
                    #1 RATED
                  </div>
                )}
                <CardHeader className="pb-2">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${item.bgColor}`}>
                      <item.icon className={`h-5 w-5 ${item.color}`} />
                    </div>
                    <div>
                      <span className="text-2xl font-bold">{item.score}</span>
                      <CardTitle className="text-sm font-medium mt-1">{item.title}</CardTitle>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-xs text-muted-foreground">{item.description}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Feature Comparison Table */}
        <Card className="overflow-hidden">
          <CardHeader>
            <CardTitle className="text-lg">Feature-by-Feature Comparison</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="text-left p-4 font-medium">Feature</th>
                    <th className="text-center p-4 font-medium">
                      <div className="flex flex-col items-center">
                        <Trophy className="h-4 w-4 text-accent mb-1" />
                        <span className="text-primary">Compliance Compass</span>
                      </div>
                    </th>
                    <th className="text-center p-4 font-medium">
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger className="flex flex-col items-center">
                            <span>Enterprise Platforms</span>
                            <Info className="h-3 w-3 text-muted-foreground mt-1" />
                          </TooltipTrigger>
                          <TooltipContent>
                            <p className="text-xs">{competitorCategories.enterprisePlatforms.examples}</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </th>
                    <th className="text-center p-4 font-medium">
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger className="flex flex-col items-center">
                            <span>Regional Software</span>
                            <Info className="h-3 w-3 text-muted-foreground mt-1" />
                          </TooltipTrigger>
                          <TooltipContent>
                            <p className="text-xs">{competitorCategories.regionalSoftware.examples}</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </th>
                    <th className="text-center p-4 font-medium">Traditional Consultants</th>
                  </tr>
                </thead>
                <tbody>
                  {comparisonData.map((row, index) => (
                    <tr key={row.feature} className={index % 2 === 0 ? 'bg-muted/20' : ''}>
                      <td className="p-4 font-medium">{row.feature}</td>
                      <td className="p-4 text-center">
                        <div className="flex justify-center">{renderValue(row.complianceCompass)}</div>
                      </td>
                      <td className="p-4 text-center">
                        <div className="flex justify-center">{renderValue(row.enterprisePlatforms)}</div>
                      </td>
                      <td className="p-4 text-center">
                        <div className="flex justify-center">{renderValue(row.regionalSoftware)}</div>
                      </td>
                      <td className="p-4 text-center">
                        <div className="flex justify-center">{renderValue(row.traditionalConsultants)}</div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Bottom CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mt-8 p-6 rounded-lg bg-primary/5 border border-primary/20"
        >
          <DollarSign className="h-8 w-8 text-primary mx-auto mb-3" />
          <h3 className="text-xl font-semibold mb-2">Best Value: App + Consultation Package</h3>
          <p className="text-muted-foreground text-sm max-w-xl mx-auto">
            Get Enterprise access FREE with any 6-month consultation package. 
            Combines the power of 24/7 tools with personalized expert guidance.
          </p>
        </motion.div>
      </div>
    </section>
  );
}
