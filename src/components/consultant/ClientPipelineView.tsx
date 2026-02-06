import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { ArrowRight, Building2 } from "lucide-react";
import type { ConsultantClientRecord } from "@/hooks/useConsultantClients";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

const PIPELINE_STAGES = [
  { id: "lead", label: "Lead", color: "bg-slate-500/20 text-slate-400 border-slate-500/30" },
  { id: "proposal", label: "Proposal", color: "bg-blue-500/20 text-blue-400 border-blue-500/30" },
  { id: "negotiation", label: "Negotiation", color: "bg-purple-500/20 text-purple-400 border-purple-500/30" },
  { id: "contracted", label: "Contracted", color: "bg-amber-500/20 text-amber-400 border-amber-500/30" },
  { id: "active", label: "Active", color: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30" },
  { id: "completed", label: "Completed", color: "bg-cyan-500/20 text-cyan-400 border-cyan-500/30" },
];

interface Props {
  clients: ConsultantClientRecord[];
  onSelectClient: (client: ConsultantClientRecord) => void;
}

export function ClientPipelineView({ clients, onSelectClient }: Props) {
  const queryClient = useQueryClient();

  const grouped = useMemo(() => {
    const map: Record<string, ConsultantClientRecord[]> = {};
    PIPELINE_STAGES.forEach(s => { map[s.id] = []; });
    clients.forEach(c => {
      const stage = (c as any).pipeline_stage || "lead";
      if (map[stage]) map[stage].push(c);
      else map["lead"].push(c);
    });
    return map;
  }, [clients]);

  const moveToNextStage = async (client: ConsultantClientRecord, e: React.MouseEvent) => {
    e.stopPropagation();
    const currentStage = (client as any).pipeline_stage || "lead";
    const currentIdx = PIPELINE_STAGES.findIndex(s => s.id === currentStage);
    if (currentIdx >= PIPELINE_STAGES.length - 1) return;
    const nextStage = PIPELINE_STAGES[currentIdx + 1].id;
    const { error } = await supabase
      .from("consultant_client_records")
      .update({ pipeline_stage: nextStage } as any)
      .eq("id", client.id);
    if (error) {
      toast.error("Failed to move client");
    } else {
      queryClient.invalidateQueries({ queryKey: ["consultant-clients"] });
      toast.success(`Moved to ${PIPELINE_STAGES[currentIdx + 1].label}`);
    }
  };

  return (
    <div className="overflow-x-auto -mx-2 px-2 pb-2">
    <div className="grid grid-cols-3 sm:grid-cols-3 md:grid-cols-6 gap-2 min-w-[600px] sm:min-w-0">
      {PIPELINE_STAGES.map(stage => (
        <Card key={stage.id} className="border-border/50">
          <CardHeader className="py-2 px-3">
            <CardTitle className="text-xs flex items-center justify-between">
              <Badge variant="outline" className={cn("text-[10px]", stage.color)}>
                {stage.label}
              </Badge>
              <span className="text-muted-foreground font-normal">{grouped[stage.id].length}</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="px-2 pb-2">
            <ScrollArea className="max-h-[300px]">
              <div className="space-y-1.5">
                {grouped[stage.id].map(client => (
                  <div
                    key={client.id}
                    onClick={() => onSelectClient(client)}
                    className="p-2 rounded-md border border-border/50 hover:border-primary/30 bg-muted/30 hover:bg-muted/60 cursor-pointer transition-all group text-xs"
                  >
                    <div className="flex items-start justify-between gap-1">
                      <div className="min-w-0 flex-1">
                        <p className="font-medium truncate">{client.agency_name}</p>
                        <p className="text-muted-foreground truncate">{client.contact_name}</p>
                      </div>
                      {stage.id !== "completed" && (
                        <button
                          onClick={(e) => moveToNextStage(client, e)}
                          className="p-0.5 rounded hover:bg-primary/20 opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
                          title="Move to next stage"
                        >
                          <ArrowRight className="h-3 w-3 text-primary" />
                        </button>
                      )}
                    </div>
                    {client.revenue > 0 && (
                      <p className="text-emerald-500 mt-1">${Number(client.revenue).toLocaleString()}/mo</p>
                    )}
                  </div>
                ))}
                {grouped[stage.id].length === 0 && (
                  <div className="py-4 text-center">
                    <Building2 className="h-4 w-4 mx-auto text-muted-foreground/40 mb-1" />
                    <p className="text-[10px] text-muted-foreground/50">No clients</p>
                  </div>
                )}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      ))}
    </div>
    </div>
  );
}
