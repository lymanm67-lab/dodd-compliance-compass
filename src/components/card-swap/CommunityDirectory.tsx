import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { ContactActionButtons } from "./ContactActionButtons";
import {
  Search, Users, Building2, MapPin, Briefcase, Globe,
} from "lucide-react";

// Demo directory data — Ohio I/DD agency owners
const DEMO_DIRECTORY = [
  { id: "d1", name: "Sarah Mitchell", title: "Executive Director", company: "Buckeye Care Services LLC", region: "Central Ohio", providerType: "Group Home", phone: "(614) 555-0147", email: "sarah@buckeyecare.example.com", zoomLink: "https://zoom.us/j/demo1", teamsLink: null, whatsappNumber: null, isFocusUser: true },
  { id: "d2", name: "Michael Thompson", title: "Program Director", company: "Ohio Valley Residential", region: "Southeast Ohio", providerType: "ICF", phone: "(740) 555-0234", email: "mthompson@ohiovalley.example.com", zoomLink: null, teamsLink: "https://teams.microsoft.com/l/meetup-join/demo2", whatsappNumber: null, isFocusUser: true },
  { id: "d3", name: "Jennifer Rodriguez", title: "QA Manager", company: "Summit DD", region: "Northeast Ohio", providerType: "Agency", phone: "(330) 555-0189", email: "jrodriguez@summitdd.example.org", zoomLink: null, teamsLink: null, whatsappNumber: "+13305550189", isFocusUser: true },
  { id: "d4", name: "David Chen", title: "CEO", company: "Heartland Home Health", region: "Southwest Ohio", providerType: "Home Health", phone: "(513) 555-0456", email: "dchen@heartlandhh.example.com", zoomLink: "https://zoom.us/j/demo4", teamsLink: "https://teams.microsoft.com/l/meetup-join/demo4", whatsappNumber: "+15135550456", isFocusUser: false },
  { id: "d5", name: "Amanda Foster", title: "SSA Supervisor", company: "Franklin County Board of DD", region: "Central Ohio", providerType: "County Board", phone: "(614) 555-0321", email: "afoster@fcbdd.example.org", zoomLink: null, teamsLink: null, whatsappNumber: null, isFocusUser: true },
  { id: "d6", name: "Patricia Brown", title: "Shared Living Coordinator", company: "Community First Services", region: "Northwest Ohio", providerType: "Shared Living", phone: "(419) 555-0345", email: "pbrown@communityfirst.example.com", zoomLink: null, teamsLink: null, whatsappNumber: "+14195550345", isFocusUser: true },
  { id: "d7", name: "James Wilson", title: "Operations Manager", company: "Midwest Adult Day Services", region: "Northeast Ohio", providerType: "Adult Day", phone: "(216) 555-0678", email: "jwilson@midwestads.example.com", zoomLink: "https://zoom.us/j/demo7", teamsLink: null, whatsappNumber: null, isFocusUser: true },
  { id: "d8", name: "Maria Santos", title: "Owner / Administrator", company: "Santos NEMT Solutions", region: "Central Ohio", providerType: "Medical Transport", phone: "(614) 555-0890", email: "maria@santosnemt.example.com", zoomLink: null, teamsLink: null, whatsappNumber: "+16145550890", isFocusUser: false },
  { id: "d9", name: "Robert Williams", title: "Training Coordinator", company: "DODD Training Academy", region: "Statewide", providerType: "Training", phone: "(614) 555-0567", email: "rwilliams@dodd.example.gov", zoomLink: null, teamsLink: "https://teams.microsoft.com/l/meetup-join/demo9", whatsappNumber: null, isFocusUser: true },
  { id: "d10", name: "Lisa Martinez", title: "Billing Manager", company: "CareSource Ohio", region: "Southwest Ohio", providerType: "MCO", phone: "(937) 555-0789", email: "lmartinez@caresource.example.com", zoomLink: null, teamsLink: null, whatsappNumber: null, isFocusUser: false },
];

const REGIONS = ["All Regions", "Central Ohio", "Northeast Ohio", "Southeast Ohio", "Southwest Ohio", "Northwest Ohio", "Statewide"];

export function CommunityDirectory() {
  const [search, setSearch] = useState("");
  const [regionFilter, setRegionFilter] = useState("All Regions");

  const filtered = DEMO_DIRECTORY.filter(p => {
    const matchSearch = !search ||
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.company.toLowerCase().includes(search.toLowerCase()) ||
      p.providerType.toLowerCase().includes(search.toLowerCase());
    const matchRegion = regionFilter === "All Regions" || p.region === regionFilter;
    return matchSearch && matchRegion;
  });

  return (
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

        {/* Directory list */}
        <div className="space-y-3">
          {filtered.map(person => (
            <div
              key={person.id}
              className="flex items-start justify-between p-4 rounded-lg border bg-card hover:bg-accent/5 transition-colors"
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-medium">{person.name}</h3>
                  {person.isFocusUser && (
                    <Badge variant="secondary" className="text-[10px]">FocusOS User</Badge>
                  )}
                  <Badge variant="outline" className="text-[10px]">{person.providerType}</Badge>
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
                  zoomLink={person.zoomLink}
                  teamsLink={person.teamsLink}
                  whatsappNumber={person.whatsappNumber}
                  compact
                />
              </div>
            </div>
          ))}
          {filtered.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              <Users className="h-10 w-10 mx-auto mb-2 opacity-50" />
              <p>No providers match your search</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
