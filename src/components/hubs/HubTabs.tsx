import { lazy, Suspense, useEffect, useState, type ComponentType, type LucideIcon } from "react";
import { useSearchParams } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { SEOHead } from "@/components/SEOHead";

export interface HubTabConfig {
  /** URL slug used in `?tab=` */
  value: string;
  /** Display label */
  label: string;
  /** Icon for the tab trigger */
  icon: LucideIcon;
  /** Lazy-loaded page component to render inside the tab */
  loader: () => Promise<{ default: ComponentType<unknown> }>;
}

interface HubTabsProps {
  /** Hub heading */
  title: string;
  /** Sub-heading shown under the title */
  description: string;
  /** Top-level icon */
  icon: LucideIcon;
  /** Accent color class (e.g., "text-violet-400") */
  iconAccent?: string;
  /** Optional small badge next to title */
  badge?: string;
  /** Tabs */
  tabs: HubTabConfig[];
  /** SEO meta */
  seoTitle: string;
  seoDescription: string;
  seoUrl: string;
}

/**
 * Generic tabbed hub used by /learn, /coach, /credentials.
 * Each tab lazy-loads an existing page component so there is no content duplication.
 * Tab state is reflected in the `?tab=` query param for deep linking.
 */
export function HubTabs({
  title,
  description,
  icon: Icon,
  iconAccent = "text-primary",
  badge,
  tabs,
  seoTitle,
  seoDescription,
  seoUrl,
}: HubTabsProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const initial = searchParams.get("tab");
  const defaultTab = tabs.find((t) => t.value === initial)?.value ?? tabs[0]?.value;
  const [active, setActive] = useState<string>(defaultTab);

  useEffect(() => {
    const next = new URLSearchParams(searchParams);
    if (active && active !== tabs[0]?.value) next.set("tab", active);
    else next.delete("tab");
    setSearchParams(next, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);

  // Pre-build lazy components so they're stable across renders
  const lazyMap = useState(
    () => Object.fromEntries(tabs.map((t) => [t.value, lazy(t.loader)])),
  )[0];

  return (
    <div className="min-h-screen bg-background">
      <SEOHead title={seoTitle} description={seoDescription} url={seoUrl} />
      <main className="container mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="mb-6 text-center sm:text-left"
        >
          <div className="flex flex-col sm:flex-row items-center justify-center sm:justify-start gap-3 mb-2">
            <Icon className={`h-8 w-8 ${iconAccent}`} />
            <h1 className="text-2xl sm:text-3xl font-bold">{title}</h1>
            {badge && (
              <Badge variant="default" className="bg-emerald-500">
                {badge}
              </Badge>
            )}
          </div>
          <p className="text-sm sm:text-base text-muted-foreground max-w-2xl">{description}</p>
        </motion.div>

        <Tabs value={active} onValueChange={setActive} className="w-full">
          <div className="overflow-x-auto -mx-4 px-4 mb-6">
            <TabsList
              className="inline-grid w-auto"
              style={{ gridTemplateColumns: `repeat(${tabs.length}, minmax(0, 1fr))` }}
            >
              {tabs.map((t) => {
                const TabIcon = t.icon;
                return (
                  <TabsTrigger key={t.value} value={t.value} className="gap-2 whitespace-nowrap">
                    <TabIcon className="h-4 w-4" />
                    <span>{t.label}</span>
                  </TabsTrigger>
                );
              })}
            </TabsList>
          </div>

          {tabs.map((t) => {
            const LazyComp = lazyMap[t.value];
            return (
              <TabsContent key={t.value} value={t.value} className="mt-0">
                <Suspense
                  fallback={
                    <div className="flex items-center justify-center py-20 text-muted-foreground">
                      <Loader2 className="h-5 w-5 animate-spin mr-2" /> Loading {t.label}…
                    </div>
                  }
                >
                  {active === t.value && <LazyComp />}
                </Suspense>
              </TabsContent>
            );
          })}
        </Tabs>
      </main>
    </div>
  );
}
