import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Smartphone, Clock, MapPin, Camera, Lock, CheckCircle2 } from "lucide-react";
import { useSubscription } from "@/hooks/useSubscription";
import { cn } from "@/lib/utils";

const FEATURES = [
  { icon: MapPin, label: "GPS Location Verification", description: "Automatic location capture at clock-in/out" },
  { icon: Camera, label: "Photo Verification", description: "Optional selfie verification for compliance" },
  { icon: Clock, label: "Real-time Tracking", description: "Live dashboard for supervisors" },
  { icon: CheckCircle2, label: "EVV Compliant", description: "Meets Ohio EVV requirements" },
];

export function MobileClockInPlaceholder() {
  const { hasFeatureAccess } = useSubscription();
  const hasAccess = hasFeatureAccess("mobile_clock_in");

  return (
    <Card className={cn(
      "relative overflow-hidden border-2",
      hasAccess 
        ? "border-green-500/30 bg-gradient-to-br from-green-500/5 to-emerald-500/5" 
        : "border-muted bg-muted/30"
    )}>
      {!hasAccess && (
        <div className="absolute inset-0 bg-background/60 backdrop-blur-[1px] z-10 flex items-center justify-center">
          <div className="text-center p-4">
            <Lock className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
            <p className="text-sm font-medium">Growth Tier Feature</p>
            <p className="text-xs text-muted-foreground mt-1">Upgrade to access Mobile Clock-In</p>
          </div>
        </div>
      )}
      
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-green-500/10">
              <Smartphone className="w-5 h-5 text-green-500" />
            </div>
            <div>
              <CardTitle className="text-lg">Mobile Clock-In</CardTitle>
              <CardDescription>Staff time tracking with GPS verification</CardDescription>
            </div>
          </div>
          <Badge variant="outline" className="bg-green-500/10 text-green-600 border-green-500/30">
            Growth
          </Badge>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          {FEATURES.map((feature, idx) => (
            <div key={idx} className="flex items-start gap-2 p-2 rounded-lg bg-background/50">
              <feature.icon className="w-4 h-4 text-green-500 mt-0.5 shrink-0" />
              <div>
                <p className="text-xs font-medium">{feature.label}</p>
                <p className="text-[10px] text-muted-foreground">{feature.description}</p>
              </div>
            </div>
          ))}
        </div>
        
        <div className="p-3 rounded-lg bg-green-500/5 border border-green-500/20">
          <p className="text-xs text-muted-foreground text-center">
            <span className="font-medium text-green-600">Coming Soon:</span> Native iOS/Android apps with offline support
          </p>
        </div>
        
        {hasAccess && (
          <Button className="w-full" variant="outline">
            <Smartphone className="w-4 h-4 mr-2" />
            Launch Mobile App
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
