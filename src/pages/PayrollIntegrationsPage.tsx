import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { 
  CreditCard, 
  CheckCircle2, 
  Clock, 
  AlertCircle,
  ExternalLink,
  Settings,
  Users,
  DollarSign,
  Calendar,
  FileText,
  Zap,
  ArrowRight
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface PayrollProvider {
  id: string;
  name: string;
  logo: string;
  status: "connected" | "available" | "coming_soon";
  description: string;
  features: string[];
  setupTime: string;
  pricing?: string;
}

const PAYROLL_PROVIDERS: PayrollProvider[] = [
  {
    id: "quickbooks",
    name: "QuickBooks Payroll",
    logo: "💼",
    status: "available",
    description: "Seamless integration with QuickBooks Online Payroll for automated time sync and payroll processing.",
    features: [
      "Automatic EVV time import",
      "Employee sync",
      "Pay stub generation",
      "Tax filing support",
      "Direct deposit"
    ],
    setupTime: "15 minutes",
    pricing: "Included with QB Payroll subscription"
  },
  {
    id: "gusto",
    name: "Gusto",
    logo: "🎯",
    status: "available",
    description: "Modern payroll platform with excellent benefits administration and compliance features.",
    features: [
      "Automatic time sync",
      "Benefits administration",
      "PTO tracking",
      "New hire onboarding",
      "Compliance alerts"
    ],
    setupTime: "20 minutes",
    pricing: "Starting at $40/mo + $6/person"
  },
  {
    id: "adp",
    name: "ADP Workforce Now",
    logo: "🏢",
    status: "coming_soon",
    description: "Enterprise-grade payroll and HR solution for larger agencies with complex needs.",
    features: [
      "Advanced reporting",
      "Multi-state payroll",
      "HR management",
      "Time & attendance",
      "Talent management"
    ],
    setupTime: "30 minutes"
  },
  {
    id: "paychex",
    name: "Paychex Flex",
    logo: "📊",
    status: "coming_soon",
    description: "Comprehensive payroll solution with dedicated support and flexible features.",
    features: [
      "Payroll processing",
      "Tax services",
      "HR administration",
      "Employee benefits",
      "Retirement services"
    ],
    setupTime: "25 minutes"
  }
];

const INTEGRATION_BENEFITS = [
  {
    icon: <Clock className="h-5 w-5" />,
    title: "Save 4+ Hours/Week",
    description: "Eliminate manual time entry and reduce payroll processing time"
  },
  {
    icon: <AlertCircle className="h-5 w-5" />,
    title: "Reduce Errors",
    description: "Automatic data sync eliminates transcription mistakes"
  },
  {
    icon: <DollarSign className="h-5 w-5" />,
    title: "Faster Payments",
    description: "Process payroll same-day with verified EVV data"
  },
  {
    icon: <FileText className="h-5 w-5" />,
    title: "Audit Ready",
    description: "Complete paper trail from clock-in to paycheck"
  }
];

const SYNC_WORKFLOW = [
  { step: 1, title: "EVV Clock-In/Out", description: "Staff records time via GPS-verified mobile app" },
  { step: 2, title: "Automatic Verification", description: "System validates location and service codes" },
  { step: 3, title: "Time Approval", description: "Supervisors review and approve timesheets" },
  { step: 4, title: "Payroll Sync", description: "Approved hours automatically sent to payroll" },
  { step: 5, title: "Payment Processing", description: "Payroll provider processes direct deposits" }
];

export default function PayrollIntegrationsPage() {
  const [selectedProvider, setSelectedProvider] = useState<string | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const { toast } = useToast();

  const handleConnect = async (providerId: string) => {
    setIsConnecting(true);
    setSelectedProvider(providerId);
    
    // Simulate OAuth flow
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    toast({
      title: "Connection Initiated",
      description: "You'll be redirected to complete the authorization. This is a demo - in production, you'd be taken to the provider's OAuth page.",
    });
    
    setIsConnecting(false);
  };

  const getStatusBadge = (status: PayrollProvider["status"]) => {
    switch (status) {
      case "connected":
        return <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">Connected</Badge>;
      case "available":
        return <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400">Available</Badge>;
      case "coming_soon":
        return <Badge variant="secondary">Coming Soon</Badge>;
    }
  };

  return (
    <div className="container mx-auto py-6 px-4 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-2">
            <CreditCard className="h-7 w-7 text-primary" />
            Payroll Integrations
          </h1>
          <p className="text-muted-foreground mt-1">
            Connect your payroll provider for automated time sync and processing
          </p>
        </div>
        <Badge variant="outline" className="self-start md:self-auto">
          +2 Competitive Points
        </Badge>
      </div>

      {/* Benefits Banner */}
      <Card className="bg-gradient-to-r from-primary/10 to-primary/5 border-primary/20">
        <CardContent className="p-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {INTEGRATION_BENEFITS.map((benefit, index) => (
              <div key={index} className="flex flex-col items-center text-center p-3">
                <div className="p-2 rounded-full bg-primary/10 text-primary mb-2">
                  {benefit.icon}
                </div>
                <h3 className="font-semibold text-sm">{benefit.title}</h3>
                <p className="text-xs text-muted-foreground mt-1">{benefit.description}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="providers" className="space-y-4">
        <TabsList>
          <TabsTrigger value="providers">Providers</TabsTrigger>
          <TabsTrigger value="workflow">How It Works</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="providers" className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            {PAYROLL_PROVIDERS.map((provider) => (
              <Card 
                key={provider.id} 
                className={`transition-all ${provider.status === "coming_soon" ? "opacity-60" : "hover:shadow-md"}`}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <span className="text-3xl">{provider.logo}</span>
                      <div>
                        <CardTitle className="text-lg">{provider.name}</CardTitle>
                        <CardDescription className="text-xs">
                          Setup: ~{provider.setupTime}
                        </CardDescription>
                      </div>
                    </div>
                    {getStatusBadge(provider.status)}
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm text-muted-foreground">{provider.description}</p>
                  
                  <div className="space-y-2">
                    <h4 className="text-xs font-semibold uppercase text-muted-foreground">Features</h4>
                    <ul className="grid grid-cols-2 gap-1">
                      {provider.features.map((feature, idx) => (
                        <li key={idx} className="text-xs flex items-center gap-1">
                          <CheckCircle2 className="h-3 w-3 text-green-500 shrink-0" />
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {provider.pricing && (
                    <p className="text-xs text-muted-foreground">
                      <DollarSign className="h-3 w-3 inline" /> {provider.pricing}
                    </p>
                  )}

                  <Button 
                    className="w-full"
                    variant={provider.status === "coming_soon" ? "secondary" : "default"}
                    disabled={provider.status === "coming_soon" || (isConnecting && selectedProvider === provider.id)}
                    onClick={() => handleConnect(provider.id)}
                  >
                    {isConnecting && selectedProvider === provider.id ? (
                      "Connecting..."
                    ) : provider.status === "connected" ? (
                      <>
                        <Settings className="h-4 w-4 mr-2" />
                        Manage Connection
                      </>
                    ) : provider.status === "coming_soon" ? (
                      <>
                        <Clock className="h-4 w-4 mr-2" />
                        Coming Q2 2026
                      </>
                    ) : (
                      <>
                        <Zap className="h-4 w-4 mr-2" />
                        Connect Now
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="workflow" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>EVV to Payroll Workflow</CardTitle>
              <CardDescription>
                How time data flows from clock-in to paycheck
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {SYNC_WORKFLOW.map((item, index) => (
                  <div key={item.step} className="flex items-start gap-4">
                    <div className="flex flex-col items-center">
                      <div className="w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">
                        {item.step}
                      </div>
                      {index < SYNC_WORKFLOW.length - 1 && (
                        <div className="w-0.5 h-8 bg-border mt-2" />
                      )}
                    </div>
                    <div className="flex-1 pb-4">
                      <h4 className="font-semibold">{item.title}</h4>
                      <p className="text-sm text-muted-foreground">{item.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Data Sync Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-3 gap-4">
                <div className="p-4 rounded-lg bg-muted/50">
                  <Users className="h-5 w-5 text-primary mb-2" />
                  <h4 className="font-semibold">Employee Data</h4>
                  <ul className="text-sm text-muted-foreground mt-2 space-y-1">
                    <li>• Name & contact info</li>
                    <li>• Pay rate</li>
                    <li>• Department/location</li>
                    <li>• Tax withholdings</li>
                  </ul>
                </div>
                <div className="p-4 rounded-lg bg-muted/50">
                  <Calendar className="h-5 w-5 text-primary mb-2" />
                  <h4 className="font-semibold">Time Data</h4>
                  <ul className="text-sm text-muted-foreground mt-2 space-y-1">
                    <li>• Clock in/out times</li>
                    <li>• Service codes</li>
                    <li>• Client assignments</li>
                    <li>• Overtime calculations</li>
                  </ul>
                </div>
                <div className="p-4 rounded-lg bg-muted/50">
                  <FileText className="h-5 w-5 text-primary mb-2" />
                  <h4 className="font-semibold">Payroll Output</h4>
                  <ul className="text-sm text-muted-foreground mt-2 space-y-1">
                    <li>• Pay stubs</li>
                    <li>• Tax documents</li>
                    <li>• Deposit confirmations</li>
                    <li>• Year-end reports</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="settings" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Sync Settings</CardTitle>
              <CardDescription>Configure how data flows to your payroll provider</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 rounded-lg border">
                  <div>
                    <h4 className="font-medium">Auto-sync approved timesheets</h4>
                    <p className="text-sm text-muted-foreground">Automatically send approved hours to payroll</p>
                  </div>
                  <Badge variant="outline">Enabled</Badge>
                </div>
                <div className="flex items-center justify-between p-4 rounded-lg border">
                  <div>
                    <h4 className="font-medium">Sync frequency</h4>
                    <p className="text-sm text-muted-foreground">How often data syncs with payroll</p>
                  </div>
                  <Badge>Real-time</Badge>
                </div>
                <div className="flex items-center justify-between p-4 rounded-lg border">
                  <div>
                    <h4 className="font-medium">Include overtime calculations</h4>
                    <p className="text-sm text-muted-foreground">Auto-calculate OT based on Ohio labor laws</p>
                  </div>
                  <Badge variant="outline">Enabled</Badge>
                </div>
              </div>

              <div className="pt-4 border-t">
                <h4 className="font-medium mb-3">Connection Status</h4>
                <div className="p-4 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800">
                  <div className="flex items-center gap-2 text-amber-800 dark:text-amber-200">
                    <AlertCircle className="h-5 w-5" />
                    <span className="font-medium">No payroll provider connected</span>
                  </div>
                  <p className="text-sm text-amber-700 dark:text-amber-300 mt-1">
                    Connect a provider above to enable automatic time sync and payroll processing.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
