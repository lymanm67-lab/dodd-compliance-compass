import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { DomainResultCard } from "@/components/DomainCard";
import { TrafficLightLarge } from "@/components/TrafficLight";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { domains, type TrafficLight } from "@/complianceContent";
import { cn } from "@/lib/utils";
import { 
  ArrowRight, 
  RotateCcw, 
  Download, 
  ExternalLink,
  CheckCircle2,
  AlertTriangle,
  XCircle
} from "lucide-react";

type ResultsMap = Record<string, TrafficLight>;

export default function Results() {
  const navigate = useNavigate();
  const [results, setResults] = useState<ResultsMap | null>(null);

  useEffect(() => {
    const storedResults = sessionStorage.getItem("complianceResults");
    if (storedResults) {
      setResults(JSON.parse(storedResults));
    }
  }, []);

  if (!results) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Header />
        <main className="flex-1 flex items-center justify-center py-16">
          <Card className="max-w-md mx-auto text-center p-8">
            <CardContent className="pt-6">
              <h2 className="text-2xl font-display font-bold text-foreground mb-4">
                No Results Found
              </h2>
              <p className="text-muted-foreground mb-6">
                It looks like you haven't completed the Compliance Snapshot yet.
              </p>
              <Link to="/assessment">
                <Button variant="gold" size="lg" className="gap-2">
                  Start Assessment
                  <ArrowRight className="w-5 h-5" />
                </Button>
              </Link>
            </CardContent>
          </Card>
        </main>
        <Footer />
      </div>
    );
  }

  // Calculate summary
  const greenCount = Object.values(results).filter((r) => r === "green").length;
  const yellowCount = Object.values(results).filter((r) => r === "yellow").length;
  const redCount = Object.values(results).filter((r) => r === "red").length;

  const overallStatus: TrafficLight = 
    redCount > 0 ? "red" : 
    yellowCount > 0 ? "yellow" : 
    "green";

  const overallMessage = {
    green: "Excellent! Your agency shows strong compliance across all SCALE domains.",
    yellow: "Good foundation with room for improvement. Address yellow areas to strengthen your position.",
    red: "Attention needed in critical areas. Prioritize red domains to reduce audit risk.",
  };

  const handleRetake = () => {
    sessionStorage.removeItem("complianceResults");
    sessionStorage.removeItem("complianceAnswers");
    navigate("/assessment");
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="flex-1 py-8 md:py-12">
        <div className="container px-4">
          {/* Summary Header */}
          <div className="text-center mb-12 animate-fade-up">
            <h1 className="text-3xl md:text-4xl font-display font-bold text-foreground mb-4">
              Your Compliance Snapshot Results
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Based on your responses, here's where your agency stands across the SCALE Effect framework.
            </p>
          </div>

          {/* Overall Status Card */}
          <Card className="max-w-4xl mx-auto mb-12 overflow-hidden animate-fade-up stagger-1">
            <div className={cn(
              "h-2",
              overallStatus === "green" && "bg-traffic-green",
              overallStatus === "yellow" && "bg-traffic-yellow",
              overallStatus === "red" && "bg-traffic-red"
            )} />
            <CardContent className="py-8">
              <div className="flex flex-col md:flex-row items-center gap-8">
                <TrafficLightLarge status={overallStatus} />
                
                <div className="flex-1 text-center md:text-left">
                  <h2 className="text-2xl font-display font-bold text-foreground mb-2">
                    Overall Assessment
                  </h2>
                  <p className="text-muted-foreground mb-4">
                    {overallMessage[overallStatus]}
                  </p>
                  
                  {/* Status counts */}
                  <div className="flex flex-wrap justify-center md:justify-start gap-4">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5 text-traffic-green" />
                      <span className="font-medium">{greenCount} On Track</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="w-5 h-5 text-traffic-yellow" />
                      <span className="font-medium">{yellowCount} Needs Attention</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <XCircle className="w-5 h-5 text-traffic-red" />
                      <span className="font-medium">{redCount} At Risk</span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Domain Results */}
          <div className="max-w-4xl mx-auto space-y-6">
            <h3 className="text-xl font-semibold text-foreground">
              Domain-by-Domain Breakdown
            </h3>
            
            {domains.map((domain, index) => (
              <div 
                key={domain.id}
                className="opacity-0 animate-fade-up"
                style={{ animationDelay: `${(index + 2) * 100}ms`, animationFillMode: "forwards" }}
              >
                <DomainResultCard
                  domain={domain}
                  status={results[domain.id]}
                />
              </div>
            ))}
          </div>

          {/* CTA Section */}
          <div className="max-w-4xl mx-auto mt-12">
            <Card className="bg-gradient-hero text-primary-foreground overflow-hidden">
              <CardHeader>
                <CardTitle className="text-2xl font-display text-center">
                  Ready to Take Action?
                </CardTitle>
              </CardHeader>
              <CardContent className="text-center space-y-6">
                <p className="text-primary-foreground/80 max-w-2xl mx-auto">
                  Whether you're looking to strengthen yellow areas or address red flags, 
                  Focused Driven Compliance Advisors can help you build audit-ready systems.
                </p>
                
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <a 
                    href="https://www.focusdrivencompliance.com" 
                    target="_blank" 
                    rel="noopener noreferrer"
                  >
                    <Button variant="hero" size="lg" className="w-full sm:w-auto gap-2">
                      Work With Our Advisors
                      <ExternalLink className="w-4 h-4" />
                    </Button>
                  </a>
                  <a href="#persona-assessment">
                    <Button variant="heroOutline" size="lg" className="w-full sm:w-auto gap-2">
                      5 Persona Types Assessment
                      <ArrowRight className="w-4 h-4" />
                    </Button>
                  </a>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Action Buttons */}
          <div className="max-w-4xl mx-auto mt-8 flex flex-col sm:flex-row gap-4 justify-center">
            <Button variant="outline" onClick={handleRetake} className="gap-2">
              <RotateCcw className="w-4 h-4" />
              Retake Assessment
            </Button>
            <Button 
              variant="secondary" 
              className="gap-2"
              onClick={() => window.print()}
            >
              <Download className="w-4 h-4" />
              Print Results
            </Button>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
