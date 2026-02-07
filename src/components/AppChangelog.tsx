import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  Bug, 
  Sparkles, 
  Shield, 
  Zap, 
  Wrench,
  CheckCircle2,
  Calendar
} from "lucide-react";

interface ChangelogEntry {
  version: string;
  date: string;
  time: string; // EST time
  changes: {
    type: "feature" | "fix" | "security" | "performance" | "improvement";
    description: string;
  }[];
}

const CHANGELOG: ChangelogEntry[] = [
  {
    version: "1.5.6",
    date: "2026-02-07",
    time: "1:45 PM",
    changes: [
      { type: "feature", description: "Added explanatory tooltips for jargon in Feature Comparison tables" },
      { type: "improvement", description: "Applied AIDA framework and standardized spacing across SEO pages" },
    ]
  },
  {
    version: "1.5.5",
    date: "2026-02-05",
    time: "1:05 PM",
    changes: [
      { type: "feature", description: "Added Demo Mode activation tips across key pages" },
      { type: "improvement", description: "Improved Strategic Roadmap cards with responsive layout" },
      { type: "fix", description: "Fixed text overflow on Strategic Roadmap milestone cards" },
    ]
  },
  {
    version: "1.5.4",
    date: "2026-02-04",
    time: "11:30 PM",
    changes: [
      { type: "feature", description: "Added Payroll Integrations and County Board Partnership Portal" },
      { type: "improvement", description: "Updated roadmap progress for Native Mobile, Payroll, County Board" },
    ]
  },
  {
    version: "1.5.3",
    date: "2026-02-04",
    time: "9:30 PM",
    changes: [
      { type: "feature", description: "Full ODH/ODJFS/ODM integration with database tables and tracking" },
      { type: "feature", description: "Added Ohio Compliance Guide with scenarios and workflow checklists" },
    ]
  },
  {
    version: "1.5.0",
    date: "2026-02-02",
    time: "12:30 PM",
    changes: [
      { type: "feature", description: "Added AI Denial Coach widget with pattern analysis" },
      { type: "feature", description: "Added Ohio DD Service Code Reference with searchable quick-lookup" },
    ]
  },
  {
    version: "1.4.6",
    date: "2026-01-31",
    time: "4:45 PM",
    changes: [
      { type: "feature", description: "Points and achievement badges now sync to database" },
      { type: "improvement", description: "All gamification data persists across devices and logins" },
    ]
  },
  {
    version: "1.4.5",
    date: "2026-01-31",
    time: "4:30 PM",
    changes: [
      { type: "feature", description: "Progress & Rewards now sync to database for logged-in users" },
      { type: "improvement", description: "Checklist and streak data persist across devices and logins" },
    ]
  },
  {
    version: "1.4.4",
    date: "2026-01-31",
    time: "4:15 PM",
    changes: [
      { type: "fix", description: "Fixed checklist items and daily streaks not auto-saving" },
      { type: "improvement", description: "Streaks now update immediately when completing checklist items" },
    ]
  },
  {
    version: "1.4.3",
    date: "2026-01-31",
    time: "3:45 PM",
    changes: [
      { type: "fix", description: "Fixed Progress & Rewards points not persisting after cache clear" },
      { type: "improvement", description: "Added lifecycle progress data to cache whitelist" },
    ]
  },
  {
    version: "1.4.2",
    date: "2026-01-31",
    time: "3:25 PM",
    changes: [
      { type: "improvement", description: "Removed voice input from FocusOS Assistant for streamlined text-only interaction" },
      { type: "improvement", description: "AI assistant responses now display with proper paragraph spacing" },
      { type: "fix", description: "Fixed floating FocusOS button overlapping with Compliance Assistant panel" },
      { type: "improvement", description: "Moved read aloud icon to start of AI responses for easier access" },
    ]
  },
  {
    version: "1.3.2",
    date: "2026-01-30",
    time: "7:25 AM",
    changes: [
      { type: "fix", description: "Fixed live preview showing stale pages after login (PWA cache bust)" },
    ]
  },
  {
    version: "1.3.1",
    date: "2026-01-30",
    time: "7:10 AM",
    changes: [
      { type: "feature", description: "90-Day Game Plan progress now syncs to your account" },
      { type: "fix", description: "Fixed cache clearing to preserve game plan progress" },
      { type: "improvement", description: "Added timestamps to changelog for cache troubleshooting" },
    ]
  },
  {
    version: "1.3.0",
    date: "2026-01-30",
    time: "12:00 AM",
    changes: [
      { type: "feature", description: "Added Notifications page to Help section" },
      { type: "feature", description: "Added Changelog page to Help sidebar menu" },
      { type: "improvement", description: "Streamlined sidebar by removing redundant Home link" },
      { type: "improvement", description: "Dashboard is now the primary entry point for authenticated users" },
    ]
  },
  {
    version: "1.2.0",
    time: "10:00 AM",
    date: "2026-01-24",
    changes: [
      { type: "fix", description: "Fixed print button in Compliance Snapshot Results" },
      { type: "feature", description: "Added text-to-speech instructions for snapshot assessment" },
      { type: "feature", description: "Added update prompt when new version is available" },
      { type: "feature", description: "Added admin cache management toggle" },
      { type: "feature", description: "Added app version display in footer" },
      { type: "feature", description: "Added changelog/fixes log for transparency" },
      { type: "improvement", description: "Improved PWA caching for faster updates" },
    ]
  },
  {
    version: "1.1.0",
    time: "2:00 PM",
    date: "2026-01-23",
    changes: [
      { type: "fix", description: "Fixed deep navy theme across all pages" },
      { type: "fix", description: "Resolved light blue color inconsistencies in AuthPage" },
      { type: "improvement", description: "Updated PWA theme colors to match dark navy" },
      { type: "performance", description: "Added skipWaiting for immediate service worker updates" },
    ]
  },
  {
    version: "1.0.0",
    time: "9:00 AM",
    date: "2026-01-20",
    changes: [
      { type: "feature", description: "Initial release of FocusOS" },
      { type: "feature", description: "SCALE Effect Compliance Snapshot assessment" },
      { type: "feature", description: "Staff certification tracking" },
      { type: "feature", description: "Site preparation checklists" },
      { type: "feature", description: "Billing services integration" },
      { type: "security", description: "Implemented Row Level Security for all data" },
    ]
  }
];

const typeConfig = {
  feature: {
    icon: Sparkles,
    label: "New Feature",
    color: "bg-[hsl(var(--traffic-green))]/20 text-[hsl(var(--traffic-green))] border-[hsl(var(--traffic-green))]/30"
  },
  fix: {
    icon: Bug,
    label: "Bug Fix",
    color: "bg-primary/20 text-primary border-primary/30"
  },
  security: {
    icon: Shield,
    label: "Security",
    color: "bg-[hsl(var(--traffic-red))]/20 text-[hsl(var(--traffic-red))] border-[hsl(var(--traffic-red))]/30"
  },
  performance: {
    icon: Zap,
    label: "Performance",
    color: "bg-[hsl(var(--traffic-yellow))]/20 text-[hsl(var(--traffic-yellow))] border-[hsl(var(--traffic-yellow))]/30"
  },
  improvement: {
    icon: Wrench,
    label: "Improvement",
    color: "bg-accent/20 text-accent border-accent/30"
  }
};

interface AppChangelogProps {
  maxHeight?: string;
  showTitle?: boolean;
}

export function AppChangelog({ maxHeight = "400px", showTitle = true }: AppChangelogProps) {
  return (
    <Card>
      {showTitle && (
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-primary" />
            App Updates & Fixes
          </CardTitle>
          <CardDescription>
            Recent changes, bug fixes, and new features
          </CardDescription>
        </CardHeader>
      )}
      <CardContent className={showTitle ? "" : "pt-6"}>
        <ScrollArea style={{ maxHeight }} className="pr-4">
          <div className="space-y-6">
            {CHANGELOG.map((entry) => (
              <div key={entry.version} className="space-y-3">
                <div className="flex items-center gap-3">
                  <Badge variant="default" className="bg-primary">
                    v{entry.version}
                  </Badge>
                  <span className="text-sm text-muted-foreground flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    {entry.date} at {entry.time} EST
                  </span>
                </div>
                
                <ul className="space-y-2 pl-2">
                  {entry.changes.map((change, idx) => {
                    const config = typeConfig[change.type];
                    const Icon = config.icon;
                    
                    return (
                      <li key={idx} className="flex items-start gap-2 text-sm">
                        <Badge 
                          variant="outline" 
                          className={`text-xs px-1.5 py-0 h-5 ${config.color}`}
                        >
                          <Icon className="h-3 w-3 mr-1" />
                          {config.label}
                        </Badge>
                        <span className="text-muted-foreground">{change.description}</span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
