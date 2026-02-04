import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  CreditCard, 
  Link2, 
  CheckCircle2, 
  Clock,
  ExternalLink,
  Bell
} from "lucide-react";
import { toast } from "sonner";

interface PayrollProvider {
  id: string;
  name: string;
  logo: string;
  status: "available" | "coming-soon" | "beta";
  description: string;
  features: string[];
}

const payrollProviders: PayrollProvider[] = [
  {
    id: "quickbooks",
    name: "QuickBooks Payroll",
    logo: "📊",
    status: "coming-soon",
    description: "Sync employee hours, wages, and tax data directly",
    features: ["Time sync", "Wage export", "Tax reports"]
  },
  {
    id: "gusto",
    name: "Gusto",
    logo: "💚",
    status: "coming-soon",
    description: "Modern payroll with benefits administration",
    features: ["Auto-sync", "Benefits data", "Compliance reports"]
  },
  {
    id: "adp",
    name: "ADP Workforce Now",
    logo: "🔵",
    status: "coming-soon",
    description: "Enterprise payroll for larger agencies",
    features: ["HR integration", "Time tracking", "Analytics"]
  },
  {
    id: "paychex",
    name: "Paychex Flex",
    logo: "🟠",
    status: "coming-soon",
    description: "Full-service payroll and HR solutions",
    features: ["Payroll sync", "Tax filing", "HR tools"]
  }
];

const statusConfig = {
  available: { label: "Connected", color: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400", icon: CheckCircle2 },
  beta: { label: "Beta", color: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400", icon: Link2 },
  "coming-soon": { label: "Coming Soon", color: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400", icon: Clock }
};

export default function PayrollIntegrations() {
  const handleNotifyMe = (provider: PayrollProvider) => {
    toast.success(`You'll be notified when ${provider.name} integration launches!`);
  };

  const handleConnect = (provider: PayrollProvider) => {
    toast.info(`${provider.name} integration coming in beta. Contact support for early access.`);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CreditCard className="h-5 w-5 text-primary" />
          Payroll Integrations
        </CardTitle>
        <CardDescription>
          Connect your payroll system for automated time sync and compliance reporting
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          {payrollProviders.map((provider) => {
            const config = statusConfig[provider.status];
            const StatusIcon = config.icon;
            
            return (
              <div
                key={provider.id}
                className="p-4 rounded-lg border bg-card hover:bg-muted/50 transition-colors"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="text-2xl">{provider.logo}</div>
                    <div>
                      <h4 className="font-medium">{provider.name}</h4>
                      <Badge className={`${config.color} text-[10px] mt-1`}>
                        <StatusIcon className="h-3 w-3 mr-1" />
                        {config.label}
                      </Badge>
                    </div>
                  </div>
                </div>
                
                <p className="text-sm text-muted-foreground mb-3">
                  {provider.description}
                </p>
                
                <div className="flex flex-wrap gap-1 mb-3">
                  {provider.features.map((feature) => (
                    <Badge key={feature} variant="outline" className="text-[10px]">
                      {feature}
                    </Badge>
                  ))}
                </div>
                
                {provider.status === "coming-soon" ? (
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full"
                    onClick={() => handleNotifyMe(provider)}
                  >
                    <Bell className="h-4 w-4 mr-2" />
                    Notify Me
                  </Button>
                ) : (
                  <Button
                    size="sm"
                    className="w-full"
                    onClick={() => handleConnect(provider)}
                  >
                    <Link2 className="h-4 w-4 mr-2" />
                    {provider.status === "beta" ? "Request Beta Access" : "Connect"}
                  </Button>
                )}
              </div>
            );
          })}
        </div>
        
        <div className="p-3 bg-muted/50 rounded-lg text-center">
          <p className="text-sm text-muted-foreground">
            Don't see your payroll provider?{" "}
            <Button variant="link" className="h-auto p-0 text-primary">
              Request an integration
              <ExternalLink className="h-3 w-3 ml-1" />
            </Button>
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
