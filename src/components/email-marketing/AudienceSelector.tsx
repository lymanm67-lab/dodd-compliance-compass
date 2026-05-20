import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Users, Filter, CheckCircle, Mail, Database, UserPlus, X, Plus } from "lucide-react";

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
  const [tab, setTab] = useState("email-list");
  const [crmStage, setCrmStage] = useState<string>("all");
  const [webinarFilter, setWebinarFilter] = useState<string>("all");
  const [manualList, setManualList] = useState<Set<string>>(new Set());
  const [crmClients, setCrmClients] = useState<{ email: string; name: string; stage: string; company: string }[]>([]);
  const [webinarRegs, setWebinarRegs] = useState<{ email: string; name: string; webinar: string; attended: boolean; watched_replay: boolean }[]>([]);
  const [emailContacts, setEmailContacts] = useState<{ email: string; first_name: string | null; last_name: string | null; company: string | null; source: string | null; tags: string[] | null }[]>([]);
  const [excludeWebinarRegs, setExcludeWebinarRegs] = useState(true);
  const [excludeAttended, setExcludeAttended] = useState(true);
  const [emailListFilter, setEmailListFilter] = useState<string>("all");
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [manualContacts, setManualContacts] = useState<SelectedRecipient[]>([]);
  const [manualEmail, setManualEmail] = useState("");
  const [manualName, setManualName] = useState("");
  const [manualCompany, setManualCompany] = useState("");

  const addManualContact = async () => {
    const email = manualEmail.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      toast.error("Enter a valid email address");
      return;
    }
    if (manualContacts.some(c => c.email.toLowerCase() === email)) {
      toast.error("Already added");
      return;
    }
    const name = manualName.trim() || email;
    const company = manualCompany.trim();
    const next = [...manualContacts, {
      email,
      name,
      merge_data: { name, company },
    }];
    setManualContacts(next);
    onRecipientsChange(next);
    setManualEmail("");
    setManualName("");
    setManualCompany("");

    // Persist to contact list (upsert by user_id+email)
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const [first_name, ...rest] = manualName.trim().split(/\s+/);
        const last_name = rest.join(" ") || null;
        const { error } = await supabase.from("email_contacts").upsert({
          user_id: user.id,
          email,
          first_name: first_name || null,
          last_name,
          company: company || null,
          source: "manual",
          subscribed: true,
        }, { onConflict: "user_id,email" });
        if (error) {
          console.warn("Save to contact list failed:", error);
          toast.success(`Added ${email} (not saved to list: ${error.message})`);
        } else {
          toast.success(`Added ${email} and saved to contact list`);
          // Refresh local email contacts cache
          loadData();
        }
      } else {
        toast.success(`Added ${email}`);
      }
    } catch (e: any) {
      toast.success(`Added ${email}`);
    }
  };


  const removeManualContact = (email: string) => {
    const next = manualContacts.filter(c => c.email !== email);
    setManualContacts(next);
    onRecipientsChange(next);
  };

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);

    // Paginate email_contacts to bypass Supabase's 1000-row default limit
    const fetchAllContacts = async () => {
      const pageSize = 1000;
      let from = 0;
      const all: any[] = [];
      // Hard cap of 50k to avoid runaway loops
      while (from < 50000) {
        const { data, error } = await supabase
          .from("email_contacts")
          .select("email, first_name, last_name, company, source, tags, subscribed")
          .eq("subscribed", true)
          .order("created_at", { ascending: false })
          .range(from, from + pageSize - 1);
        if (error || !data || data.length === 0) break;
        all.push(...data);
        if (data.length < pageSize) break;
        from += pageSize;
      }
      return all;
    };

    const [clientsRes, webinarRes, contactsData] = await Promise.all([
      supabase.from("consultant_client_records").select("contact_email, contact_name, pipeline_stage, agency_name"),
      supabase.from("webinar_registrations").select("email, name, webinar_name, attended, watched_replay"),
      fetchAllContacts(),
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

    if (contactsData) {
      setEmailContacts(contactsData.map((c: any) => ({

        email: c.email,
        first_name: c.first_name,
        last_name: c.last_name,
        company: c.company,
        source: c.source,
        tags: c.tags,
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

  const applyEmailListFilter = () => {
    // Build exclusion set from webinar registrations
    const webinarEmails = new Set(webinarRegs.map(w => w.email.toLowerCase()));
    const attendedEmails = new Set(webinarRegs.filter(w => w.attended).map(w => w.email.toLowerCase()));

    let filtered = emailContacts;

    // Filter by source
    if (emailListFilter !== "all") {
      filtered = filtered.filter(c => c.source === emailListFilter);
    }

    // Exclude webinar registrants if toggled
    if (excludeWebinarRegs) {
      filtered = filtered.filter(c => !webinarEmails.has(c.email.toLowerCase()));
    }

    // Exclude attended if toggled
    if (excludeAttended) {
      filtered = filtered.filter(c => !attendedEmails.has(c.email.toLowerCase()));
    }

    // Deduplicate by email
    const seen = new Set<string>();
    const unique = filtered.filter(c => {
      const lower = c.email.toLowerCase();
      if (seen.has(lower)) return false;
      seen.add(lower);
      return true;
    });

    onRecipientsChange(unique.map(c => {
      const name = [c.first_name, c.last_name].filter(Boolean).join(" ");
      return {
        email: c.email,
        name: name || c.email,
        merge_data: {
          name: name || "",
          first_name: c.first_name || "",
          last_name: c.last_name || "",
          company: c.company || "",
        },
      };
    }));
  };

  const toggleManual = (email: string) => {
    const newSet = new Set(manualList);
    if (newSet.has(email)) {
      newSet.delete(email);
    } else {
      newSet.add(email);
    }
    setManualList(newSet);

    const allPeople = [
      ...crmClients.map(c => ({ email: c.email, name: c.name, merge_data: { name: c.name, company: c.company } })),
      ...webinarRegs.map(w => ({ email: w.email, name: w.name, merge_data: { name: w.name, webinar_name: w.webinar } })),
      ...emailContacts.map(c => {
        const name = [c.first_name, c.last_name].filter(Boolean).join(" ") || c.email;
        return { email: c.email, name, merge_data: { name, first_name: c.first_name || "", last_name: c.last_name || "", company: c.company || "" } };
      }),
    ];

    const seen = new Set<string>();
    const selected = allPeople.filter(p => {
      const k = p.email.toLowerCase();
      if (!newSet.has(p.email) || seen.has(k)) return false;
      seen.add(k);
      return true;
    });

    onRecipientsChange(selected);
  };

  // Compute unique sources for filter
  const uniqueSources = [...new Set(emailContacts.map(c => c.source).filter(Boolean))] as string[];

  // Compute preview count for email list
  const getEmailListPreviewCount = () => {
    const webinarEmails = new Set(webinarRegs.map(w => w.email.toLowerCase()));
    const attendedEmails = new Set(webinarRegs.filter(w => w.attended).map(w => w.email.toLowerCase()));
    let filtered = emailContacts;
    if (emailListFilter !== "all") filtered = filtered.filter(c => c.source === emailListFilter);
    if (excludeWebinarRegs) filtered = filtered.filter(c => !webinarEmails.has(c.email.toLowerCase()));
    if (excludeAttended) filtered = filtered.filter(c => !attendedEmails.has(c.email.toLowerCase()));
    const seen = new Set<string>();
    return filtered.filter(c => {
      const lower = c.email.toLowerCase();
      if (seen.has(lower)) return false;
      seen.add(lower);
      return true;
    }).length;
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
        <div className="relative mb-3">
          <Input
            type="search"
            placeholder="Search contacts by name, email, or company…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
          <Filter className="h-4 w-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-muted-foreground hover:text-foreground"
              aria-label="Clear search"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
        <Tabs value={tab} onValueChange={setTab}>
          <TabsList className="mb-3 flex-wrap h-auto">
            <TabsTrigger value="email-list">
              <Database className="h-3.5 w-3.5 mr-1" />
              Email List
            </TabsTrigger>
            <TabsTrigger value="crm">CRM Clients</TabsTrigger>
            <TabsTrigger value="webinar">Webinar Registrants</TabsTrigger>
            <TabsTrigger value="manual">Manual Select</TabsTrigger>
            <TabsTrigger value="add">
              <UserPlus className="h-3.5 w-3.5 mr-1" />
              Add Contact
            </TabsTrigger>
          </TabsList>

          <TabsContent value="email-list">
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2 items-center">
                <Select value={emailListFilter} onValueChange={setEmailListFilter}>
                  <SelectTrigger className="w-[200px]">
                    <SelectValue placeholder="Filter by source" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Sources ({emailContacts.length})</SelectItem>
                    {uniqueSources.map(s => (
                      <SelectItem key={s} value={s}>
                        {s} ({emailContacts.filter(c => c.source === s).length})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button size="sm" onClick={applyEmailListFilter}>
                  <Filter className="h-4 w-4 mr-1" /> Apply ({getEmailListPreviewCount()})
                </Button>
              </div>

              <div className="space-y-2 border rounded-lg p-3 bg-muted/30">
                <p className="text-xs font-semibold text-muted-foreground">Exclusions</p>
                <div className="flex items-center gap-2">
                  <Switch
                    id="exclude-webinar"
                    checked={excludeWebinarRegs}
                    onCheckedChange={setExcludeWebinarRegs}
                  />
                  <Label htmlFor="exclude-webinar" className="text-sm cursor-pointer">
                    Exclude webinar registrants ({webinarRegs.length})
                  </Label>
                </div>
                <div className="flex items-center gap-2">
                  <Switch
                    id="exclude-attended"
                    checked={excludeAttended}
                    onCheckedChange={setExcludeAttended}
                  />
                  <Label htmlFor="exclude-attended" className="text-sm cursor-pointer">
                    Exclude attended this week ({webinarRegs.filter(w => w.attended).length})
                  </Label>
                </div>
              </div>

              <p className="text-xs text-muted-foreground">
                {emailContacts.length} total subscribed contacts from your uploaded lists
              </p>
            </div>
          </TabsContent>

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
              {(() => {
                const q = searchQuery.trim().toLowerCase();
                const matchesCRM = (c: typeof crmClients[number]) =>
                  !q || c.name?.toLowerCase().includes(q) || c.email.toLowerCase().includes(q) || c.company?.toLowerCase().includes(q);
                const matchesWeb = (w: typeof webinarRegs[number]) =>
                  !q || w.name?.toLowerCase().includes(q) || w.email.toLowerCase().includes(q) || w.webinar?.toLowerCase().includes(q);
                const matchesContact = (c: typeof emailContacts[number]) => {
                  if (!q) return true;
                  const name = [c.first_name, c.last_name].filter(Boolean).join(" ").toLowerCase();
                  return name.includes(q) || c.email.toLowerCase().includes(q) || (c.company || "").toLowerCase().includes(q);
                };
                const filteredCRM = crmClients.filter(matchesCRM);
                const filteredWeb = webinarRegs.filter(matchesWeb);
                const filteredContacts = emailContacts.filter(matchesContact);
                return (
                  <div className="space-y-1">
                    <p className="text-xs font-semibold text-muted-foreground mb-2">
                      Email List ({filteredContacts.length})
                    </p>
                    {filteredContacts.length === 0 && q && (
                      <p className="text-xs text-muted-foreground italic px-1.5">No matches</p>
                    )}
                    {filteredContacts.map(c => {
                      const name = [c.first_name, c.last_name].filter(Boolean).join(" ") || c.email;
                      return (
                        <label key={`ec-${c.email}`} className="flex items-center gap-2 p-1.5 rounded hover:bg-muted/50 cursor-pointer text-sm">
                          <Checkbox
                            checked={manualList.has(c.email)}
                            onCheckedChange={() => toggleManual(c.email)}
                          />
                          <span>{name}</span>
                          <span className="text-muted-foreground text-xs">{c.email}</span>
                          {c.source && <Badge variant="outline" className="text-[10px] ml-auto">{c.source}</Badge>}
                        </label>
                      );
                    })}
                    <p className="text-xs font-semibold text-muted-foreground mt-4 mb-2">
                      CRM Clients ({filteredCRM.length})
                    </p>
                    {filteredCRM.length === 0 && q && (
                      <p className="text-xs text-muted-foreground italic px-1.5">No matches</p>
                    )}
                    {filteredCRM.map(c => (
                      <label key={`crm-${c.email}`} className="flex items-center gap-2 p-1.5 rounded hover:bg-muted/50 cursor-pointer text-sm">
                        <Checkbox
                          checked={manualList.has(c.email)}
                          onCheckedChange={() => toggleManual(c.email)}
                        />
                        <span>{c.name}</span>
                        <span className="text-muted-foreground text-xs">{c.email}</span>
                        <Badge variant="outline" className="text-[10px] ml-auto">{c.stage}</Badge>
                      </label>
                    ))}
                    <p className="text-xs font-semibold text-muted-foreground mt-4 mb-2">
                      Webinar Registrants ({filteredWeb.length})
                    </p>
                    {filteredWeb.length === 0 && q && (
                      <p className="text-xs text-muted-foreground italic px-1.5">No matches</p>
                    )}
                    {filteredWeb.map((w, i) => (
                      <label key={`web-${w.email}-${i}`} className="flex items-center gap-2 p-1.5 rounded hover:bg-muted/50 cursor-pointer text-sm">
                        <Checkbox
                          checked={manualList.has(w.email)}
                          onCheckedChange={() => toggleManual(w.email)}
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
                );
              })()}
            </ScrollArea>
          </TabsContent>

          <TabsContent value="add">
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                <div className="space-y-1">
                  <Label htmlFor="m-email" className="text-xs">Email *</Label>
                  <Input
                    id="m-email"
                    type="email"
                    placeholder="name@example.com"
                    value={manualEmail}
                    onChange={(e) => setManualEmail(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && addManualContact()}
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="m-name" className="text-xs">Name</Label>
                  <Input
                    id="m-name"
                    placeholder="Jane Doe"
                    value={manualName}
                    onChange={(e) => setManualName(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && addManualContact()}
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="m-company" className="text-xs">Company</Label>
                  <Input
                    id="m-company"
                    placeholder="Acme Co."
                    value={manualCompany}
                    onChange={(e) => setManualCompany(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && addManualContact()}
                  />
                </div>
              </div>
              <Button size="sm" onClick={addManualContact}>
                <Plus className="h-4 w-4 mr-1" /> Add to Recipients
              </Button>

              {manualContacts.length > 0 && (
                <div className="border rounded-lg p-2 space-y-1">
                  <p className="text-xs font-semibold text-muted-foreground mb-2">
                    Added Contacts ({manualContacts.length})
                  </p>
                  <ScrollArea className="max-h-[240px]">
                    {manualContacts.map(c => (
                      <div key={c.email} className="flex items-center gap-2 p-1.5 rounded hover:bg-muted/50 text-sm">
                        <Mail className="h-3.5 w-3.5 text-muted-foreground" />
                        <span>{c.name}</span>
                        <span className="text-muted-foreground text-xs">{c.email}</span>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="ml-auto h-6 w-6 p-0"
                          onClick={() => removeManualContact(c.email)}
                        >
                          <X className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    ))}
                  </ScrollArea>
                </div>
              )}

              <p className="text-xs text-muted-foreground">
                Manually entered contacts are added to this campaign's recipients only. They are not saved to your contact list.
              </p>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
