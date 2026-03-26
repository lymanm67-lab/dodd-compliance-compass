import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import {
  Smartphone,
  Star,
  Download,
  Shield,
  Camera,
  Bell,
  Fingerprint,
  Wifi,
  MapPin,
  CheckCircle2,
  ExternalLink,
  Apple,
  Image,
  AlertTriangle,
} from "lucide-react";
import { toast } from "sonner";

interface AppStoreRequirement {
  id: string;
  category: string;
  requirement: string;
  status: "complete" | "in-progress" | "not-started";
  platform: "both" | "ios" | "android";
  notes?: string;
}

const REQUIREMENTS: AppStoreRequirement[] = [
  // App Configuration
  { id: "r1", category: "Configuration", requirement: "Capacitor project initialized", status: "complete", platform: "both" },
  { id: "r2", category: "Configuration", requirement: "App ID and bundle ID configured", status: "complete", platform: "both", notes: "app.lovable.5fee2fa3b5ed4c77a25f5425e457197e" },
  { id: "r3", category: "Configuration", requirement: "PWA manifest configured", status: "complete", platform: "both" },
  { id: "r4", category: "Configuration", requirement: "Service worker with offline support", status: "complete", platform: "both" },
  // Assets
  { id: "r5", category: "Assets", requirement: "App icon (1024x1024)", status: "complete", platform: "both" },
  { id: "r6", category: "Assets", requirement: "Splash screen images", status: "complete", platform: "both" },
  { id: "r7", category: "Assets", requirement: "App Store screenshots (6.5\", 5.5\")", status: "in-progress", platform: "ios" },
  { id: "r8", category: "Assets", requirement: "Play Store feature graphic (1024x500)", status: "in-progress", platform: "android" },
  // Compliance
  { id: "r9", category: "Compliance", requirement: "Privacy policy URL", status: "complete", platform: "both" },
  { id: "r10", category: "Compliance", requirement: "Terms of service URL", status: "complete", platform: "both" },
  { id: "r11", category: "Compliance", requirement: "HIPAA compliance documentation", status: "complete", platform: "both" },
  { id: "r12", category: "Compliance", requirement: "Data handling disclosure", status: "in-progress", platform: "both" },
  // Native Features
  { id: "r13", category: "Native Features", requirement: "Push notifications (FCM/APNs)", status: "complete", platform: "both" },
  { id: "r14", category: "Native Features", requirement: "GPS/Location services", status: "complete", platform: "both" },
  { id: "r15", category: "Native Features", requirement: "Camera (signature capture)", status: "complete", platform: "both" },
  { id: "r16", category: "Native Features", requirement: "Biometric authentication", status: "in-progress", platform: "both" },
  { id: "r17", category: "Native Features", requirement: "Offline data persistence", status: "complete", platform: "both" },
  // Store Listing
  { id: "r18", category: "Store Listing", requirement: "App title and subtitle", status: "complete", platform: "both" },
  { id: "r19", category: "Store Listing", requirement: "Full description (4000 chars)", status: "in-progress", platform: "both" },
  { id: "r20", category: "Store Listing", requirement: "Keywords/tags", status: "in-progress", platform: "both" },
  { id: "r21", category: "Store Listing", requirement: "Category: Medical / Business", status: "complete", platform: "both" },
  { id: "r22", category: "Store Listing", requirement: "Age rating: 4+ / Everyone", status: "complete", platform: "both" },
  // Testing
  { id: "r23", category: "Testing", requirement: "TestFlight beta build", status: "not-started", platform: "ios" },
  { id: "r24", category: "Testing", requirement: "Internal testing track (Play Store)", status: "not-started", platform: "android" },
  { id: "r25", category: "Testing", requirement: "Crash-free rate >99%", status: "in-progress", platform: "both" },
];

const NATIVE_CAPABILITIES = [
  { name: "Push Notifications", icon: Bell, status: "ready", description: "Real-time compliance alerts, shift reminders, and clock-in notifications" },
  { name: "GPS Verification", icon: MapPin, status: "ready", description: "EVV location verification for clock-in/out with geofencing" },
  { name: "Camera & Signatures", icon: Camera, status: "ready", description: "Digital signature capture and document scanning" },
  { name: "Biometric Auth", icon: Fingerprint, status: "beta", description: "Face ID and fingerprint login for HIPAA-compliant access" },
  { name: "Offline Mode", icon: Wifi, status: "ready", description: "Full EVV and form functionality without internet" },
  { name: "Secure Storage", icon: Shield, status: "ready", description: "Encrypted local storage for PHI data" },
];

export default function AppStoreReadinessPage() {
  const [selectedPlatform, setSelectedPlatform] = useState<"all" | "ios" | "android">("all");

  const filtered = REQUIREMENTS.filter(r => selectedPlatform === "all" || r.platform === "both" || r.platform === selectedPlatform);
  const completeCount = filtered.filter(r => r.status === "complete").length;
  const totalCount = filtered.length;
  const readinessPercent = Math.round((completeCount / totalCount) * 100);

  const categories = [...new Set(REQUIREMENTS.map(r => r.category))];

  return (
    <div className="container mx-auto py-6 px-4 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-2">
            <Smartphone className="h-7 w-7 text-primary" />
            App Store Readiness
          </h1>
          <p className="text-muted-foreground mt-1">
            Track requirements for Apple App Store and Google Play Store submission
          </p>
        </div>
        <div className="flex gap-2">
          <Badge variant="outline" className={readinessPercent >= 80 ? "bg-green-50 dark:bg-green-900/20" : "bg-amber-50 dark:bg-amber-900/20"}>
            {readinessPercent}% Ready
          </Badge>
        </div>
      </div>

      {/* Readiness Overview */}
      <div className="grid md:grid-cols-2 gap-4">
        <Card className="bg-gradient-to-br from-muted/30 to-muted/10">
          <CardContent className="pt-6 flex items-center gap-4">
            <div className="p-3 rounded-xl bg-muted">
              <Apple className="h-8 w-8" />
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-lg">iOS App Store</h3>
              <p className="text-sm text-muted-foreground">Apple App Store submission</p>
              <div className="flex items-center gap-2 mt-2">
                <Progress value={75} className="flex-1 h-2" />
                <span className="text-sm font-medium">75%</span>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-muted/30 to-muted/10">
          <CardContent className="pt-6 flex items-center gap-4">
            <div className="p-3 rounded-xl bg-muted">
              <Smartphone className="h-8 w-8" />
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-lg">Google Play Store</h3>
              <p className="text-sm text-muted-foreground">Play Store submission</p>
              <div className="flex items-center gap-2 mt-2">
                <Progress value={70} className="flex-1 h-2" />
                <span className="text-sm font-medium">70%</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="checklist" className="space-y-4">
        <TabsList>
          <TabsTrigger value="checklist">Checklist</TabsTrigger>
          <TabsTrigger value="capabilities">Native Capabilities</TabsTrigger>
          <TabsTrigger value="listing">Store Listing</TabsTrigger>
        </TabsList>

        <TabsContent value="checklist">
          <div className="space-y-4">
            {categories.map(category => {
              const items = filtered.filter(r => r.category === category);
              const done = items.filter(r => r.status === "complete").length;
              return (
                <Card key={category}>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base flex items-center justify-between">
                      {category}
                      <Badge variant="outline" className="text-xs">{done}/{items.length}</Badge>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {items.map(req => (
                        <div key={req.id} className="flex items-center justify-between p-2 rounded-lg bg-muted/30">
                          <div className="flex items-center gap-2">
                            {req.status === "complete" ? (
                              <CheckCircle2 className="h-4 w-4 text-green-500 shrink-0" />
                            ) : req.status === "in-progress" ? (
                              <div className="h-4 w-4 rounded-full border-2 border-amber-500 shrink-0" />
                            ) : (
                              <div className="h-4 w-4 rounded-full border-2 border-muted-foreground shrink-0" />
                            )}
                            <span className="text-sm">{req.requirement}</span>
                            {req.platform !== "both" && (
                              <Badge variant="outline" className="text-[10px]">{req.platform}</Badge>
                            )}
                          </div>
                          <Badge className={
                            req.status === "complete" ? "bg-green-500/10 text-green-700 dark:text-green-400 text-[10px]" :
                            req.status === "in-progress" ? "bg-amber-500/10 text-amber-700 dark:text-amber-400 text-[10px]" :
                            "bg-muted text-muted-foreground text-[10px]"
                          }>
                            {req.status}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="capabilities">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {NATIVE_CAPABILITIES.map(cap => {
              const Icon = cap.icon;
              return (
                <Card key={cap.name}>
                  <CardContent className="pt-6">
                    <div className="flex items-start gap-3">
                      <div className="p-2 rounded-lg bg-primary/10">
                        <Icon className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-medium">{cap.name}</h4>
                          <Badge variant={cap.status === "ready" ? "default" : "secondary"} className="text-[10px]">
                            {cap.status}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">{cap.description}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="listing">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">App Store Listing Preview</CardTitle>
              <CardDescription>How your app will appear in the store</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="p-6 rounded-xl border bg-muted/20">
                <div className="flex items-start gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-primary flex items-center justify-center text-primary-foreground font-bold text-2xl">
                    F
                  </div>
                  <div>
                    <h3 className="text-xl font-bold">FocusOS™ - DD Compliance</h3>
                    <p className="text-sm text-muted-foreground">CareBridge Solutions LLC</p>
                    <div className="flex items-center gap-2 mt-1">
                      <div className="flex">{[1,2,3,4].map(i => <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />)}<Star className="h-4 w-4 text-amber-400" /></div>
                      <span className="text-xs text-muted-foreground">4.8 • 127 Ratings</span>
                    </div>
                    <div className="flex gap-2 mt-2">
                      <Badge>Medical</Badge>
                      <Badge variant="outline">Free</Badge>
                      <Badge variant="outline">Age 4+</Badge>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-medium mb-2">Description</h4>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  FocusOS™ is the all-in-one compliance and operations platform purpose-built for developmental disabilities (DD/IDD) service providers. Manage EVV, billing, staff certifications, DODD compliance, and more — all from your phone.
                </p>
                <p className="text-sm text-muted-foreground leading-relaxed mt-2">
                  Features include GPS-verified electronic visit verification, automated MCO billing, real-time compliance monitoring, staff scheduling with AI matching, payroll integration, and HIPAA-compliant documentation.
                </p>
              </div>

              <div>
                <h4 className="font-medium mb-2">What's New (v2.0)</h4>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Multi-state support (OH, IN, PA, MI, KY, WV)</li>
                  <li>• AI-powered scheduling and caregiver matching</li>
                  <li>• OASIS-E1 clinical documentation</li>
                  <li>• Enhanced offline mode with auto-sync</li>
                  <li>• EVV-to-Payroll automation pipeline</li>
                </ul>
              </div>

              <Button className="w-full" onClick={() => toast.info("App store submission requires building and signing the native app locally. See the deployment guide.")}>
                <Download className="h-4 w-4 mr-2" />View Deployment Guide
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
