import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Database, Sparkles, Trash2, RefreshCw } from "lucide-react";
import { useDemoSeed } from "@/hooks/useDemoSeed";
import type { RoleWalkthrough } from "@/data/roleWalkthroughs";

export function DemoModePanel({ walkthrough }: { walkthrough: RoleWalkthrough }) {
  const { records, loading, seeding, seed, reset, refresh } = useDemoSeed(walkthrough);
  const accent = walkthrough.accent;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <Database className={`h-5 w-5 ${accent}`} />
          <h3 className="text-lg font-semibold">Demo Mode</h3>
        </div>
        <Badge variant="outline" className="text-xs">
          Sandboxed · won't touch live data
        </Badge>
      </div>

      <Card>
        <CardContent className="p-5">
          <p className="text-sm text-muted-foreground mb-4">
            Populate your sandbox with realistic mock records so the practice tasks feel like the real job.
            Reset anytime — these records live in a separate Demo space.
          </p>
          <div className="flex flex-wrap gap-2 mb-4">
            <Button onClick={seed} disabled={seeding} size="sm">
              <Sparkles className="h-4 w-4 mr-2" />
              {records.length > 0 ? "Add more demo records" : "Populate demo data"}
            </Button>
            {records.length > 0 && (
              <>
                <Button onClick={reset} disabled={seeding} variant="outline" size="sm">
                  <Trash2 className="h-4 w-4 mr-2" /> Reset
                </Button>
                <Button onClick={refresh} disabled={loading} variant="ghost" size="sm">
                  <RefreshCw className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`} /> Refresh
                </Button>
              </>
            )}
          </div>

          {loading ? (
            <p className="text-xs text-muted-foreground">Loading demo records…</p>
          ) : records.length === 0 ? (
            <p className="text-xs text-muted-foreground italic">No demo records yet. Click above to seed your sandbox.</p>
          ) : (
            <div className="space-y-2 max-h-80 overflow-y-auto">
              {records.map((r, i) => (
                <motion.div
                  key={r.id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.03 }}
                  className="text-xs bg-muted/40 rounded-md p-3 font-mono"
                >
                  <div className="flex items-center justify-between mb-1">
                    <Badge variant="secondary" className="text-[10px]">{r.record_type}</Badge>
                    <span className="text-muted-foreground text-[10px]">
                      {new Date(r.created_at).toLocaleTimeString()}
                    </span>
                  </div>
                  <pre className="whitespace-pre-wrap break-words text-[11px]">
                    {JSON.stringify(r.payload, null, 2)}
                  </pre>
                </motion.div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
