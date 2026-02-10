import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Progress } from "@/components/ui/progress";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { EmailContact, useEmailContacts } from "@/hooks/useEmailContacts";
import { OHIO_COUNTIES, OHIO_REGIONS } from "@/constants/ohioCounties";
import {
  Globe, Download, Loader2, Users, CheckCircle2,
  AlertTriangle, Trash2, Search, Building, Mail,
} from "lucide-react";

interface ScrapedContact {
  email: string;
  first_name: string;
  last_name: string;
  company: string;
  phone: string;
  city: string;
  state: string;
  tags: string[];
  source: string;
}

interface ScrapeStats {
  totalRaw: number;
  withEmail: number;
  afterDedup: number;
  duplicatesRemoved: number;
}

interface DuplicateGroup {
  key: string;
  matchType: "email" | "company";
  contacts: EmailContact[];
}

interface DODDScraperProps {
  contacts: EmailContact[];
  onRefresh: () => void;
}

export function DODDScraper({ contacts, onRefresh }: DODDScraperProps) {
  const [county, setCounty] = useState<string>("");
  const [scraping, setScraping] = useState(false);
  const [importing, setImporting] = useState(false);
  const [scrapedContacts, setScrapedContacts] = useState<ScrapedContact[]>([]);
  const [stats, setStats] = useState<ScrapeStats | null>(null);
  const [duplicates, setDuplicates] = useState<DuplicateGroup[]>([]);
  const [showDuplicates, setShowDuplicates] = useState(false);

  const { importContacts, deleteContact } = useEmailContacts();
  const { toast } = useToast();

  const handleScrape = async () => {
    setScraping(true);
    setScrapedContacts([]);
    setStats(null);

    try {
      const { data, error } = await supabase.functions.invoke("dodd-provider-scrape", {
        body: { county: county || undefined },
      });

      if (error) throw error;

      if (data?.success) {
        setScrapedContacts(data.contacts || []);
        setStats(data.stats);
        toast({
          title: "Scrape Complete",
          description: `Found ${data.stats.afterDedup} unique contacts from ${data.stats.totalRaw} records.`,
        });
      } else {
        throw new Error(data?.error || "Scrape failed");
      }
    } catch (err) {
      console.error("Scrape error:", err);
      toast({
        title: "Scrape Failed",
        description: err instanceof Error ? err.message : "Unknown error",
        variant: "destructive",
      });
    } finally {
      setScraping(false);
    }
  };

  const handleImport = async () => {
    if (scrapedContacts.length === 0) return;
    setImporting(true);

    try {
      const result = await importContacts(scrapedContacts as Partial<EmailContact>[]);
      if (result) {
        toast({
          title: "Import Complete",
          description: `${scrapedContacts.length} contacts imported to your list.`,
        });
        setScrapedContacts([]);
        setStats(null);
        onRefresh();
      }
    } catch (err) {
      console.error("Import error:", err);
      toast({ title: "Import Failed", variant: "destructive" });
    } finally {
      setImporting(false);
    }
  };

  const findDuplicates = () => {
    const emailMap = new Map<string, EmailContact[]>();
    const companyMap = new Map<string, EmailContact[]>();

    for (const c of contacts) {
      const emailKey = c.email.toLowerCase().trim();
      if (!emailMap.has(emailKey)) emailMap.set(emailKey, []);
      emailMap.get(emailKey)!.push(c);

      if (c.company) {
        const companyKey = c.company.toLowerCase().trim();
        if (!companyMap.has(companyKey)) companyMap.set(companyKey, []);
        companyMap.get(companyKey)!.push(c);
      }
    }

    const groups: DuplicateGroup[] = [];
    const seen = new Set<string>();

    for (const [key, dupes] of emailMap) {
      if (dupes.length > 1) {
        groups.push({ key, matchType: "email", contacts: dupes });
        dupes.forEach(d => seen.add(d.id));
      }
    }

    for (const [key, dupes] of companyMap) {
      const unseen = dupes.filter(d => !seen.has(d.id));
      if (dupes.length > 1 && unseen.length > 0) {
        groups.push({ key, matchType: "company", contacts: dupes });
      }
    }

    setDuplicates(groups);
    setShowDuplicates(true);

    if (groups.length === 0) {
      toast({ title: "No Duplicates", description: "Your contact list is clean!" });
    } else {
      toast({
        title: `${groups.length} duplicate group(s) found`,
        description: "Review and remove duplicates below.",
      });
    }
  };

  const handleRemoveDuplicate = async (id: string) => {
    await deleteContact(id);
    setDuplicates(prev =>
      prev.map(g => ({
        ...g,
        contacts: g.contacts.filter(c => c.id !== id),
      })).filter(g => g.contacts.length > 1)
    );
    onRefresh();
  };

  const handleAutoClean = async () => {
    if (!confirm("This will keep the newest contact in each duplicate group and remove the rest. Continue?")) return;

    let removed = 0;
    for (const group of duplicates) {
      // Keep the most recently created contact
      const sorted = [...group.contacts].sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
      for (let i = 1; i < sorted.length; i++) {
        await deleteContact(sorted[i].id);
        removed++;
      }
    }

    toast({ title: `Removed ${removed} duplicates` });
    setDuplicates([]);
    setShowDuplicates(false);
    onRefresh();
  };

  return (
    <div className="space-y-4">
      {/* Scraper Card */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Globe className="h-4 w-4 text-primary" />
            DODD Provider Scraper
          </CardTitle>
          <p className="text-xs text-muted-foreground">
            Pull provider contacts directly from Ohio's DODD Provider Search database. Data is refreshed daily by DODD.
          </p>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex gap-2 flex-col sm:flex-row">
            <Select value={county} onValueChange={setCounty}>
              <SelectTrigger className="flex-1">
                <SelectValue placeholder="All Counties (statewide)" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Counties (statewide)</SelectItem>
                {Object.entries(OHIO_REGIONS).map(([region, counties]) => (
                  <div key={region}>
                    <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground">{region} Ohio</div>
                    {counties.map(c => (
                      <SelectItem key={c} value={c}>{c} County</SelectItem>
                    ))}
                  </div>
                ))}
              </SelectContent>
            </Select>
            <Button onClick={handleScrape} disabled={scraping} className="shrink-0">
              {scraping ? (
                <>
                  <Loader2 className="h-4 w-4 mr-1 animate-spin" /> Scraping...
                </>
              ) : (
                <>
                  <Download className="h-4 w-4 mr-1" /> Scrape Providers
                </>
              )}
            </Button>
          </div>

          {scraping && (
            <div className="space-y-2">
              <Progress value={undefined} className="h-2" />
              <p className="text-xs text-muted-foreground text-center">
                Querying DODD ArcGIS database... This may take 15-30 seconds for statewide data.
              </p>
            </div>
          )}

          {stats && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <div className="bg-muted/50 rounded-lg p-2 text-center">
                <div className="text-lg font-bold">{stats.totalRaw.toLocaleString()}</div>
                <div className="text-[10px] text-muted-foreground">Raw Records</div>
              </div>
              <div className="bg-muted/50 rounded-lg p-2 text-center">
                <div className="text-lg font-bold">{stats.withEmail.toLocaleString()}</div>
                <div className="text-[10px] text-muted-foreground">With Email</div>
              </div>
              <div className="bg-muted/50 rounded-lg p-2 text-center">
                <div className="text-lg font-bold text-primary">{stats.afterDedup.toLocaleString()}</div>
                <div className="text-[10px] text-muted-foreground">Unique Contacts</div>
              </div>
              <div className="bg-muted/50 rounded-lg p-2 text-center">
                <div className="text-lg font-bold text-orange-500">{stats.duplicatesRemoved.toLocaleString()}</div>
                <div className="text-[10px] text-muted-foreground">Dupes Removed</div>
              </div>
            </div>
          )}

          {scrapedContacts.length > 0 && (
            <>
              <ScrollArea className="h-[200px] border rounded-lg">
                <table className="w-full text-xs">
                  <thead className="bg-muted/30 sticky top-0">
                    <tr>
                      <th className="text-left p-2">Name</th>
                      <th className="text-left p-2">Email</th>
                      <th className="text-left p-2 hidden sm:table-cell">Company</th>
                      <th className="text-left p-2 hidden md:table-cell">Location</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {scrapedContacts.slice(0, 100).map((c, i) => (
                      <tr key={i} className="hover:bg-muted/20">
                        <td className="p-2">{c.first_name} {c.last_name}</td>
                        <td className="p-2 text-muted-foreground">{c.email}</td>
                        <td className="p-2 hidden sm:table-cell text-muted-foreground truncate max-w-[150px]">{c.company}</td>
                        <td className="p-2 hidden md:table-cell text-muted-foreground">{c.city}, {c.state}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {scrapedContacts.length > 100 && (
                  <div className="text-center py-2 text-xs text-muted-foreground">
                    Showing 100 of {scrapedContacts.length} contacts...
                  </div>
                )}
              </ScrollArea>
              <Button onClick={handleImport} disabled={importing} className="w-full">
                {importing ? (
                  <><Loader2 className="h-4 w-4 mr-1 animate-spin" /> Importing...</>
                ) : (
                  <><Users className="h-4 w-4 mr-1" /> Import {scrapedContacts.length} Contacts</>
                )}
              </Button>
            </>
          )}
        </CardContent>
      </Card>

      {/* Dedup Card */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Search className="h-4 w-4 text-orange-500" />
            Duplicate Detection
          </CardTitle>
          <p className="text-xs text-muted-foreground">
            Find and remove duplicate contacts by matching email or company name.
          </p>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex gap-2">
            <Button variant="outline" onClick={findDuplicates} className="flex-1">
              <Search className="h-4 w-4 mr-1" /> Scan for Duplicates
            </Button>
            {duplicates.length > 0 && (
              <Button variant="destructive" onClick={handleAutoClean} size="sm">
                <Trash2 className="h-4 w-4 mr-1" /> Auto-Clean All
              </Button>
            )}
          </div>

          {showDuplicates && duplicates.length === 0 && (
            <div className="text-center py-6">
              <CheckCircle2 className="h-8 w-8 mx-auto mb-2 text-green-500" />
              <p className="text-sm font-medium">No duplicates found!</p>
              <p className="text-xs text-muted-foreground">Your contact list is clean.</p>
            </div>
          )}

          {duplicates.length > 0 && (
            <ScrollArea className="h-[300px]">
              <div className="space-y-3">
                {duplicates.map((group, gi) => (
                  <div key={gi} className="border rounded-lg p-3 space-y-2">
                    <div className="flex items-center gap-2">
                      <Badge variant={group.matchType === "email" ? "default" : "secondary"} className="text-[10px]">
                        {group.matchType === "email" ? (
                          <><Mail className="h-3 w-3 mr-1" /> Email Match</>
                        ) : (
                          <><Building className="h-3 w-3 mr-1" /> Company Match</>
                        )}
                      </Badge>
                      <span className="text-xs text-muted-foreground truncate">{group.key}</span>
                      <Badge variant="outline" className="text-[10px] ml-auto">
                        {group.contacts.length} contacts
                      </Badge>
                    </div>
                    {group.contacts.map((c, ci) => (
                      <div key={c.id} className="flex items-center gap-2 text-xs bg-muted/30 rounded p-2">
                        <div className="flex-1 min-w-0">
                          <div className="font-medium truncate">
                            {c.first_name || c.last_name
                              ? `${c.first_name || ""} ${c.last_name || ""}`.trim()
                              : c.email}
                          </div>
                          <div className="text-muted-foreground truncate">{c.email}</div>
                          {c.company && <div className="text-muted-foreground truncate">{c.company}</div>}
                        </div>
                        {ci === 0 ? (
                          <Badge className="bg-green-500/10 text-green-500 text-[9px] shrink-0">Keep</Badge>
                        ) : (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 text-destructive hover:text-destructive shrink-0"
                            onClick={() => handleRemoveDuplicate(c.id)}
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        )}
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </ScrollArea>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
