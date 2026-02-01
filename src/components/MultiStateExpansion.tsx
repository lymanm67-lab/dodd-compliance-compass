import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { 
  MapPin, 
  CheckCircle2, 
  Clock, 
  Bell,
  Star,
  Globe,
  ArrowRight,
  Sparkles
} from "lucide-react";
import { toast } from "sonner";

interface StateInfo {
  code: string;
  name: string;
  status: "active" | "coming_soon" | "planned";
  features?: string[];
  launchDate?: string;
  waitlistCount?: number;
}

const STATES: StateInfo[] = [
  {
    code: "OH",
    name: "Ohio",
    status: "active",
    features: ["DODD Compliance", "EVV Integration", "MCO Billing", "Staff Certifications"]
  },
  {
    code: "PA",
    name: "Pennsylvania",
    status: "coming_soon",
    launchDate: "Q2 2026",
    waitlistCount: 47
  },
  {
    code: "IN",
    name: "Indiana",
    status: "coming_soon",
    launchDate: "Q3 2026",
    waitlistCount: 32
  },
  {
    code: "MI",
    name: "Michigan",
    status: "coming_soon",
    launchDate: "Q3 2026",
    waitlistCount: 28
  },
  {
    code: "KY",
    name: "Kentucky",
    status: "planned",
    launchDate: "Q4 2026",
    waitlistCount: 19
  },
  {
    code: "WV",
    name: "West Virginia",
    status: "planned",
    launchDate: "2027",
    waitlistCount: 12
  }
];

export function MultiStateExpansion() {
  const [selectedState, setSelectedState] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [joinedWaitlist, setJoinedWaitlist] = useState<string[]>([]);

  const handleJoinWaitlist = (stateCode: string) => {
    if (!email) {
      toast.error("Please enter your email to join the waitlist");
      return;
    }
    
    if (!email.includes("@")) {
      toast.error("Please enter a valid email address");
      return;
    }

    setJoinedWaitlist([...joinedWaitlist, stateCode]);
    toast.success(`You've been added to the ${STATES.find(s => s.code === stateCode)?.name} waitlist!`);
    setEmail("");
    setSelectedState(null);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "active":
        return <Badge className="bg-primary">Active</Badge>;
      case "coming_soon":
        return <Badge variant="secondary" className="bg-amber-500/20 text-amber-600">Coming Soon</Badge>;
      case "planned":
        return <Badge variant="outline">Planned</Badge>;
      default:
        return null;
    }
  };

  const activeStates = STATES.filter(s => s.status === "active");
  const comingSoonStates = STATES.filter(s => s.status === "coming_soon");
  const plannedStates = STATES.filter(s => s.status === "planned");

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="flex items-center justify-center gap-2 mb-2">
          <Globe className="h-8 w-8 text-primary" />
          <h2 className="text-2xl font-bold">Multi-State Expansion</h2>
        </div>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          We're bringing compliance excellence to I/DD providers across the nation. 
          Currently serving Ohio with plans to expand to neighboring states.
        </p>
      </div>

      {/* Active States */}
      <Card className="border-primary/30 bg-primary/5">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-primary" />
            Currently Available
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4">
            {activeStates.map((state) => (
              <div 
                key={state.code}
                className="flex flex-col md:flex-row items-start md:items-center justify-between p-4 rounded-lg bg-background border"
              >
                <div className="flex items-center gap-4 mb-3 md:mb-0">
                  <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                    <span className="text-xl font-bold text-primary">{state.code}</span>
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold">{state.name}</h3>
                      {getStatusBadge(state.status)}
                      <Badge variant="outline" className="ml-2">
                        <Star className="h-3 w-3 mr-1 fill-amber-500 text-amber-500" />
                        Primary Market
                      </Badge>
                    </div>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {state.features?.map((feature) => (
                        <Badge key={feature} variant="secondary" className="text-xs">
                          {feature}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
                <Button className="w-full md:w-auto">
                  <ArrowRight className="h-4 w-4 mr-2" />
                  Get Started
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Coming Soon States */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-amber-500" />
            Coming Soon
          </CardTitle>
          <CardDescription>
            Join the waitlist to get early access and help shape features for your state
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-4">
            {comingSoonStates.map((state) => (
              <div 
                key={state.code}
                className="p-4 rounded-lg border hover:border-primary/50 transition-colors"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-amber-500/10 flex items-center justify-center">
                      <span className="font-bold text-amber-600">{state.code}</span>
                    </div>
                    <div>
                      <h3 className="font-semibold">{state.name}</h3>
                      <p className="text-xs text-muted-foreground">Launch: {state.launchDate}</p>
                    </div>
                  </div>
                  {getStatusBadge(state.status)}
                </div>

                {selectedState === state.code ? (
                  <div className="space-y-2">
                    <Input
                      type="email"
                      placeholder="Enter your email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                    <div className="flex gap-2">
                      <Button 
                        size="sm" 
                        onClick={() => handleJoinWaitlist(state.code)}
                        className="flex-1"
                      >
                        Join Waitlist
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => setSelectedState(null)}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">
                      {state.waitlistCount}+ providers waiting
                    </span>
                    {joinedWaitlist.includes(state.code) ? (
                      <Badge className="bg-primary">
                        <CheckCircle2 className="h-3 w-3 mr-1" />
                        On Waitlist
                      </Badge>
                    ) : (
                      <Button size="sm" variant="outline" onClick={() => setSelectedState(state.code)}>
                        <Bell className="h-3 w-3 mr-1" />
                        Notify Me
                      </Button>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Planned States */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="h-5 w-5" />
            On Our Roadmap
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {plannedStates.map((state) => (
              <div 
                key={state.code}
                className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
              >
                <div className="flex items-center gap-2">
                  <span className="font-medium">{state.code}</span>
                  <span className="text-sm text-muted-foreground">{state.name}</span>
                </div>
                <span className="text-xs text-muted-foreground">{state.launchDate}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Request a State */}
      <Card className="bg-gradient-to-r from-primary/5 to-accent/5">
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Sparkles className="h-8 w-8 text-primary" />
              <div>
                <h3 className="font-semibold">Don't see your state?</h3>
                <p className="text-sm text-muted-foreground">
                  Let us know and we'll prioritize based on demand
                </p>
              </div>
            </div>
            <Button variant="outline">
              Request a State
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
