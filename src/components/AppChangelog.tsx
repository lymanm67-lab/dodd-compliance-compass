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

import { CHANGELOG } from "@/data/changelog";
import type { ChangelogEntry } from "@/data/changelog";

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
