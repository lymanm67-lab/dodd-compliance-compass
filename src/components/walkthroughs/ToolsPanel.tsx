import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Wrench, ExternalLink } from "lucide-react";
import type { ToolLink } from "@/data/roleWalkthroughs";

export function ToolsPanel({ tools, accent }: { tools: ToolLink[]; accent: string }) {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 mb-2">
        <Wrench className={`h-5 w-5 ${accent}`} />
        <h3 className="text-lg font-semibold">Tools you'll use day-to-day</h3>
      </div>
      <div className="grid sm:grid-cols-2 gap-3">
        {tools.map((t, i) => (
          <motion.div
            key={t.name}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.04 }}
          >
            <Card className="h-full">
              <CardContent className="p-4 flex flex-col h-full">
                <h4 className="font-semibold mb-1">{t.name}</h4>
                <p className="text-sm text-muted-foreground flex-1 mb-3">{t.why}</p>
                <a
                  href={`${t.route}${t.route.includes("?") ? "&" : "?"}preview=1`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button variant="outline" size="sm" className="w-full">
                    Open <ExternalLink className="h-3 w-3 ml-2" />
                  </Button>
                </a>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
