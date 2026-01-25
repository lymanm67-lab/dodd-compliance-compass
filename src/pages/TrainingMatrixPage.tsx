import { useState } from "react";
import { Layout } from "@/components/Layout";
import { PageSEOConfig } from "@/components/seo/PageSEO";
import { TrainingRequirementsMatrix } from "@/components/TrainingRequirementsMatrix";
import { TrainingReportPDF } from "@/components/TrainingReportPDF";
import { TextToSpeech } from "@/components/TextToSpeech";
import { Card, CardContent } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Shield, ArrowRight, Users, FileText, Sparkles, RefreshCw } from "lucide-react";
import { useDemo } from "@/contexts/DemoContext";
import { DemoDataBadge } from "@/components/DemoDataBadge";
import { toast } from "sonner";

const pageGuideText = `Training Requirements Matrix. This tool helps you track position-based training requirements, compliance tracking, and reporting. Surveyor's Perspective: Training compliance is one of the first things surveyors check. Each gap represents a potential citation and liability risk. This matrix helps you proactively identify and address training deficiencies before your next site visit. You can manage your staff members and their positions through Staff Management. You can also record individual training completions through the Training Tracker.`;

export default function TrainingMatrixPage() {
  const { isDemoMode } = useDemo();
  const [demoRefreshKey, setDemoRefreshKey] = useState(0);
  
  const handleRefreshDemoData = () => {
    setDemoRefreshKey(prev => prev + 1);
    toast.success("Demo data refreshed");
  };
  
  return (
    <Layout>
      <PageSEOConfig page="training" />
      <div className="py-6 px-4">
        <div className="container mx-auto max-w-7xl">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-3">
              <div>
                <h1 className="text-3xl font-display font-bold text-foreground flex items-center gap-3">
                  <Shield className="h-8 w-8 text-primary" />
                  Training Requirements Matrix
                </h1>
                <p className="text-muted-foreground mt-1">
                  Position-based training requirements, compliance tracking, and reporting
                </p>
              </div>
              {isDemoMode && <DemoDataBadge />}
            </div>
            <div className="flex gap-2">
              {isDemoMode && (
                <Button variant="outline" size="sm" onClick={handleRefreshDemoData}>
                  <RefreshCw className="h-4 w-4 mr-1" />
                  Refresh Demo
                </Button>
              )}
              <TextToSpeech 
                text={pageGuideText}
                variant="button"
                label="Listen"
              />
              <TrainingReportPDF />
            </div>
          </div>

          {/* Demo Mode Notice */}
          {isDemoMode && (
            <Card className="mb-6 bg-gradient-to-r from-primary/10 to-accent/10 border-primary/20">
              <CardContent className="py-4">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-primary" />
                  <p className="text-sm text-muted-foreground">
                    <strong className="text-foreground">Demo Mode Active:</strong> Viewing sample staff training data with 
                    8 staff members across various positions showing current, expiring, expired, and missing trainings.
                  </p>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Risk Framing Note */}
          <Card className="mb-6 bg-gradient-to-r from-navy/5 to-gold/5 border-navy/20">
            <CardContent className="py-4">
              <p className="text-sm text-muted-foreground">
                <strong className="text-foreground">Surveyor's Perspective:</strong> Training compliance is one of the first 
                things surveyors check. Each gap represents a potential citation and liability risk. This matrix helps you 
                proactively identify and address training deficiencies before your next site visit.
              </p>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <Alert>
              <Users className="h-4 w-4" />
              <AlertDescription className="flex items-center justify-between">
                <span>Manage your staff members and their certifications</span>
                <Button variant="outline" size="sm" asChild>
                  <Link to="/certifications">
                    Staff Certifications
                    <ArrowRight className="h-4 w-4 ml-1" />
                  </Link>
                </Button>
              </AlertDescription>
            </Alert>
            <Alert>
              <FileText className="h-4 w-4" />
              <AlertDescription className="flex items-center justify-between">
                <span>Record individual training completions</span>
                <Button variant="outline" size="sm" asChild>
                  <Link to="/certifications">
                    Training Tracker
                    <ArrowRight className="h-4 w-4 ml-1" />
                  </Link>
                </Button>
              </AlertDescription>
            </Alert>
          </div>

          {/* Main Matrix Component */}
          <TrainingRequirementsMatrix refreshKey={demoRefreshKey} />
        </div>
      </div>
    </Layout>
  );
}
