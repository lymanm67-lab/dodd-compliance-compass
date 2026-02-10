import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { EmailContact, useEmailContacts } from "@/hooks/useEmailContacts";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import {
  Plus, Search, Tag, Star, Upload, Trash2, Mail,
  User, Building, Phone, MoreHorizontal, ListPlus,
  ArrowUpAZ, ArrowDownAZ, MapPin, Filter, Globe,
} from "lucide-react";
import { DODDScraper } from "./DODDScraper";
import { getTagColorClass, getTagIcon } from "./TagManager";
import { formatDistanceToNow } from "date-fns";

interface ContactsManagerProps {
  contacts: EmailContact[];
  onRefresh: () => void;
}

export function ContactsManager({ contacts, onRefresh }: ContactsManagerProps) {
  const [search, setSearch] = useState("");
  const [tagFilter, setTagFilter] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<"name-asc" | "name-desc" | "location" | "">("");
  const [locationFilter, setLocationFilter] = useState("");
  const [providerTypeFilter, setProviderTypeFilter] = useState("");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showListDialog, setShowListDialog] = useState(false);
  const [showImportListDialog, setShowImportListDialog] = useState(false);
  const [pendingCSVFile, setPendingCSVFile] = useState<File | null>(null);
  const [importListId, setImportListId] = useState<string>("");
  const [showScraper, setShowScraper] = useState(false);
  const [selectedListId, setSelectedListId] = useState<string>("");
  const [lists, setLists] = useState<{ id: string; name: string }[]>([]);
  const [newContact, setNewContact] = useState({ email: "", first_name: "", last_name: "", company: "", phone: "", city: "", state: "" });

  const { createContact, deleteContact, importContacts } = useEmailContacts();
  const { toast } = useToast();

  useEffect(() => {
    const fetchLists = async () => {
      const { data } = await supabase
        .from("email_lists")
        .select("id, name")
        .order("name");
      setLists((data as { id: string; name: string }[]) || []);
    };
    fetchLists();
  }, []);

  const allTags = [...new Set(contacts.flatMap(c => c.tags))].sort();

  const allLocations = [...new Set(contacts.map(c => [c.city, c.state].filter(Boolean).join(", ")).filter(Boolean))].sort();
  const allProviderTypes = [...new Set(contacts.flatMap(c => c.tags))].sort();

  const filtered = contacts.filter(c => {
    const q = search.toLowerCase();
    const matchSearch = !search ||
      c.email.toLowerCase().includes(q) ||
      (c.first_name || "").toLowerCase().includes(q) ||
      (c.last_name || "").toLowerCase().includes(q) ||
      (c.company || "").toLowerCase().includes(q) ||
      (c.city || "").toLowerCase().includes(q) ||
      (c.state || "").toLowerCase().includes(q) ||
      (c.phone || "").toLowerCase().includes(q);
    const matchTag = !tagFilter || c.tags.includes(tagFilter);
    const matchLocation = !locationFilter || locationFilter === "all" || [c.city, c.state].filter(Boolean).join(", ") === locationFilter;
    const matchProviderType = !providerTypeFilter || providerTypeFilter === "all" || c.tags.includes(providerTypeFilter);
    return matchSearch && matchTag && matchLocation && matchProviderType;
  }).sort((a, b) => {
    if (sortBy === "name-asc") {
      const nameA = `${a.first_name || ""} ${a.last_name || ""}`.trim().toLowerCase() || a.email.toLowerCase();
      const nameB = `${b.first_name || ""} ${b.last_name || ""}`.trim().toLowerCase() || b.email.toLowerCase();
      return nameA.localeCompare(nameB);
    }
    if (sortBy === "name-desc") {
      const nameA = `${a.first_name || ""} ${a.last_name || ""}`.trim().toLowerCase() || a.email.toLowerCase();
      const nameB = `${b.first_name || ""} ${b.last_name || ""}`.trim().toLowerCase() || b.email.toLowerCase();
      return nameB.localeCompare(nameA);
    }
    if (sortBy === "location") {
      const locA = [a.city, a.state].filter(Boolean).join(", ").toLowerCase();
      const locB = [b.city, b.state].filter(Boolean).join(", ").toLowerCase();
      return locA.localeCompare(locB);
    }
    return 0;
  });

  const toggleSelect = (id: string) => {
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id); else next.add(id);
    setSelectedIds(next);
  };

  const toggleAll = () => {
    if (selectedIds.size === filtered.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filtered.map(c => c.id)));
    }
  };

  const handleAdd = async () => {
    if (!newContact.email) return;
    await createContact(newContact as Partial<EmailContact>);
    setNewContact({ email: "", first_name: "", last_name: "", company: "", phone: "", city: "", state: "" });
    setShowAddDialog(false);
    onRefresh();
  };

  const handleBulkDelete = async () => {
    if (!confirm(`Delete ${selectedIds.size} contacts?`)) return;
    for (const id of selectedIds) {
      await deleteContact(id);
    }
    setSelectedIds(new Set());
    onRefresh();
  };
  const handleAddToList = async () => {
    if (!selectedListId || selectedIds.size === 0) return;
    const rows = Array.from(selectedIds).map(contact_id => ({
      list_id: selectedListId,
      contact_id,
    }));
    const { error } = await supabase.from("email_list_contacts").insert(rows as never[]);
    if (error) {
      if (error.code === "23505") {
        toast({ title: "Some contacts already in list", description: "Duplicates were skipped." });
      } else {
        toast({ title: "Error", description: error.message, variant: "destructive" });
        return;
      }
    } else {
      toast({ title: "Added to list", description: `${selectedIds.size} contact(s) added.` });
    }
    setShowListDialog(false);
    setSelectedListId("");
    setSelectedIds(new Set());
  };


  const handleCSVFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPendingCSVFile(file);
    setImportListId("");
    setShowImportListDialog(true);
    e.target.value = "";
  };

  const processCSVImport = async (assignToListId?: string) => {
    if (!pendingCSVFile) return;
    try {
      const text = await pendingCSVFile.text();
      const lines = text.split(/\r?\n/).filter(l => l.trim());
      if (lines.length < 2) {
        toast({ title: "Invalid CSV", description: "CSV must have a header row and at least one data row.", variant: "destructive" });
        return;
      }

      const parseLine = (line: string) => {
        const result: string[] = [];
        let current = "";
        let inQuotes = false;
        for (let i = 0; i < line.length; i++) {
          const char = line[i];
          if (char === '"') {
            inQuotes = !inQuotes;
          } else if (char === ',' && !inQuotes) {
            result.push(current.trim());
            current = "";
          } else {
            current += char;
          }
        }
        result.push(current.trim());
        return result;
      };

      const headers = parseLine(lines[0]).map(h => h.toLowerCase().replace(/\s+/g, '_'));
      const rows = lines.slice(1).map(line => {
        const vals = parseLine(line);
        const obj: Record<string, string> = {};
        headers.forEach((h, i) => { obj[h] = vals[i] || ""; });

        const providerName = obj.providername || obj.provider_name || "";
        const contactName = obj.sitecontactname || obj.site_contact_name || "";

        const email = obj.email || obj.siteemailaddress || obj.site_email_address || "";
        const first_name = obj.first_name || obj.firstname || obj.name?.split(" ")[0] || contactName.split(" ")[0] || providerName.split(" ")[0] || "";
        const last_name = obj.last_name || obj.lastname || obj.name?.split(" ").slice(1).join(" ") || contactName.split(" ").slice(1).join(" ") || "";
        const company = obj.company || obj.agencydescription || obj.agency_description || obj.servicename || obj.service_name || "";
        const phone = obj.phone || obj.phonenumber || obj.phone_number || obj.sitephonenumber || obj.site_phone_number || "";
        const city = obj.city || "";
        const state = obj.state || "";
        const tags = obj.tags ? obj.tags.split(";").map(t => t.trim()) : 
          [obj.sitecontacttype || obj.site_contact_type || ""].filter(Boolean);

        return { email, first_name, last_name, company, phone, city, state, tags };
      }).filter(r => r.email);

      const deduped = Object.values(
        rows.reduce((acc, row) => {
          acc[row.email.toLowerCase()] = row;
          return acc;
        }, {} as Record<string, typeof rows[number]>)
      );

      if (deduped.length === 0) {
        toast({ title: "No valid contacts", description: "No rows with email addresses found in the CSV.", variant: "destructive" });
        return;
      }

      const result = await importContacts(deduped as Partial<EmailContact>[]);
      if (result && assignToListId) {
        // Get the imported contacts' IDs by matching emails
        const importedEmails = deduped.map(d => d.email.toLowerCase());
        const { data: matchedContacts } = await supabase
          .from("email_contacts")
          .select("id, email")
          .in("email", importedEmails);
        
        if (matchedContacts && matchedContacts.length > 0) {
          const listRows = matchedContacts.map(c => ({
            list_id: assignToListId,
            contact_id: c.id,
          }));
          const { error: listError } = await supabase.from("email_list_contacts").upsert(listRows as never[], { onConflict: "list_id,contact_id" });
          if (listError && listError.code !== "23505") {
            console.error("Error adding to list:", listError);
          }
          const listName = lists.find(l => l.id === assignToListId)?.name || "list";
          toast({ title: `${deduped.length} contacts imported to "${listName}"` });
        }
      }
      if (result) onRefresh();
    } catch (err) {
      console.error("CSV import error:", err);
      toast({ title: "Import failed", description: "Could not parse the CSV file.", variant: "destructive" });
    }
    setPendingCSVFile(null);
    setShowImportListDialog(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h2 className="text-base sm:text-lg font-bold">Contacts</h2>
          <p className="text-xs sm:text-sm text-muted-foreground">{contacts.length} total</p>
        </div>
        <div className="flex gap-1.5 flex-wrap flex-shrink-0">
          <Button variant={showScraper ? "default" : "outline"} size="sm" className="h-8 text-xs" onClick={() => setShowScraper(!showScraper)}>
            <Globe className="h-3.5 w-3.5 mr-1" /> <span className="hidden lg:inline">DODD</span> Scraper
          </Button>
          <div>
            <input type="file" accept=".csv" className="hidden" id="csv-import-input" onChange={handleCSVFileSelect} />
            <Button variant="outline" size="sm" className="h-8 text-xs" onClick={() => document.getElementById('csv-import-input')?.click()}>
              <Upload className="h-3.5 w-3.5 lg:mr-1" /> <span className="hidden lg:inline">Import CSV</span>
            </Button>
          </div>
          <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
            <DialogTrigger asChild>
              <Button size="sm" className="h-8 text-xs">
                <Plus className="h-3.5 w-3.5 lg:mr-1" /> <span className="hidden lg:inline">Add</span>
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add Contact</DialogTitle>
              </DialogHeader>
              <div className="space-y-3 pt-2">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label>First Name</Label>
                    <Input value={newContact.first_name} onChange={e => setNewContact(p => ({ ...p, first_name: e.target.value }))} />
                  </div>
                  <div>
                    <Label>Last Name</Label>
                    <Input value={newContact.last_name} onChange={e => setNewContact(p => ({ ...p, last_name: e.target.value }))} />
                  </div>
                </div>
                <div>
                  <Label>Email *</Label>
                  <Input value={newContact.email} onChange={e => setNewContact(p => ({ ...p, email: e.target.value }))} />
                </div>
                <div>
                  <Label>Company</Label>
                  <Input value={newContact.company} onChange={e => setNewContact(p => ({ ...p, company: e.target.value }))} />
                </div>
                <div>
                  <Label>Phone</Label>
                  <Input value={newContact.phone} onChange={e => setNewContact(p => ({ ...p, phone: e.target.value }))} />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label>City</Label>
                    <Input value={newContact.city} onChange={e => setNewContact(p => ({ ...p, city: e.target.value }))} />
                  </div>
                  <div>
                    <Label>State</Label>
                    <Input value={newContact.state} onChange={e => setNewContact(p => ({ ...p, state: e.target.value }))} />
                  </div>
                </div>
                <Button className="w-full" onClick={handleAdd}>Add Contact</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>
      {showScraper && (
        <DODDScraper contacts={contacts} onRefresh={onRefresh} />
      )}

      {/* Search + Filter bar */}
      <div className="flex flex-col gap-2">
        <div className="flex gap-2 flex-col sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search..."
              className="pl-9"
            />
          </div>
          <Select value={sortBy} onValueChange={(v) => setSortBy(v as typeof sortBy)}>
            <SelectTrigger className="w-full sm:w-[140px]">
              <SelectValue placeholder="Sort by..." />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="name-asc">
                <span className="flex items-center gap-1"><ArrowUpAZ className="h-3 w-3" /> A → Z</span>
              </SelectItem>
              <SelectItem value="name-desc">
                <span className="flex items-center gap-1"><ArrowDownAZ className="h-3 w-3" /> Z → A</span>
              </SelectItem>
              <SelectItem value="location">
                <span className="flex items-center gap-1"><MapPin className="h-3 w-3" /> Location</span>
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex gap-2 flex-wrap items-center">
          {allLocations.length > 0 && (
            <Select value={locationFilter} onValueChange={setLocationFilter}>
              <SelectTrigger className="w-[130px] sm:w-[160px] h-8 text-xs">
                <MapPin className="h-3 w-3 mr-1 text-muted-foreground flex-shrink-0" />
                <SelectValue placeholder="Location" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Locations</SelectItem>
                {allLocations.map(loc => (
                  <SelectItem key={loc} value={loc}>{loc}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          {allProviderTypes.length > 0 && (
            <Select value={providerTypeFilter} onValueChange={setProviderTypeFilter}>
              <SelectTrigger className="w-[130px] sm:w-[170px] h-8 text-xs">
                <Filter className="h-3 w-3 mr-1 text-muted-foreground flex-shrink-0" />
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                {allProviderTypes.map(pt => (
                  <SelectItem key={pt} value={pt}>{pt}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          {(locationFilter || providerTypeFilter || sortBy) && (
            <Button variant="ghost" size="sm" className="h-8 text-xs" onClick={() => {
              setLocationFilter("");
              setProviderTypeFilter("");
              setSortBy("");
            }}>
              Clear filters
            </Button>
          )}
          {allTags.length > 0 && (
            <div className="flex gap-1 overflow-x-auto items-center ml-auto">
              <Tag className="h-3 w-3 text-muted-foreground flex-shrink-0" />
              {tagFilter && (
                <Button variant="ghost" size="sm" className="h-6 text-[10px]" onClick={() => setTagFilter(null)}>
                  Clear
                </Button>
              )}
              {allTags.slice(0, 8).map(tag => (
                <Badge
                  key={tag}
                  variant={tagFilter === tag ? "default" : "outline"}
                  className="cursor-pointer text-[10px]"
                  onClick={() => setTagFilter(tagFilter === tag ? null : tag)}
                >
                  {tag}
                </Badge>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Bulk actions */}
      {selectedIds.size > 0 && (
        <div className="flex items-center gap-2 p-2 bg-primary/5 rounded-lg flex-wrap">
          <span className="text-sm font-medium">{selectedIds.size} selected</span>
          <Dialog open={showListDialog} onOpenChange={setShowListDialog}>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm" disabled={lists.length === 0}>
                <ListPlus className="h-3 w-3 mr-1" /> Add to List
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add {selectedIds.size} contact(s) to a list</DialogTitle>
              </DialogHeader>
              <div className="space-y-3 pt-2">
                {lists.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No lists yet. Create a list first under Lists &amp; Segments.</p>
                ) : (
                  <div>
                    <Label>Select List</Label>
                    <Select value={selectedListId} onValueChange={setSelectedListId}>
                      <SelectTrigger>
                        <SelectValue placeholder="Choose a list..." />
                      </SelectTrigger>
                      <SelectContent>
                        {lists.map(l => (
                          <SelectItem key={l.id} value={l.id}>{l.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
                <Button className="w-full" onClick={handleAddToList} disabled={!selectedListId}>
                  Add to List
                </Button>
              </div>
            </DialogContent>
          </Dialog>
          <Button variant="destructive" size="sm" onClick={handleBulkDelete}>
            <Trash2 className="h-3 w-3 mr-1" /> Delete
          </Button>
        </div>
      )}

      {/* Contact table */}
      <Card>
        <CardContent className="p-0">
          <ScrollArea className="h-[500px]">
            <table className="w-full text-sm">
              <thead className="text-xs text-muted-foreground border-b bg-muted/30 sticky top-0">
                <tr>
                  <th className="p-2 sm:p-3 w-8 sm:w-10">
                    <Checkbox checked={selectedIds.size === filtered.length && filtered.length > 0} onCheckedChange={toggleAll} />
                  </th>
                  <th className="text-left p-2 sm:p-3 text-xs">Contact</th>
                  <th className="text-left p-2 sm:p-3 hidden sm:table-cell text-xs">Phone</th>
                  <th className="text-left p-2 sm:p-3 hidden md:table-cell text-xs">Location</th>
                  <th className="text-left p-2 sm:p-3 hidden sm:table-cell text-xs">Tags</th>
                  <th className="text-left p-2 sm:p-3 text-xs">Score</th>
                  <th className="text-left p-2 sm:p-3 text-xs">Status</th>
                  <th className="text-left p-2 sm:p-3 hidden lg:table-cell text-xs">Added</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filtered.map(c => (
                  <tr key={c.id} className="hover:bg-muted/30 transition-colors">
                    <td className="p-2 sm:p-3">
                      <Checkbox checked={selectedIds.has(c.id)} onCheckedChange={() => toggleSelect(c.id)} />
                    </td>
                    <td className="p-2 sm:p-3">
                      <div className="flex items-center gap-2 sm:gap-3">
                        <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary text-[10px] sm:text-xs font-bold flex-shrink-0">
                          {(c.first_name || c.email)[0]?.toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <div className="font-medium text-xs sm:text-sm truncate max-w-[120px] sm:max-w-none">
                            {c.first_name || c.last_name
                              ? `${c.first_name || ""} ${c.last_name || ""}`.trim()
                              : c.email}
                          </div>
                          <div className="text-[10px] sm:text-xs text-muted-foreground truncate max-w-[120px] sm:max-w-none">{c.email}</div>
                          {c.company && (
                            <div className="text-[10px] text-muted-foreground flex items-center gap-1 truncate max-w-[120px] sm:max-w-none">
                              <Building className="h-2.5 w-2.5 flex-shrink-0" /> {c.company}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="p-2 sm:p-3 hidden sm:table-cell">
                      {c.phone && (
                        <div className="text-xs text-muted-foreground flex items-center gap-1">
                          <Phone className="h-3 w-3 flex-shrink-0" />
                          <span className="truncate max-w-[100px] sm:max-w-[120px]">{c.phone}</span>
                        </div>
                      )}
                    </td>
                    <td className="p-2 sm:p-3 hidden md:table-cell">
                      {(c.city || c.state) && (
                        <div className="text-xs text-muted-foreground truncate max-w-[120px]">
                          {[c.city, c.state].filter(Boolean).join(", ")}
                        </div>
                      )}
                    </td>
                    <td className="p-2 sm:p-3 hidden sm:table-cell">
                      <div className="flex gap-1 flex-wrap">
                        {c.tags.slice(0, 2).map(t => {
                          const TagIcon = getTagIcon(t);
                          return (
                            <Badge key={t} variant="outline" className={`text-[9px] sm:text-[10px] gap-0.5 ${getTagColorClass(t)}`}>
                              <TagIcon className="h-2.5 w-2.5" />
                              <span className="truncate max-w-[60px]">{t}</span>
                            </Badge>
                          );
                        })}
                        {c.tags.length > 2 && (
                          <Badge variant="outline" className="text-[9px]">+{c.tags.length - 2}</Badge>
                        )}
                      </div>
                    </td>
                    <td className="p-2 sm:p-3">
                      <div className="flex items-center gap-1">
                        <Star className={`h-3 w-3 ${c.score >= 50 ? "text-yellow-500 fill-yellow-500" : "text-muted-foreground"}`} />
                        <span className="text-[10px] sm:text-xs font-medium">{c.score}</span>
                      </div>
                    </td>
                    <td className="p-2 sm:p-3">
                      <Badge className={`text-[9px] sm:text-[10px] ${
                        c.status === "active" ? "bg-green-500/10 text-green-500" :
                        c.status === "unsubscribed" ? "bg-destructive/10 text-destructive" :
                        "bg-muted text-muted-foreground"
                      }`}>
                        {c.status}
                      </Badge>
                    </td>
                    <td className="p-2 sm:p-3 hidden lg:table-cell text-xs text-muted-foreground">
                      {formatDistanceToNow(new Date(c.created_at), { addSuffix: true })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtered.length === 0 && (
              <div className="text-center py-12 text-muted-foreground">
                <User className="h-10 w-10 mx-auto mb-3 opacity-30" />
                <p className="text-sm font-medium">No contacts found</p>
                <p className="text-xs">Add contacts or import from CSV</p>
              </div>
            )}
          </ScrollArea>
        </CardContent>
      </Card>

      {/* Import to List Dialog */}
      <Dialog open={showImportListDialog} onOpenChange={(open) => {
        if (!open) { setPendingCSVFile(null); }
        setShowImportListDialog(open);
      }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Import CSV — Assign to List</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 pt-2">
            <p className="text-sm text-muted-foreground">
              Choose a list to add the imported contacts to, or skip to import without assigning.
            </p>
            {lists.length > 0 ? (
              <div>
                <Label>Select List (optional)</Label>
                <Select value={importListId} onValueChange={setImportListId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose a list..." />
                  </SelectTrigger>
                  <SelectContent>
                    {lists.map(l => (
                      <SelectItem key={l.id} value={l.id}>{l.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No lists created yet. Contacts will be imported without a list.</p>
            )}
            <div className="flex gap-2">
              <Button className="flex-1" onClick={() => processCSVImport(importListId || undefined)}>
                {importListId ? "Import & Add to List" : "Import Without List"}
              </Button>
              {importListId && (
                <Button variant="outline" onClick={() => { setImportListId(""); processCSVImport(); }}>
                  Skip List
                </Button>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
