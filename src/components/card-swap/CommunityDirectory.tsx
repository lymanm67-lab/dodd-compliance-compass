import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ContactActionButtons } from "./ContactActionButtons";
import { useAuth } from "@/hooks/useAuth";
import { useDemo } from "@/contexts/DemoContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import {
  Search, Users, Building2, MapPin, Globe, UserPlus, Settings2, Loader2,
} from "lucide-react";

interface DirectoryListing {
  id: string;
  display_name: string;
  title: string | null;
  company: string | null;
  region: string;
  provider_type: string;
  phone: string | null;
  email: string | null;
  zoom_link: string | null;
  teams_link: string | null;
  whatsapp_number: string | null;
  is_listed: boolean;
  user_id: string;
}

const DEMO_DIRECTORY: DirectoryListing[] = [
  { id: "d1", user_id: "demo", display_name: "Sarah Mitchell", title: "Executive Director", company: "Buckeye Care Services LLC", region: "Central Ohio", provider_type: "Group Home", phone: "(614) 555-0147", email: "sarah@buckeyecare.example.com", zoom_link: "https://zoom.us/j/demo1", teams_link: null, whatsapp_number: null, is_listed: true },
  { id: "d2", user_id: "demo", display_name: "Michael Thompson", title: "Program Director", company: "Ohio Valley Residential", region: "Southeast Ohio", provider_type: "ICF", phone: "(740) 555-0234", email: "mthompson@ohiovalley.example.com", zoom_link: null, teams_link: "https://teams.microsoft.com/l/meetup-join/demo2", whatsapp_number: null, is_listed: true },
  { id: "d3", user_id: "demo", display_name: "Jennifer Rodriguez", title: "QA Manager", company: "Summit DD", region: "Northeast Ohio", provider_type: "Agency", phone: "(330) 555-0189", email: "jrodriguez@summitdd.example.org", zoom_link: null, teams_link: null, whatsapp_number: "+13305550189", is_listed: true },
  { id: "d4", user_id: "demo", display_name: "David Chen", title: "CEO", company: "Heartland Home Health", region: "Southwest Ohio", provider_type: "Home Health", phone: "(513) 555-0456", email: "dchen@heartlandhh.example.com", zoom_link: "https://zoom.us/j/demo4", teams_link: "https://teams.microsoft.com/l/meetup-join/demo4", whatsapp_number: "+15135550456", is_listed: true },
  { id: "d5", user_id: "demo", display_name: "Amanda Foster", title: "SSA Supervisor", company: "Franklin County Board of DD", region: "Central Ohio", provider_type: "County Board", phone: "(614) 555-0321", email: "afoster@fcbdd.example.org", zoom_link: null, teams_link: null, whatsapp_number: null, is_listed: true },
  { id: "d6", user_id: "demo", display_name: "Patricia Brown", title: "Shared Living Coordinator", company: "Community First Services", region: "Northwest Ohio", provider_type: "Shared Living", phone: "(419) 555-0345", email: "pbrown@communityfirst.example.com", zoom_link: null, teams_link: null, whatsapp_number: "+14195550345", is_listed: true },
];

const REGIONS = ["All Regions", "Central Ohio", "Northeast Ohio", "Southeast Ohio", "Southwest Ohio", "Northwest Ohio", "Statewide"];
const PROVIDER_TYPES = ["Agency", "Group Home", "ICF", "Shared Living", "Home Health", "Adult Day", "Medical Transport", "County Board", "Training", "MCO", "Other"];

export function CommunityDirectory() {
  const { user } = useAuth();
  const { isDemoMode } = useDemo();
  const [search, setSearch] = useState("");
  const [regionFilter, setRegionFilter] = useState("All Regions");
  const [listings, setListings] = useState<DirectoryListing[]>([]);
  const [myListing, setMyListing] = useState<DirectoryListing | null>(null);
  const [loading, setLoading] = useState(true);
  const [showOptIn, setShowOptIn] = useState(false);
  const [saving, setSaving] = useState(false);

  // Form state for opt-in
  const [form, setForm] = useState({
    display_name: "",
    title: "",
    company: "",
    region: "Central Ohio",
    provider_type: "Agency",
    phone: "",
    email: "",
    zoom_link: "",
    teams_link: "",
    whatsapp_number: "",
    is_listed: true,
  });

  useEffect(() => {
    if (isDemoMode) {
      setListings(DEMO_DIRECTORY);
      setLoading(false);
      return;
    }
    loadListings();
    if (user) loadMyListing();
  }, [isDemoMode, user]);

  async function loadListings() {
    setLoading(true);
    const { data } = await supabase
      .from("community_directory_listings")
      .select("*")
      .eq("is_listed", true)
      .order("display_name");
    setListings((data as DirectoryListing[]) || []);
    setLoading(false);
  }

  async function loadMyListing() {
    if (!user) return;
    const { data } = await supabase
      .from("community_directory_listings")
      .select("*")
      .eq("user_id", user.id)
      .maybeSingle();
    if (data) {
      const listing = data as DirectoryListing;
      setMyListing(listing);
      setForm({
        display_name: listing.display_name || "",
        title: listing.title || "",
        company: listing.company || "",
        region: listing.region || "Central Ohio",
        provider_type: listing.provider_type || "Agency",
        phone: listing.phone || "",
        email: listing.email || "",
        zoom_link: listing.zoom_link || "",
        teams_link: listing.teams_link || "",
        whatsapp_number: listing.whatsapp_number || "",
        is_listed: listing.is_listed,
      });
    }
  }

  async function handleSave() {
    if (!user) return;
    if (!form.display_name.trim()) {
      toast.error("Display name is required");
      return;
    }
    setSaving(true);
    const payload = {
      user_id: user.id,
      display_name: form.display_name.trim(),
      title: form.title.trim() || null,
      company: form.company.trim() || null,
      region: form.region,
      provider_type: form.provider_type,
      phone: form.phone.trim() || null,
      email: form.email.trim() || null,
      zoom_link: form.zoom_link.trim() || null,
      teams_link: form.teams_link.trim() || null,
      whatsapp_number: form.whatsapp_number.trim() || null,
      is_listed: form.is_listed,
    };

    let error;
    if (myListing) {
      ({ error } = await supabase
        .from("community_directory_listings")
        .update(payload)
        .eq("id", myListing.id));
    } else {
      ({ error } = await supabase
        .from("community_directory_listings")
        .insert(payload));
    }

    setSaving(false);
    if (error) {
      toast.error("Failed to save listing");
      console.error(error);
    } else {
      toast.success(myListing ? "Listing updated" : "You're now listed in the directory!");
      setShowOptIn(false);
      loadListings();
      loadMyListing();
    }
  }

  async function handleRemoveListing() {
    if (!myListing) return;
    setSaving(true);
    const { error } = await supabase
      .from("community_directory_listings")
      .delete()
      .eq("id", myListing.id);
    setSaving(false);
    if (error) {
      toast.error("Failed to remove listing");
    } else {
      toast.success("Listing removed from directory");
      setMyListing(null);
      setForm({ display_name: "", title: "", company: "", region: "Central Ohio", provider_type: "Agency", phone: "", email: "", zoom_link: "", teams_link: "", whatsapp_number: "", is_listed: true });
      setShowOptIn(false);
      loadListings();
    }
  }

  const filtered = listings.filter(p => {
    const matchSearch = !search ||
      p.display_name.toLowerCase().includes(search.toLowerCase()) ||
      (p.company || "").toLowerCase().includes(search.toLowerCase()) ||
      p.provider_type.toLowerCase().includes(search.toLowerCase());
    const matchRegion = regionFilter === "All Regions" || p.region === regionFilter;
    return matchSearch && matchRegion;
  });

  return (
    <div className="space-y-4">
      {/* Opt-in / manage listing card */}
      {user && !isDemoMode && (
        <Card className="border-primary/20 bg-primary/5">
          <CardContent className="py-4 px-4">
            {!showOptIn ? (
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-sm">
                  <UserPlus className="h-4 w-4 text-primary" />
                  {myListing ? (
                    <span>You're {myListing.is_listed ? "listed" : "unlisted (hidden)"} in the directory</span>
                  ) : (
                    <span>Join the directory so other providers can find and connect with you</span>
                  )}
                </div>
                <Button
                  variant={myListing ? "outline" : "default"}
                  size="sm"
                  className="gap-1.5 text-xs shrink-0"
                  onClick={() => setShowOptIn(true)}
                >
                  <Settings2 className="h-3.5 w-3.5" />
                  {myListing ? "Edit Listing" : "Opt In"}
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold flex items-center gap-2">
                    <UserPlus className="h-4 w-4" />
                    {myListing ? "Edit Your Listing" : "Create Your Directory Listing"}
                  </h3>
                  <Button variant="ghost" size="sm" className="text-xs" onClick={() => setShowOptIn(false)}>Cancel</Button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label className="text-xs">Display Name *</Label>
                    <Input value={form.display_name} onChange={e => setForm(f => ({ ...f, display_name: e.target.value }))} placeholder="Your name" className="h-8 text-xs" />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs">Title</Label>
                    <Input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="e.g. Executive Director" className="h-8 text-xs" />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs">Company</Label>
                    <Input value={form.company} onChange={e => setForm(f => ({ ...f, company: e.target.value }))} placeholder="Your agency name" className="h-8 text-xs" />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs">Region</Label>
                    <Select value={form.region} onValueChange={v => setForm(f => ({ ...f, region: v }))}>
                      <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                      <SelectContent className="z-50 bg-popover">
                        {REGIONS.filter(r => r !== "All Regions").map(r => (
                          <SelectItem key={r} value={r} className="text-xs">{r}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs">Provider Type</Label>
                    <Select value={form.provider_type} onValueChange={v => setForm(f => ({ ...f, provider_type: v }))}>
                      <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                      <SelectContent className="z-50 bg-popover">
                        {PROVIDER_TYPES.map(t => (
                          <SelectItem key={t} value={t} className="text-xs">{t}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs">Email</Label>
                    <Input value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="you@agency.com" className="h-8 text-xs" />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs">Phone</Label>
                    <Input value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} placeholder="(614) 555-0000" className="h-8 text-xs" />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs">Zoom Link</Label>
                    <Input value={form.zoom_link} onChange={e => setForm(f => ({ ...f, zoom_link: e.target.value }))} placeholder="https://zoom.us/j/..." className="h-8 text-xs" />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs">Teams Link</Label>
                    <Input value={form.teams_link} onChange={e => setForm(f => ({ ...f, teams_link: e.target.value }))} placeholder="https://teams.microsoft.com/..." className="h-8 text-xs" />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs">WhatsApp Number</Label>
                    <Input value={form.whatsapp_number} onChange={e => setForm(f => ({ ...f, whatsapp_number: e.target.value }))} placeholder="+1234567890" className="h-8 text-xs" />
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Switch checked={form.is_listed} onCheckedChange={v => setForm(f => ({ ...f, is_listed: v }))} />
                  <Label className="text-xs">Visible in directory (uncheck to hide without deleting)</Label>
                </div>

                <div className="flex gap-2 justify-end">
                  {myListing && (
                    <Button variant="destructive" size="sm" className="text-xs" onClick={handleRemoveListing} disabled={saving}>
                      Remove Listing
                    </Button>
                  )}
                  <Button size="sm" className="text-xs gap-1.5" onClick={handleSave} disabled={saving}>
                    {saving && <Loader2 className="h-3 w-3 animate-spin" />}
                    {myListing ? "Update" : "Join Directory"}
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Main directory card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Globe className="h-5 w-5" />
            Community Directory
          </CardTitle>
          <CardDescription>
            Discover and connect with Ohio I/DD agency owners and providers
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Search and filter */}
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search by name, company, or type..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
            <div className="flex gap-1 overflow-x-auto">
              {REGIONS.map(r => (
                <Button
                  key={r}
                  variant={regionFilter === r ? "default" : "outline"}
                  size="sm"
                  className="text-xs whitespace-nowrap"
                  onClick={() => setRegionFilter(r)}
                >
                  {r === "All Regions" ? r : r.replace(" Ohio", "")}
                </Button>
              ))}
            </div>
          </div>

          {/* Results count */}
          <p className="text-xs text-muted-foreground">
            {filtered.length} provider{filtered.length !== 1 ? "s" : ""} found
          </p>

          {/* Loading state */}
          {loading && (
            <div className="text-center py-8">
              <Loader2 className="h-6 w-6 animate-spin mx-auto text-muted-foreground" />
            </div>
          )}

          {/* Directory list */}
          {!loading && (
            <div className="space-y-3">
              {filtered.map(person => (
                <div
                  key={person.id}
                  className="flex items-start justify-between p-4 rounded-lg border bg-card hover:bg-accent/5 transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-medium">{person.display_name}</h3>
                      <Badge variant="outline" className="text-[10px]">{person.provider_type}</Badge>
                    </div>
                    {person.title && (
                      <p className="text-sm text-muted-foreground">{person.title}</p>
                    )}
                    <div className="mt-1.5 flex flex-wrap gap-3 text-xs text-muted-foreground">
                      {person.company && (
                        <span className="flex items-center gap-1">
                          <Building2 className="h-3 w-3" /> {person.company}
                        </span>
                      )}
                      <span className="flex items-center gap-1">
                        <MapPin className="h-3 w-3" /> {person.region}
                      </span>
                    </div>
                  </div>
                  <div className="ml-3 shrink-0">
                    <ContactActionButtons
                      phone={person.phone}
                      email={person.email}
                      zoomLink={person.zoom_link}
                      teamsLink={person.teams_link}
                      whatsappNumber={person.whatsapp_number}
                      compact
                    />
                  </div>
                </div>
              ))}
              {filtered.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  <Users className="h-10 w-10 mx-auto mb-2 opacity-50" />
                  <p>{isDemoMode ? "No providers match your search" : "No providers listed yet. Be the first to opt in!"}</p>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}