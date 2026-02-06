import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";
import { Users, Filter, CheckCircle } from "lucide-react";

export interface SelectedRecipient {
  email: string;
  name: string;
  merge_data: Record<string, string>;
}

interface AudienceSelectorProps {
  onRecipientsChange: (recipients: SelectedRecipient[]) => void;
  selectedCount: number;
}

const PIPELINE_STAGES = ["lead", "proposal", "negotiation", "contracted", "active", "completed"];

export function AudienceSelector({ onRecipientsChange, selectedCount }: AudienceSelectorProps) {
  const [tab, setTab] = useState("crm");
  const [crmStage, setCrmStage] = useState<string>("all");
  const [webinarFilter, setWebinarFilter] = useState<string>("all");
  const [manualList, setManualList] = useState<Set<string>>(new Set());
  const [crmClients, setCrmClients] = useState<{ email: string; name: string; stage: string; company: string }[]>([]);
  const [webinarRegs, setWebinarRegs] = useState<{ email: string; name: string; webinar: string; attended: boolean; watched_replay: boolean }[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    const [clientsRes, webinarRes] = await Promise.all([
      supabase.from("consultant_client_records").select("contact_email, contact_name, pipeline_stage, agency_name"),
      supabase.from("webinar_registrations").select("email, name, webinar_name, attended, watched_replay"),
    ]);

    if (clientsRes.data) {
      setCrmClients(clientsRes.data.filter(c => c.contact_email).map(c => ({
        email: c.contact_email!,
        name: c.contact_name,
        stage: c.pipeline_stage || "lead",
        company: c.agency_name,
      })));
    }

    if (webinarRes.data) {
      setWebinarRegs(webinarRes.data.map(w => ({
        email: w.email,
        name: w.name || "",
        webinar: w.webinar_name,
        attended: w.attended || false,
        watched_replay: w.watched_replay || false,
      })));
    }
    setLoading(false);
  };

  const applyCRMFilter = () => {
    const filtered = crmStage === "all"
      ? crmClients
      : crmClients.filter(c => c.stage === crmStage);

    onRecipientsChange(filtered.map(c => ({
      email: c.email,
      name: c.name,
      merge_data: { name: c.name, company: c.company, stage: c.stage },
    })));
  };

  const applyWebinarFilter = () => {
    let filtered = webinarRegs;
    if (webinarFilter === "attended") filtered = webinarRegs.filter(w => w.attended);
    else if (webinarFilter === "no-show") filtered = webinarRegs.filter(w => !w.attended && !w.watched_replay);
    else if (webinarFilter === "replay") filtered = webinarRegs.filter(w => w.watched_replay);

    // Deduplicate by email
    const seen = new Set<string>();
    const unique = filtered.filter(w => {
      if (seen.has(w.email)) return false;
      seen.add(w.email);
      return true;
    });

    onRecipientsChange(unique.map(w => ({
      email: w.email,
      name: w.name,
      merge_data: { name: w.name, webinar_name: w.webinar },
    })));
  };

  const toggleManual = (email: string, name: string, source: "crm" | "webinar", extra: Record<string, string>) => {
    const newSet = new Set(manualList);
    if (newSet.has(email)) {
      newSet.delete(email);
    } else {
      newSet.add(email);
    }
    setManualList(newSet);

    const allPeople = [...crmClients.map(c => ({ email: c.email, name: c.name, merge_data: { name: c.name, company: c.company } })),
      ...webinarRegs.map(w => ({ email: w.email, name: w.name, merge_data: { name: w.name, webinar_name: w.webinar } }))];

    const seen = new Set<string>();
    const selected = allPeople.filter(p => {
      if (!newSet.has(p.email) || seen.has(p.email)) return false;
      seen.add(p.email);
      return true;
    });

    onRecipientsChange(selected);
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm flex items-center gap-2">
          <Users className="h-4 w-4" />
          Audience — {selectedCount} recipients selected
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs value={tab} onValueChange={setTab}>
          <TabsList className="mb-3">
            <TabsTrigger value="crm">CRM Clients</TabsTrigger>
            <TabsTrigger value="webinar">Webinar Registrants</TabsTrigger>
            <TabsTrigger value="manual">Manual Select</TabsTrigger>
          </TabsList>

          <TabsContent value="crm">
            <div className="flex gap-2 mb-3">
              <Select value={crmStage} onValueChange={setCrmStage}>
                <SelectTrigger className="w-[200px]">
                  <SelectValue placeholder="Filter by stage" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Stages ({crmClients.length})</SelectItem>
                  {PIPELINE_STAGES.map(s => (
                    <SelectItem key={s} value={s}>
                      {s.charAt(0).toUpperCase() + s.slice(1)} ({crmClients.filter(c => c.stage === s).length})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button size="sm" onClick={applyCRMFilter}>
                <Filter className="h-4 w-4 mr-1" /> Apply
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">{crmClients.length} total clients with email addresses</p>
          </TabsContent>

          <TabsContent value="webinar">
            <div className="flex gap-2 mb-3">
              <Select value={webinarFilter} onValueChange={setWebinarFilter}>
                <SelectTrigger className="w-[200px]">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Registrants ({webinarRegs.length})</SelectItem>
                  <SelectItem value="attended">Attended ({webinarRegs.filter(w => w.attended).length})</SelectItem>
                  <SelectItem value="no-show">No-Shows ({webinarRegs.filter(w => !w.attended && !w.watched_replay).length})</SelectItem>
                  <SelectItem value="replay">Watched Replay ({webinarRegs.filter(w => w.watched_replay).length})</SelectItem>
                </SelectContent>
              </Select>
              <Button size="sm" onClick={applyWebinarFilter}>
                <Filter className="h-4 w-4 mr-1" /> Apply
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">{webinarRegs.length} total webinar registrants</p>
          </TabsContent>

          <TabsContent value="manual">
            <ScrollArea className="h-[300px]">
              <div className="space-y-1">
                <p className="text-xs font-semibold text-muted-foreground mb-2">CRM Clients</p>
                {crmClients.map(c => (
                  <label key={`crm-${c.email}`} className="flex items-center gap-2 p-1.5 rounded hover:bg-muted/50 cursor-pointer text-sm">
                    <Checkbox
                      checked={manualList.has(c.email)}
                      onCheckedChange={() => toggleManual(c.email, c.name, "crm", { company: c.company })}
                    />
                    <span>{c.name}</span>
                    <span className="text-muted-foreground text-xs">{c.email}</span>
                    <Badge variant="outline" className="text-[10px] ml-auto">{c.stage}</Badge>
                  </label>
                ))}
                <p className="text-xs font-semibold text-muted-foreground mt-4 mb-2">Webinar Registrants</p>
                {webinarRegs.map((w, i) => (
                  <label key={`web-${w.email}-${i}`} className="flex items-center gap-2 p-1.5 rounded hover:bg-muted/50 cursor-pointer text-sm">
                    <Checkbox
                      checked={manualList.has(w.email)}
                      onCheckedChange={() => toggleManual(w.email, w.name, "webinar", { webinar_name: w.webinar })}
                    />
                    <span>{w.name || w.email}</span>
                    <span className="text-muted-foreground text-xs">{w.email}</span>
                    <div className="ml-auto flex gap-1">
                      {w.attended && <Badge className="text-[10px] bg-green-500/10 text-green-500">Attended</Badge>}
                      {!w.attended && !w.watched_replay && <Badge variant="outline" className="text-[10px] text-orange-500">No-Show</Badge>}
                    </div>
                  </label>
                ))}
              </div>
            </ScrollArea>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
