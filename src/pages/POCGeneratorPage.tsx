import { PageSEOConfig } from "@/components/seo/PageSEO";
import { AutomatedPOCGenerator } from "@/components/AutomatedPOCGenerator";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FileText, Sparkles, Clock } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

export default function POCGeneratorPage() {
  return (
    <>
      <PageSEOConfig page="pocHelper" />
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 bg-primary/10 rounded-xl">
              <FileText className="h-8 w-8 text-primary" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-3xl font-bold">AI POC Generator</h1>
                <Badge className="bg-accent text-accent-foreground">DRIVEN Framework</Badge>
              </div>
              <p className="text-muted-foreground">
                Generate professional Plans of Correction from citation text using AI
              </p>
            </div>
          </div>

          {/* Info Cards */}
          <div className="grid md:grid-cols-3 gap-4 mb-6">
            <Card className="bg-primary/5 border-primary/20">
              <CardContent className="pt-4">
                <div className="flex items-center gap-2 mb-2">
                  <Sparkles className="h-5 w-5 text-primary" />
                  <span className="font-semibold">AI-Powered</span>
                </div>
                <p className="text-sm text-muted-foreground">
                  FocusOS AI generates professional POC language
                </p>
              </CardContent>
            </Card>
            <Card className="bg-accent/5 border-accent/20">
              <CardContent className="pt-4">
                <div className="flex items-center gap-2 mb-2">
                  <FileText className="h-5 w-5 text-accent" />
                  <span className="font-semibold">DRIVEN Framework</span>
                </div>
                <p className="text-sm text-muted-foreground">
                  Structured format surveyors expect to see
                </p>
              </CardContent>
            </Card>
            <Card className="bg-green-500/5 border-green-500/20">
              <CardContent className="pt-4">
                <div className="flex items-center gap-2 mb-2">
                  <Clock className="h-5 w-5 text-green-500" />
                  <span className="font-semibold">Save Hours</span>
                </div>
                <p className="text-sm text-muted-foreground">
                  Generate complete POCs in under 60 seconds
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="flex gap-2">
            <Button variant="outline" asChild>
              <Link to="/poc-helper">View DRIVEN Framework Guide →</Link>
            </Button>
          </div>
        </div>

        {/* POC Generator Tool */}
        <AutomatedPOCGenerator />
      </div>
    </>
  );
}
