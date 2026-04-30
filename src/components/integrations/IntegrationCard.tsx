import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";
import type { IntegrationSystem } from "@/data/integrationsCatalog";
import { STATUS_META } from "@/data/integrationsCatalog";

interface IntegrationCardProps {
  system: IntegrationSystem;
}

export function IntegrationCard({ system }: IntegrationCardProps) {
  const status = STATUS_META[system.status];
  const Icon = system.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.4 }}
    >
      <Card className={cn("h-full transition-shadow hover:shadow-md", status.border)}>
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between gap-3">
            <div className={cn("p-2.5 rounded-lg", status.bg)}>
              <Icon className={cn("h-5 w-5", status.text)} />
            </div>
            <Badge
              variant="outline"
              className={cn("text-xs font-medium", status.bg, status.text, status.border)}
            >
              {status.label}
              {system.eta && ` • ${system.eta}`}
            </Badge>
          </div>
          <CardTitle className="text-lg mt-3 flex items-baseline gap-2 flex-wrap">
            <span>{system.name}</span>
            <span className="text-xs font-normal text-muted-foreground">
              {system.fullName}
            </span>
          </CardTitle>
          <p className="text-sm text-muted-foreground">{system.description}</p>
        </CardHeader>
        <CardContent className="space-y-4 pt-0">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2">
              What we export
            </p>
            <ul className="space-y-1.5">
              {system.exports.map((item, i) => (
                <li key={i} className="flex items-start gap-2 text-sm">
                  <CheckCircle2
                    className={cn("h-4 w-4 mt-0.5 shrink-0", status.text)}
                  />
                  <span className="text-foreground/90">{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="pt-3 border-t border-border/50">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-1.5">
              Upload workflow
            </p>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {system.workflow}
            </p>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
