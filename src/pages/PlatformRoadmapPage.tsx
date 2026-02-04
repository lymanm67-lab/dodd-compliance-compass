import { SEOHead } from "@/components/SEOHead";
import { AppLayout } from "@/components/AppLayout";
import StrategicRoadmap from "@/components/roadmap/StrategicRoadmap";
import PayrollIntegrations from "@/components/integrations/PayrollIntegrations";
import ODHIntegrationStatus from "@/components/integrations/ODHIntegrationStatus";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Smartphone, 
  Download, 
  Apple, 
  Smartphone as Android,
  QrCode,
  ExternalLink
} from "lucide-react";

export default function PlatformRoadmapPage() {
  return (
    <AppLayout>
      <SEOHead
        title="Platform Roadmap | FocusOS"
        description="See what's coming next to FocusOS - native mobile apps, payroll integrations, and ODH compliance tracking"
      />
      
      <div className="container max-w-6xl py-6 space-y-6">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">Platform Roadmap</h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Our commitment to building the most comprehensive compliance operating system for Ohio HCBS providers
          </p>
        </div>

        {/* Native Mobile App Section */}
        <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-transparent">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Smartphone className="h-5 w-5 text-primary" />
              Native Mobile App
              <Badge variant="secondary">
                In Development
              </Badge>
            </CardTitle>
            <CardDescription>
              Full native iOS and Android apps with offline sync, push notifications, and biometric login
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-4">
                <h4 className="font-medium">Coming Features</h4>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-center gap-2">
                    <Badge variant="outline" className="h-5 w-5 p-0 justify-center">✓</Badge>
                    Offline-first EVV clock-in/out
                  </li>
                  <li className="flex items-center gap-2">
                    <Badge variant="outline" className="h-5 w-5 p-0 justify-center">✓</Badge>
                    Push notifications for compliance deadlines
                  </li>
                  <li className="flex items-center gap-2">
                    <Badge variant="outline" className="h-5 w-5 p-0 justify-center">✓</Badge>
                    Camera-based receipt scanning
                  </li>
                  <li className="flex items-center gap-2">
                    <Badge variant="outline" className="h-5 w-5 p-0 justify-center">✓</Badge>
                    Face ID / Touch ID authentication
                  </li>
                  <li className="flex items-center gap-2">
                    <Badge variant="outline" className="h-5 w-5 p-0 justify-center">✓</Badge>
                    GPS-verified visit locations
                  </li>
                </ul>
              </div>
              
              <div className="flex flex-col items-center justify-center p-6 bg-muted/50 rounded-lg">
                <div className="flex gap-4 mb-4">
                  <div className="p-3 bg-background rounded-xl shadow-sm">
                    <Apple className="h-8 w-8" />
                  </div>
                  <div className="p-3 bg-background rounded-xl shadow-sm">
                    <Android className="h-8 w-8" />
                  </div>
                </div>
                <p className="text-sm text-muted-foreground text-center mb-4">
                  Expected launch: Q1 2026
                </p>
                <Button variant="outline" size="sm">
                  <QrCode className="h-4 w-4 mr-2" />
                  Join Beta Waitlist
                </Button>
              </div>
            </div>

            <div className="mt-6 p-4 bg-muted/30 rounded-lg">
              <h4 className="font-medium mb-2">Try the Web App Now</h4>
              <p className="text-sm text-muted-foreground mb-3">
                Install FocusOS as a Progressive Web App (PWA) on your device for an app-like experience today.
              </p>
              <Button size="sm" asChild>
                <a href="/install">
                  <Download className="h-4 w-4 mr-2" />
                  Install PWA
                </a>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Strategic Roadmap */}
        <StrategicRoadmap />

        {/* ODH Integration */}
        <ODHIntegrationStatus />

        {/* Payroll Integrations */}
        <PayrollIntegrations />

        {/* Competitive Score Card */}
        <Card>
          <CardHeader>
            <CardTitle>Competitive Analysis Score</CardTitle>
            <CardDescription>
              How FocusOS compares to legacy compliance platforms
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 sm:grid-cols-3 text-center">
              <div className="p-4 bg-muted/50 rounded-lg">
                <div className="text-3xl font-bold text-primary mb-1">92</div>
                <div className="text-sm text-muted-foreground">Current Score</div>
              </div>
              <div className="p-4 bg-muted/50 rounded-lg">
                <div className="text-3xl font-bold text-primary mb-1">100</div>
                <div className="text-sm text-muted-foreground">Target Score</div>
              </div>
              <div className="p-4 bg-muted/50 rounded-lg">
                <div className="text-3xl font-bold text-accent-foreground mb-1">+8</div>
                <div className="text-sm text-muted-foreground">Points to Go</div>
              </div>
            </div>
            
            <div className="mt-4 p-3 bg-primary/10 rounded-lg border border-primary/20">
              <p className="text-sm text-foreground">
                <strong>92/100</strong> = Near-massively superior. With native mobile (+3), ODH integration (+2), 
                payroll sync (+2), and county board portal (+1), FocusOS will achieve full competitive dominance.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
