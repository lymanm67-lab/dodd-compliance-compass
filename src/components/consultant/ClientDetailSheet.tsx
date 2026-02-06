import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ClientActivityTimeline } from "./ClientActivityTimeline";
import { ClientTaskList } from "./ClientTaskList";
import { cn } from "@/lib/utils";
import { PROVIDER_TYPE_CONFIG } from "@/constants/providerTypes";
import type { ConsultantClientRecord } from "@/hooks/useConsultantClients";
import { Clock, ListTodo, Building2 } from "lucide-react";

interface Props {
  client: ConsultantClientRecord | null;
  open: boolean;
  onClose: () => void;
}

export function ClientDetailSheet({ client, open, onClose }: Props) {
  if (!client) return null;

  const config = PROVIDER_TYPE_CONFIG[client.provider_type as keyof typeof PROVIDER_TYPE_CONFIG] || Object.values(PROVIDER_TYPE_CONFIG)[0];

  return (
    <Sheet open={open} onOpenChange={v => { if (!v) onClose(); }}>
      <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
        <SheetHeader className="pb-3">
          <div className="flex items-start gap-3">
            <div className={cn("p-2 rounded-lg", config.bgColor)}>
              <Building2 className={cn("h-5 w-5", config.color)} />
            </div>
            <div>
              <SheetTitle className="text-base">{client.agency_name}</SheetTitle>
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
