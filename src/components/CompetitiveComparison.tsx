import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle2, X, Star, Trophy, Zap, Shield, Clock, DollarSign } from "lucide-react";
import { motion } from "framer-motion";

interface ComparisonFeature {
  feature: string;
  complianceCompass: boolean | string;
  traditionalConsultants: boolean | string;
  spreadsheets: boolean | string;
  otherSoftware: boolean | string;
}

const comparisonData: ComparisonFeature[] = [
  {
    feature: "Ohio DODD-Specific Content",
    complianceCompass: true,
    traditionalConsultants: true,
    spreadsheets: false,
    otherSoftware: false,
  },
  {
    feature: "24/7 Access to Tools",
    complianceCompass: true,
    traditionalConsultants: false,
    spreadsheets: true,
    otherSoftware: true,
  },
  {
    feature: "Real-Time Regulatory Updates",
    complianceCompass: true,
    traditionalConsultants: "Limited",
    spreadsheets: false,
    otherSoftware: "Some",
  },
  {
    feature: "Staff Training Tracking",
    complianceCompass: true,
    traditionalConsultants: "Manual",
    spreadsheets: "Manual",
    otherSoftware: true,
  },
  {
    feature: "Site Visit Prep Checklist",
    complianceCompass: true,
    traditionalConsultants: true,
    spreadsheets: false,
    otherSoftware: false,
  },
  {
    feature: "AI-Powered Insights",
    complianceCompass: true,
    traditionalConsultants: false,
    spreadsheets: false,
    otherSoftware: "Basic",
  },
  {
    feature: "Agency Lifecycle Support",
    complianceCompass: true,
    traditionalConsultants: true,
    spreadsheets: false,
    otherSoftware: false,
  },
  {
    feature: "Personalized Compliance Roadmap",
    complianceCompass: true,
    traditionalConsultants: true,
    spreadsheets: false,
    otherSoftware: false,
  },
  {
    feature: "Cost (Monthly)",
    complianceCompass: "From $0",
    traditionalConsultants: "$2,000+",
    spreadsheets: "Free",
    otherSoftware: "$200+",
  },
  {
    feature: "SCALE Effect Framework",
    complianceCompass: true,
    traditionalConsultants: false,
    spreadsheets: false,
    otherSoftware: false,
  },
  {
    feature: "POC Template Builder",
    complianceCompass: true,
    traditionalConsultants: true,
    spreadsheets: false,
    otherSoftware: false,
  },
  {
    feature: "Mock Audit Preparation",
    complianceCompass: "With Consultation",
    traditionalConsultants: true,
    spreadsheets: false,
    otherSoftware: false,
  },
];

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
      title: "Compliance Compass App + Consultation",
      score: "98/100",
      icon: Trophy,
      color: "text-accent",
      bgColor: "bg-accent/10",
      description: "Complete compliance solution with personalized expert guidance",
    },
    {
      rank: 2,
      title: "Compliance Compass App (Standalone)",
      score: "85/100",
      icon: Star,
      color: "text-primary",
      bgColor: "bg-primary/10",
      description: "Full-featured Ohio DODD compliance platform",
    },
    {
      rank: 3,
      title: "Traditional Consulting Only",
      score: "72/100",
      icon: Shield,
      color: "text-secondary-foreground",
      bgColor: "bg-secondary/10",
      description: "Expert guidance but limited daily access",
    },
    {
      rank: 4,
      title: "Generic Compliance Software",
      score: "45/100",
      icon: Zap,
      color: "text-muted-foreground",
      bgColor: "bg-muted/30",
      description: "Not Ohio DODD-specific, generic features",
    },
    {
      rank: 5,
      title: "Spreadsheets & Manual Tracking",
      score: "25/100",
      icon: Clock,
      color: "text-muted-foreground/70",
      bgColor: "bg-muted/20",
      description: "Time-consuming, error-prone, no automation",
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
                    <th className="text-center p-4 font-medium">Traditional Consultants</th>
                    <th className="text-center p-4 font-medium">Spreadsheets</th>
                    <th className="text-center p-4 font-medium">Other Software</th>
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
                        <div className="flex justify-center">{renderValue(row.traditionalConsultants)}</div>
                      </td>
                      <td className="p-4 text-center">
                        <div className="flex justify-center">{renderValue(row.spreadsheets)}</div>
                      </td>
                      <td className="p-4 text-center">
                        <div className="flex justify-center">{renderValue(row.otherSoftware)}</div>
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
