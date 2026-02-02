import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar, AlertTriangle, CheckCircle, TrendingUp } from "lucide-react";
import { isSEOReviewDue, daysUntilSEOReview, seoMaintenanceChecklist } from "@/data/seoMaintenanceChecklist";

export function SEOReviewAlert() {
  const isDue = isSEOReviewDue();
  const daysUntil = daysUntilSEOReview();
  const isUpcoming = daysUntil <= 14 && daysUntil > 0;

  if (!isDue && !isUpcoming) {
    return null;
  }

  return (
    <Alert variant={isDue ? "destructive" : "default"} className="mb-4">
      {isDue ? (
        <AlertTriangle className="h-4 w-4" />
      ) : (
        <Calendar className="h-4 w-4" />
      )}
      <AlertTitle className="flex items-center gap-2">
        SEO Review {isDue ? "Overdue" : "Coming Up"}
        <Badge variant={isDue ? "destructive" : "outline"}>
          {isDue ? "Action Required" : `${daysUntil} days`}
        </Badge>
      </AlertTitle>
      <AlertDescription>
        {isDue 
          ? `Quarterly SEO review was due on ${seoMaintenanceChecklist.nextReviewDate}. Update keywords and landing pages to stay competitive.`
          : `Next SEO review scheduled for ${seoMaintenanceChecklist.nextReviewDate}.`
        }
      </AlertDescription>
    </Alert>
  );
}

export function SEOMaintenanceCard() {
  const isDue = isSEOReviewDue();
  const daysUntil = daysUntilSEOReview();
  const { quarterlyTasks, monthlyTasks, targetKeywords, seoLandingPages, competitors } = seoMaintenanceChecklist;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            SEO Maintenance
          </span>
          <Badge variant={isDue ? "destructive" : daysUntil <= 14 ? "outline" : "secondary"}>
            {isDue ? "Review Due" : daysUntil <= 0 ? "Current" : `${daysUntil}d until review`}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-muted-foreground">Last Review</p>
            <p className="font-medium">{seoMaintenanceChecklist.lastReviewDate}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Next Review</p>
            <p className="font-medium">{seoMaintenanceChecklist.nextReviewDate}</p>
          </div>
        </div>

        <div>
          <p className="text-sm font-medium mb-2">Landing Pages ({seoLandingPages.length})</p>
          <div className="flex flex-wrap gap-1">
            {seoLandingPages.map((page) => (
              <Badge key={page.path} variant="secondary" className="text-xs">
                <CheckCircle className="h-3 w-3 mr-1" />
                {page.target}
              </Badge>
            ))}
          </div>
        </div>

        <div>
          <p className="text-sm font-medium mb-2">Competitors Tracked ({competitors.length})</p>
          <div className="flex flex-wrap gap-1">
            {competitors.map((c) => (
              <Badge key={c.name} variant="outline" className="text-xs">
                {c.name}
              </Badge>
            ))}
          </div>
        </div>

        <div>
          <p className="text-sm font-medium mb-2">High Priority Keywords</p>
          <div className="flex flex-wrap gap-1">
            {targetKeywords.highPriority.slice(0, 4).map((kw) => (
              <Badge key={kw} variant="default" className="text-xs">
                {kw}
              </Badge>
            ))}
          </div>
        </div>

        {isDue && (
          <div className="pt-2 border-t">
            <p className="text-sm font-medium mb-2 text-destructive">Quarterly Tasks Due</p>
            <ul className="text-xs text-muted-foreground space-y-1">
              {quarterlyTasks.slice(0, 4).map((task, i) => (
                <li key={i}>• {task}</li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
