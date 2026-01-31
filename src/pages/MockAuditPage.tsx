import { PageSEOConfig } from "@/components/seo/PageSEO";
import { SelfServiceMockAudit } from "@/components/SelfServiceMockAudit";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ClipboardCheck, Shield, AlertTriangle } from "lucide-react";

export default function MockAuditPage() {
  return (
    <>
      <PageSEOConfig page="sitePrep" />
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 bg-primary/10 rounded-xl">
              <ClipboardCheck className="h-8 w-8 text-primary" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-3xl font-bold">Self-Service Mock Audit</h1>
                <Badge className="bg-accent text-accent-foreground">AI-Powered</Badge>
              </div>
              <p className="text-muted-foreground">
                Simulate an Ohio DODD compliance review and get AI-powered action items
              </p>
            </div>
          </div>

          {/* Info Cards */}
          <div className="grid md:grid-cols-3 gap-4 mb-6">
            <Card className="bg-primary/5 border-primary/20">
              <CardContent className="pt-4">
                <div className="flex items-center gap-2 mb-2">
                  <Shield className="h-5 w-5 text-primary" />
                  <span className="font-semibold">20+ OAC-Referenced Items</span>
                </div>
                <p className="text-sm text-muted-foreground">
                  Questions aligned with actual DODD compliance review tools
                </p>
              </CardContent>
            </Card>
            <Card className="bg-accent/5 border-accent/20">
              <CardContent className="pt-4">
                <div className="flex items-center gap-2 mb-2">
                  <ClipboardCheck className="h-5 w-5 text-accent" />
                  <span className="font-semibold">Instant Risk Assessment</span>
                </div>
                <p className="text-sm text-muted-foreground">
                  See your compliance score and high-risk areas immediately
                </p>
              </CardContent>
            </Card>
            <Card className="bg-amber-500/5 border-amber-500/20">
              <CardContent className="pt-4">
                <div className="flex items-center gap-2 mb-2">
                  <AlertTriangle className="h-5 w-5 text-amber-500" />
                  <span className="font-semibold">AI Action Items</span>
                </div>
                <p className="text-sm text-muted-foreground">
                  Get personalized recommendations based on your answers
                </p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Mock Audit Tool */}
        <SelfServiceMockAudit />
      </div>
    </>
  );
}
