import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FileText, Send, AlertCircle, CheckCircle2, Lock, TrendingUp } from "lucide-react";
import { useSubscription } from "@/hooks/useSubscription";
import { cn } from "@/lib/utils";

const FEATURES = [
  { icon: Send, label: "Direct Submission", description: "Submit claims to all Ohio MCOs" },
  { icon: AlertCircle, label: "Error Prevention", description: "Real-time validation before submission" },
  { icon: CheckCircle2, label: "Status Tracking", description: "Monitor claim status in real-time" },
  { icon: TrendingUp, label: "Analytics", description: "Track approval rates and patterns" },
];

const MCO_LOGOS = [
  { name: "CareSource", color: "bg-blue-500" },
  { name: "Molina", color: "bg-green-500" },
  { name: "UHC", color: "bg-orange-500" },
  { name: "Buckeye", color: "bg-purple-500" },
];

export function MCOClaimSubmissionPlaceholder() {
  const { hasFeatureAccess } = useSubscription();
  const hasAccess = hasFeatureAccess("mco_claim_submission");

  return (
    <Card className={cn(
      "relative overflow-hidden border-2",
      hasAccess 
        ? "border-blue-500/30 bg-gradient-to-br from-blue-500/5 to-indigo-500/5" 
        : "border-muted bg-muted/30"
    )}>
      {!hasAccess && (
        <div className="absolute inset-0 bg-background/60 backdrop-blur-[1px] z-10 flex items-center justify-center">
          <div className="text-center p-4">
            <Lock className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
            <p className="text-sm font-medium">Professional Tier Feature</p>
            <p className="text-xs text-muted-foreground mt-1">Upgrade to access MCO Claim Submission</p>
          </div>
        </div>
      )}
      
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-blue-500/10">
              <FileText className="w-5 h-5 text-blue-500" />
            </div>
            <div>
              <CardTitle className="text-lg">MCO Claim Submission</CardTitle>
              <CardDescription>Direct claims to Ohio Medicaid MCOs</CardDescription>
            </div>
          </div>
          <Badge variant="outline" className="bg-blue-500/10 text-blue-600 border-blue-500/30">
            Pro
          </Badge>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        <div className="flex items-center justify-center gap-2 py-2">
          {MCO_LOGOS.map((mco, idx) => (
            <div 
              key={idx} 
              className={cn("w-8 h-8 rounded-full flex items-center justify-center text-white text-[10px] font-bold", mco.color)}
            >
              {mco.name.charAt(0)}
            </div>
          ))}
        </div>
        
        <div className="grid grid-cols-2 gap-3">
          {FEATURES.map((feature, idx) => (
            <div key={idx} className="flex items-start gap-2 p-2 rounded-lg bg-background/50">
              <feature.icon className="w-4 h-4 text-blue-500 mt-0.5 shrink-0" />
              <div>
                <p className="text-xs font-medium">{feature.label}</p>
                <p className="text-[10px] text-muted-foreground">{feature.description}</p>
              </div>
            </div>
          ))}
        </div>
        
        <div className="p-3 rounded-lg bg-blue-500/5 border border-blue-500/20">
          <p className="text-xs text-muted-foreground text-center">
            <span className="font-medium text-blue-600">Integration:</span> Connects with EVV data for automatic claim generation
          </p>
        </div>
        
        {hasAccess && (
          <Button className="w-full" variant="outline">
            <Send className="w-4 h-4 mr-2" />
            Submit Claims
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
