import { useState } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ClientActivityTimeline } from "./ClientActivityTimeline";
import { ClientTaskList } from "./ClientTaskList";
import { cn } from "@/lib/utils";
import { PROVIDER_TYPE_CONFIG } from "@/constants/providerTypes";
import type { ConsultantClientRecord } from "@/hooks/useConsultantClients";
import { Clock, ListTodo, Building2, Pencil, Check, X } from "lucide-react";

interface Props {
  client: ConsultantClientRecord | null;
  open: boolean;
  onClose: () => void;
  onUpdate?: (id: string, updates: { agency_name?: string }) => void;
}

export function ClientDetailSheet({ client, open, onClose, onUpdate }: Props) {
  const [editingAgency, setEditingAgency] = useState(false);
  const [agencyDraft, setAgencyDraft] = useState("");

  if (!client) return null;

  const config = PROVIDER_TYPE_CONFIG[client.provider_type as keyof typeof PROVIDER_TYPE_CONFIG] || Object.values(PROVIDER_TYPE_CONFIG)[0];

  const startEditing = () => {
    setAgencyDraft(client.agency_name);
    setEditingAgency(true);
  };

  const saveAgency = () => {
    const trimmed = agencyDraft.trim();
    if (trimmed && trimmed !== client.agency_name && onUpdate) {
      onUpdate(client.id, { agency_name: trimmed });
    }
    setEditingAgency(false);
  };

  return (
    <Sheet open={open} onOpenChange={v => { if (!v) { setEditingAgency(false); onClose(); } }}>
      <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
        <SheetHeader className="pb-3">
          <div className="flex items-start gap-3">
            <div className={cn("p-2 rounded-lg", config.bgColor)}>
              <Building2 className={cn("h-5 w-5", config.color)} />
            </div>
            <div className="min-w-0 flex-1">
              {editingAgency ? (
                <div className="flex items-center gap-1.5">
                  <Input
                    value={agencyDraft}
                    onChange={e => setAgencyDraft(e.target.value)}
                    className="h-7 text-sm font-semibold"
                    autoFocus
                    onKeyDown={e => {
                      if (e.key === "Enter") saveAgency();
                      if (e.key === "Escape") setEditingAgency(false);
                    }}
                  />
                  <Button size="icon" variant="ghost" className="h-6 w-6" onClick={saveAgency}>
                    <Check className="h-3.5 w-3.5 text-emerald-500" />
                  </Button>
                  <Button size="icon" variant="ghost" className="h-6 w-6" onClick={() => setEditingAgency(false)}>
                    <X className="h-3.5 w-3.5 text-muted-foreground" />
                  </Button>
                </div>
              ) : (
                <div className="flex items-center gap-1.5 group">
                  <SheetTitle className="text-base">{client.agency_name}</SheetTitle>
                  {onUpdate && (
                    <button
                      onClick={startEditing}
                      className="opacity-0 group-hover:opacity-100 transition-opacity p-0.5 hover:bg-muted rounded"
                    >
                      <Pencil className="h-3 w-3 text-muted-foreground" />
                    </button>
                  )}
                </div>
              )}
              <p className="text-xs text-muted-foreground">{client.contact_name}</p>
              <div className="flex gap-1.5 mt-1">
                <Badge variant="outline" className={cn("text-[10px]", config.color, config.borderColor)}>
                  {config.shortLabel}
                </Badge>
                <Badge variant="outline" className="text-[10px]">
                  {(client as any).pipeline_stage || "lead"}
                </Badge>
              </div>
            </div>
          </div>
        </SheetHeader>

        <div className="grid grid-cols-3 gap-2 mb-4">
          <div className="text-center p-2 rounded-md bg-muted/50">
            <p className="text-lg font-bold text-emerald-500">${Number(client.revenue).toLocaleString()}</p>
            <p className="text-[10px] text-muted-foreground">Monthly</p>
          </div>
          <div className="text-center p-2 rounded-md bg-muted/50">
            <p className={cn("text-lg font-bold",
              client.compliance_score >= 90 ? "text-emerald-500" :
              client.compliance_score >= 75 ? "text-amber-500" : "text-red-500"
            )}>
              {client.compliance_score}%
            </p>
            <p className="text-[10px] text-muted-foreground">Compliance</p>
          </div>
          <div className="text-center p-2 rounded-md bg-muted/50">
            <p className={cn("text-lg font-bold", client.open_issues > 0 ? "text-red-500" : "text-emerald-500")}>
              {client.open_issues}
            </p>
            <p className="text-[10px] text-muted-foreground">Open Issues</p>
          </div>
        </div>

        <Tabs defaultValue="activities" className="space-y-3">
          <TabsList className="grid grid-cols-2 w-full">
            <TabsTrigger value="activities" className="gap-1 text-xs">
              <Clock className="h-3 w-3" />
              Activities
            </TabsTrigger>
            <TabsTrigger value="tasks" className="gap-1 text-xs">
              <ListTodo className="h-3 w-3" />
              Tasks
            </TabsTrigger>
          </TabsList>
          <TabsContent value="activities">
            <ClientActivityTimeline clientId={client.id} clientName={client.agency_name} />
          </TabsContent>
          <TabsContent value="tasks">
            <ClientTaskList clientId={client.id} clientName={client.agency_name} />
          </TabsContent>
        </Tabs>
      </SheetContent>
    </Sheet>
  );
}
