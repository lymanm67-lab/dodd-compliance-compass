import { APP_VERSION, BUILD_DATE } from "@/components/AppVersion";
import { AdminCacheToggle } from "@/components/AdminCacheToggle";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  Bug, 
  Sparkles, 
  Shield, 
  Zap, 
  Wrench,
  Rocket,
  Calendar,
  Clock,
  Settings,
  Monitor,
  Smartphone,
  Wifi,
} from "lucide-react";
import { PageSEOConfig } from "@/components/seo/PageSEO";

import { CHANGELOG } from "@/data/changelog";
import type { ChangelogEntry } from "@/data/changelog";

const typeConfig = {
  feature: {
    icon: Sparkles,
    label: "Feature",
    gradient: "from-emerald-500 to-teal-500",
    bg: "bg-emerald-500/10",
    text: "text-emerald-400",
    border: "border-emerald-500/30"
  },
  fix: {
    icon: Bug,
    label: "Fix",
    gradient: "from-blue-500 to-indigo-500",
    bg: "bg-blue-500/10",
    text: "text-blue-400",
    border: "border-blue-500/30"
  },
  security: {
    icon: Shield,
    label: "Security",
    gradient: "from-red-500 to-rose-500",
    bg: "bg-red-500/10",
    text: "text-red-400",
    border: "border-red-500/30"
  },
  performance: {
    icon: Zap,
    label: "Performance",
    gradient: "from-amber-500 to-orange-500",
    bg: "bg-amber-500/10",
    text: "text-amber-400",
    border: "border-amber-500/30"
  },
  improvement: {
    icon: Wrench,
    label: "Improvement",
    gradient: "from-purple-500 to-violet-500",
    bg: "bg-purple-500/10",
    text: "text-purple-400",
    border: "border-purple-500/30"
  }
};

export default function ChangelogPage() {
  const isInstalled = typeof window !== 'undefined' && window.matchMedia('(display-mode: standalone)').matches;
  const hasServiceWorker = typeof navigator !== 'undefined' && 'serviceWorker' in navigator;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <PageSEOConfig page="snapshot" />
      
      <main className="flex-grow py-8 px-4">
        <div className="container mx-auto max-w-3xl">
          {/* Hero Header */}
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary/20 via-accent/10 to-background border border-primary/20 p-8 mb-8">
            <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-bl from-primary/10 to-transparent rounded-full blur-3xl" />
            <div className="relative z-10">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg shadow-primary/25">
                  <Rocket className="h-7 w-7 text-primary-foreground" />
                </div>
                <div>
                  <h1 className="text-xl sm:text-2xl md:text-3xl font-display font-bold text-foreground">
                    What's New
                  </h1>
                  <p className="text-xs sm:text-sm text-muted-foreground">
                    Updates, fixes & improvements
                  </p>
                </div>
              </div>
              
              <div className="flex flex-wrap items-center gap-4 mt-6">
                <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-primary/20 border border-primary/30">
                  <span className="text-sm text-muted-foreground">Current:</span>
                  <Badge className="bg-primary text-primary-foreground font-mono">
                    v{APP_VERSION}
                  </Badge>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Calendar className="h-4 w-4" />
                  <span>Last updated {BUILD_DATE}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Timeline */}
          <div className="mb-8">
            <ScrollArea className="h-[500px] pr-4">
              <div className="relative">
                {/* Timeline line */}
                <div className="absolute left-[19px] top-0 bottom-0 w-px bg-gradient-to-b from-primary via-accent/50 to-muted" />
                
                <div className="space-y-6">
                  {CHANGELOG.map((entry, entryIndex) => (
                    <div key={entry.version} className="relative pl-12">
                      {/* Timeline dot */}
                      <div className={`absolute left-0 top-1 w-10 h-10 rounded-full flex items-center justify-center border-2 ${
                        entryIndex === 0 
                          ? "bg-primary border-primary shadow-lg shadow-primary/30" 
                          : "bg-card border-muted-foreground/30"
                      }`}>
                        <span className={`text-xs font-bold ${entryIndex === 0 ? "text-primary-foreground" : "text-muted-foreground"}`}>
                          {entry.version.split('.')[0]}.{entry.version.split('.')[1]}
                        </span>
                      </div>
                      
                      <Card className={`overflow-hidden ${entryIndex === 0 ? "border-primary/30 shadow-lg shadow-primary/5" : ""}`}>
                        <CardContent className="p-0">
                          {/* Version header */}
                          <div className={`px-4 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-2 border-b ${
                            entryIndex === 0 ? "bg-primary/5 border-primary/20" : "bg-muted/30 border-border"
                          }`}>
                            <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                              <Badge 
                                variant={entryIndex === 0 ? "default" : "secondary"}
                                className={`${entryIndex === 0 ? "bg-primary" : ""} flex-shrink-0`}
                              >
                                v{entry.version}
                              </Badge>
                              {entryIndex === 0 && (
                                <Badge variant="outline" className="border-emerald-500/50 text-emerald-400 text-xs flex-shrink-0">
                                  Latest
                                </Badge>
                              )}
                            </div>
                            <div className="flex items-center gap-1.5 text-[10px] sm:text-xs text-muted-foreground flex-shrink-0">
                              <Clock className="h-3 w-3" />
                              <span>{entry.date} · {entry.time} EST</span>
                            </div>
                          </div>
                          
                          {/* Changes list */}
                          <div className="p-5 space-y-3">
                            {entry.changes.map((change, idx) => {
                              const config = typeConfig[change.type];
                              const Icon = config.icon;
                              
                              return (
                                <div key={idx} className="flex items-start gap-3">
                                  <div className={`flex-shrink-0 w-7 h-7 rounded-lg ${config.bg} flex items-center justify-center`}>
                                    <Icon className={`h-3.5 w-3.5 ${config.text}`} />
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 mb-0.5">
                                      <span className={`text-xs font-medium ${config.text}`}>
                                        {config.label}
                                      </span>
                                    </div>
                                    <p className="text-sm text-foreground/80">
                                      {change.description}
                                    </p>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  ))}
                </div>
              </div>
            </ScrollArea>
          </div>

          {/* System Info + Settings Grid */}
          <div className="grid md:grid-cols-2 gap-4">
            {/* System Info */}
            <Card className="overflow-hidden">
              <div className="px-5 py-3 border-b bg-muted/30">
                <h2 className="font-semibold text-foreground flex items-center gap-2">
                  <Monitor className="h-4 w-4 text-primary" />
                  System Info
                </h2>
              </div>
              <CardContent className="p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Rocket className="h-4 w-4" />
                    Version
                  </div>
                  <Badge variant="outline" className="font-mono">v{APP_VERSION}</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Smartphone className="h-4 w-4" />
                    Platform
                  </div>
                  <Badge variant={isInstalled ? "default" : "secondary"} className={isInstalled ? "bg-emerald-500" : ""}>
                    {isInstalled ? 'Installed App' : 'Web Browser'}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Wifi className="h-4 w-4" />
                    Service Worker
                  </div>
                  <Badge variant={hasServiceWorker ? "default" : "secondary"} className={hasServiceWorker ? "bg-emerald-500" : ""}>
                    {hasServiceWorker ? 'Active' : 'N/A'}
                  </Badge>
                </div>
              </CardContent>
            </Card>

            {/* App Settings */}
            <Card className="overflow-hidden">
              <div className="px-5 py-3 border-b bg-muted/30">
                <h2 className="font-semibold text-foreground flex items-center gap-2">
                  <Settings className="h-4 w-4 text-primary" />
                  App Settings
                </h2>
              </div>
              <CardContent className="p-5">
                <AdminCacheToggle />
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
