import { useState } from "react";
import { Button } from "@/components/ui/button";
import { IntegrationCard } from "./IntegrationCard";
import { INTEGRATION_SYSTEMS, type IntegrationStatus } from "@/data/integrationsCatalog";
import { cn } from "@/lib/utils";

const FILTERS: { value: IntegrationStatus | "all"; label: string }[] = [
  { value: "all", label: "All Systems" },
  { value: "ready", label: "Export Ready" },
  { value: "manual", label: "Manual Pre-fill" },
  { value: "roadmap", label: "Roadmap" },
];

export function IntegrationsGrid() {
  const [filter, setFilter] = useState<IntegrationStatus | "all">("all");

  const filtered =
    filter === "all"
      ? INTEGRATION_SYSTEMS
      : INTEGRATION_SYSTEMS.filter((s) => s.status === filter);

  return (
    <section className="py-12 md:py-16">
      <div className="container px-4">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-wrap gap-2 mb-8 justify-center">
            {FILTERS.map((f) => (
              <Button
                key={f.value}
                variant={filter === f.value ? "default" : "outline"}
                size="sm"
                onClick={() => setFilter(f.value)}
                className={cn("text-sm", filter === f.value && "shadow-sm")}
              >
                {f.label}
                <span className="ml-2 text-xs opacity-70">
                  {f.value === "all"
                    ? INTEGRATION_SYSTEMS.length
                    : INTEGRATION_SYSTEMS.filter((s) => s.status === f.value).length}
                </span>
              </Button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((system) => (
              <IntegrationCard key={system.id} system={system} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
