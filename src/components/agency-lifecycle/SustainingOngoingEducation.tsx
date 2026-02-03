import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { CollapsiblePageSection } from "@/components/CollapsiblePageSection";
import { Button } from "@/components/ui/button";
import { 
  RefreshCw, 
  Calendar, 
  Clock, 
  CheckCircle2,
  AlertTriangle,
  FileText,
  GraduationCap
} from "lucide-react";
import { PROVIDER_QUALIFICATIONS } from "@/data/providerQualificationsData";
import { cn } from "@/lib/utils";

export function SustainingOngoingEducation() {
  const [activeTab, setActiveTab] = useState("icf");

  return (
    <CollapsiblePageSection
      title="Ongoing Education & Renewal Requirements"
      description="Annual CEUs, certification renewals, and continuing education by provider type"
      icon={<RefreshCw className="h-5 w-5 text-green-600" />}
      defaultOpen={false}
    >
      <div className="px-4 md:px-8">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="flex flex-wrap h-auto gap-1.5 w-full justify-start mb-4">
            {PROVIDER_QUALIFICATIONS.map((provider) => {
              const IconComponent = provider.icon;
              return (
                <TabsTrigger 
                  key={provider.id} 
                  value={provider.id} 
                  className="text-[9px] sm:text-[10px] md:text-xs px-2 py-1.5 flex items-center gap-1 whitespace-nowrap"
                >
                  <IconComponent className={cn("h-3 w-3 shrink-0", provider.color)} />
                  <span className="truncate max-w-[60px] sm:max-w-none">{provider.type}</span>
                </TabsTrigger>
              );
            })}
          </TabsList>

          {PROVIDER_QUALIFICATIONS.map((provider) => (
            <TabsContent key={provider.id} value={provider.id} className="space-y-4">
              <OngoingEducationContent provider={provider} />
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </CollapsiblePageSection>
  );
}

function OngoingEducationContent({ provider }: { provider: typeof PROVIDER_QUALIFICATIONS[0] }) {
  const IconComponent = provider.icon;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start gap-3">
        <div className={cn("p-3 rounded-lg bg-primary/10")}>
          <IconComponent className={cn("h-6 w-6", provider.color)} />
        </div>
        <div className="flex-1">
          <h3 className="font-semibold text-lg">{provider.name} - Ongoing Requirements</h3>
          <p className="text-sm text-muted-foreground">
            Renewal cycles, annual CEUs, and continuing education for {provider.type} providers
          </p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid sm:grid-cols-3 gap-4">
        <Card className="border-green-200/50 bg-green-50/30 dark:bg-green-950/20">
          <CardContent className="p-4 text-center">
            <GraduationCap className="h-8 w-8 text-green-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-green-700 dark:text-green-400">
              {provider.renewals.annualCEUs}
            </p>
            <p className="text-xs text-muted-foreground">Annual CEU Requirement</p>
          </CardContent>
        </Card>

        <Card className="border-blue-200/50 bg-blue-50/30 dark:bg-blue-950/20">
          <CardContent className="p-4 text-center">
            <Calendar className="h-8 w-8 text-blue-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-blue-700 dark:text-blue-400">
              {provider.renewals.frequency}
            </p>
            <p className="text-xs text-muted-foreground">Renewal Cycle</p>
          </CardContent>
        </Card>

        <Card className="border-purple-200/50 bg-purple-50/30 dark:bg-purple-950/20">
          <CardContent className="p-4 text-center">
            <FileText className="h-8 w-8 text-purple-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-purple-700 dark:text-purple-400">
              {provider.renewals.items.length}
            </p>
            <p className="text-xs text-muted-foreground">Renewal Items</p>
          </CardContent>
        </Card>
      </div>

      {/* Required Renewals */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm flex items-center gap-2">
            <RefreshCw className="h-4 w-4 text-green-600" />
            Required Renewals & Inspections
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {provider.renewals.items.map((item, idx) => (
              <div 
                key={idx} 
                className="flex items-center justify-between p-2 rounded-lg bg-muted/50 hover:bg-muted/70 transition-colors"
              >
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-green-500 shrink-0" />
                  <span className="text-sm">{item}</span>
                </div>
                <Badge variant="outline" className="text-xs">
                  {provider.renewals.frequency}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Required Training Topics Refresh */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm flex items-center gap-2">
            <GraduationCap className="h-4 w-4 text-blue-600" />
            Annual Training Topics
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground mb-3">
            These topics require annual refresher training to maintain compliance:
          </p>
          <div className="grid sm:grid-cols-2 gap-2">
            {provider.training.requiredTopics.map((topic, idx) => (
              <div 
                key={idx} 
                className="flex items-center gap-2 p-2 rounded border bg-card"
              >
                <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                  <span className="text-xs font-medium text-primary">{idx + 1}</span>
                </div>
                <span className="text-sm">{topic}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Compliance Calendar Reminder */}
      <Card className="border-amber-200/50 bg-amber-50/30 dark:bg-amber-950/20">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="flex-1">
              <h4 className="font-medium text-amber-800 dark:text-amber-200">
                Don't Miss Renewal Deadlines
              </h4>
              <p className="text-sm text-amber-700 dark:text-amber-300 mt-1">
                Missing certification renewals can result in sanctions, payment holds, or 
                loss of provider status. Set calendar reminders 90 days before each deadline.
              </p>
              <Button variant="outline" size="sm" className="mt-3">
                <Calendar className="h-4 w-4 mr-2" />
                Set Up Compliance Calendar
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
