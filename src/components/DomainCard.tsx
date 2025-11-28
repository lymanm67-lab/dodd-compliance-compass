import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { TrafficLight, TrafficLightLarge } from "@/components/TrafficLight";
import type { ComplianceDomain, TrafficLight as TrafficLightType } from "@/complianceContent";
import { getRecommendation } from "@/complianceContent";
import { cn } from "@/lib/utils";
import { 
  Building2, 
  Shield, 
  Users, 
  Compass, 
  Award 
} from "lucide-react";

const iconMap = {
  Structure: Building2,
  Compliance: Shield,
  Accountability: Users,
  Leadership: Compass,
  Excellence: Award,
};

interface DomainCardProps {
  domain: ComplianceDomain;
  status?: TrafficLightType;
  showRecommendation?: boolean;
  onClick?: () => void;
  isSelected?: boolean;
  animationDelay?: number;
}

export function DomainCard({
  domain,
  status,
  showRecommendation = false,
  onClick,
  isSelected = false,
  animationDelay = 0,
}: DomainCardProps) {
  const Icon = iconMap[domain.scaleKey];
  const recommendation = status ? getRecommendation(domain.id, status) : "";

  return (
    <Card
      className={cn(
        "relative overflow-hidden transition-all duration-300 cursor-pointer group",
        "hover:shadow-lg hover:-translate-y-1",
        isSelected && "ring-2 ring-accent shadow-gold",
        "opacity-0 animate-fade-up"
      )}
      style={{ animationDelay: `${animationDelay}ms`, animationFillMode: "forwards" }}
      onClick={onClick}
    >
      {/* Accent bar */}
      <div className={cn(
        "absolute top-0 left-0 right-0 h-1 transition-all duration-300",
        status === "green" && "bg-traffic-green",
        status === "yellow" && "bg-traffic-yellow",
        status === "red" && "bg-traffic-red",
        !status && "bg-accent"
      )} />
      
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className={cn(
              "p-2 rounded-lg transition-colors duration-300",
              "bg-primary/10 text-primary group-hover:bg-accent group-hover:text-accent-foreground"
            )}>
              <Icon className="w-5 h-5" />
            </div>
            <div>
              <CardTitle className="text-lg font-display">{domain.title}</CardTitle>
              <span className="text-xs font-semibold text-accent uppercase tracking-wider">
                {domain.scaleKey}
              </span>
            </div>
          </div>
          {status && <TrafficLight status={status} size="md" />}
        </div>
      </CardHeader>
      
      <CardContent>
        <CardDescription className="text-muted-foreground mb-4">
          {domain.description}
        </CardDescription>
        
        {showRecommendation && status && (
          <div className={cn(
            "p-4 rounded-lg border-l-4 mt-4",
            status === "green" && "bg-traffic-green/10 border-traffic-green",
            status === "yellow" && "bg-traffic-yellow/10 border-traffic-yellow",
            status === "red" && "bg-traffic-red/10 border-traffic-red"
          )}>
            <p className="text-sm text-foreground leading-relaxed">
              {recommendation}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function DomainResultCard({
  domain,
  status,
}: {
  domain: ComplianceDomain;
  status: TrafficLightType;
}) {
  const Icon = iconMap[domain.scaleKey];
  const recommendation = getRecommendation(domain.id, status);

  return (
    <Card className="overflow-hidden">
      <div className={cn(
        "h-2",
        status === "green" && "bg-traffic-green",
        status === "yellow" && "bg-traffic-yellow",
        status === "red" && "bg-traffic-red"
      )} />
      
      <CardContent className="pt-6">
        <div className="flex flex-col md:flex-row md:items-start gap-6">
          <div className="flex-shrink-0">
            <TrafficLightLarge status={status} />
          </div>
          
          <div className="flex-1 space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10 text-primary">
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-xl font-display font-semibold">{domain.title}</h3>
                <span className="text-sm font-semibold text-accent uppercase tracking-wider">
                  {domain.scaleKey} in SCALE
                </span>
              </div>
            </div>
            
            <p className="text-muted-foreground">{domain.description}</p>
            
            <div className={cn(
              "p-4 rounded-lg border-l-4",
              status === "green" && "bg-traffic-green/10 border-traffic-green",
              status === "yellow" && "bg-traffic-yellow/10 border-traffic-yellow",
              status === "red" && "bg-traffic-red/10 border-traffic-red"
            )}>
              <h4 className="font-semibold text-foreground mb-2">Recommendation</h4>
              <p className="text-sm text-foreground leading-relaxed">
                {recommendation}
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
