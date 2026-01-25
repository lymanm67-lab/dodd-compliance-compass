import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  MapPin, 
  Phone, 
  Globe, 
  ExternalLink, 
  Mail,
  Home,
  Users,
  Building2,
  Heart,
  CheckCircle2,
  Info
} from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface YouthProgram {
  name: string;
  available: boolean;
  providers: number;
}

interface CountyYouthData {
  county: string;
  region: string;
  programs: YouthProgram[];
  contacts: {
    pcsa?: string;
    countyBoard?: string;
    housingAuthority?: string;
  };
  providers: number;
  youthServed: number;
}

// Sample data for Ohio counties with youth housing programs
const COUNTY_YOUTH_DATA: CountyYouthData[] = [
  {
    county: "Cuyahoga",
    region: "Northeast",
    programs: [
      { name: "Bridges", available: true, providers: 8 },
      { name: "ILOH", available: true, providers: 5 },
      { name: "OHTF", available: true, providers: 3 },
      { name: "PASSPORT", available: true, providers: 4 }
    ],
    contacts: {
      pcsa: "216-443-7345",
      countyBoard: "216-241-8230",
      housingAuthority: "216-348-5000"
    },
    providers: 12,
    youthServed: 245
  },
  {
    county: "Franklin",
    region: "Central",
    programs: [
      { name: "Bridges", available: true, providers: 10 },
      { name: "ILOH", available: true, providers: 7 },
      { name: "OHTF", available: true, providers: 5 },
      { name: "PASSPORT", available: true, providers: 6 }
    ],
    contacts: {
      pcsa: "614-229-7000",
      countyBoard: "614-475-6440",
      housingAuthority: "614-421-6000"
    },
    providers: 15,
    youthServed: 312
  },
  {
    county: "Hamilton",
    region: "Southwest",
    programs: [
      { name: "Bridges", available: true, providers: 6 },
      { name: "ILOH", available: true, providers: 4 },
      { name: "OHTF", available: true, providers: 2 },
      { name: "PASSPORT", available: true, providers: 3 }
    ],
    contacts: {
      pcsa: "513-632-6366",
      countyBoard: "513-794-3300",
      housingAuthority: "513-977-5800"
    },
    providers: 10,
    youthServed: 198
  },
  {
    county: "Summit",
    region: "Northeast",
    programs: [
      { name: "Bridges", available: true, providers: 5 },
      { name: "ILOH", available: true, providers: 3 },
      { name: "OHTF", available: true, providers: 2 },
      { name: "PASSPORT", available: true, providers: 2 }
    ],
    contacts: {
      pcsa: "330-379-9094",
      countyBoard: "330-634-8000",
      housingAuthority: "330-376-9711"
    },
    providers: 8,
    youthServed: 156
  },
  {
    county: "Montgomery",
    region: "Southwest",
    programs: [
      { name: "Bridges", available: true, providers: 4 },
      { name: "ILOH", available: true, providers: 3 },
      { name: "OHTF", available: true, providers: 2 },
      { name: "PASSPORT", available: true, providers: 2 }
    ],
    contacts: {
      pcsa: "937-224-5437",
      countyBoard: "937-837-9200",
      housingAuthority: "937-910-7500"
    },
    providers: 7,
    youthServed: 134
  },
  {
    county: "Lucas",
    region: "Northwest",
    programs: [
      { name: "Bridges", available: true, providers: 4 },
      { name: "ILOH", available: true, providers: 2 },
      { name: "OHTF", available: true, providers: 2 },
      { name: "PASSPORT", available: true, providers: 2 }
    ],
    contacts: {
      pcsa: "419-213-2500",
      countyBoard: "419-380-4000",
      housingAuthority: "419-259-9400"
    },
    providers: 6,
    youthServed: 112
  },
  {
    county: "Stark",
    region: "Northeast",
    programs: [
      { name: "Bridges", available: true, providers: 3 },
      { name: "ILOH", available: true, providers: 2 },
      { name: "OHTF", available: false, providers: 0 },
      { name: "PASSPORT", available: true, providers: 2 }
    ],
    contacts: {
      pcsa: "330-451-8200",
      countyBoard: "330-477-5200",
      housingAuthority: "330-456-5551"
    },
    providers: 5,
    youthServed: 89
  },
  {
    county: "Butler",
    region: "Southwest",
    programs: [
      { name: "Bridges", available: true, providers: 2 },
      { name: "ILOH", available: true, providers: 2 },
      { name: "OHTF", available: false, providers: 0 },
      { name: "PASSPORT", available: true, providers: 1 }
    ],
    contacts: {
      pcsa: "513-887-5430",
      countyBoard: "513-785-2401",
      housingAuthority: "513-863-0096"
    },
    providers: 4,
    youthServed: 67
  },
  {
    county: "Lorain",
    region: "Northeast",
    programs: [
      { name: "Bridges", available: true, providers: 2 },
      { name: "ILOH", available: true, providers: 1 },
      { name: "OHTF", available: true, providers: 1 },
      { name: "PASSPORT", available: true, providers: 1 }
    ],
    contacts: {
      pcsa: "440-329-5340",
      countyBoard: "440-284-5720"
    },
    providers: 4,
    youthServed: 56
  },
  {
    county: "Mahoning",
    region: "Northeast",
    programs: [
      { name: "Bridges", available: true, providers: 2 },
      { name: "ILOH", available: true, providers: 1 },
      { name: "OHTF", available: false, providers: 0 },
      { name: "PASSPORT", available: true, providers: 1 }
    ],
    contacts: {
      pcsa: "330-941-8888",
      countyBoard: "330-746-3569"
    },
    providers: 3,
    youthServed: 45
  },
  {
    county: "Lake",
    region: "Northeast",
    programs: [
      { name: "Bridges", available: true, providers: 1 },
      { name: "ILOH", available: true, providers: 1 },
      { name: "OHTF", available: false, providers: 0 },
      { name: "PASSPORT", available: true, providers: 1 }
    ],
    contacts: {
      pcsa: "440-350-4000",
      countyBoard: "440-350-5000"
    },
    providers: 2,
    youthServed: 32
  },
  {
    county: "Trumbull",
    region: "Northeast",
    programs: [
      { name: "Bridges", available: true, providers: 1 },
      { name: "ILOH", available: true, providers: 1 },
      { name: "OHTF", available: false, providers: 0 },
      { name: "PASSPORT", available: false, providers: 0 }
    ],
    contacts: {
      pcsa: "330-675-2673",
      countyBoard: "330-675-2508"
    },
    providers: 2,
    youthServed: 28
  }
];

// Ohio county positions for the map grid
const countyPositions: Record<string, { row: number; col: number }> = {
  "Williams": { row: 0, col: 0 }, "Fulton": { row: 0, col: 1 }, "Lucas": { row: 0, col: 2 }, 
  "Ottawa": { row: 0, col: 3 }, "Erie": { row: 0, col: 4 }, "Lorain": { row: 0, col: 5 },
  "Cuyahoga": { row: 0, col: 6 }, "Lake": { row: 0, col: 7 }, "Geauga": { row: 0, col: 8 }, "Ashtabula": { row: 0, col: 9 },
  
  "Defiance": { row: 1, col: 0 }, "Henry": { row: 1, col: 1 }, "Wood": { row: 1, col: 2 },
  "Sandusky": { row: 1, col: 3 }, "Huron": { row: 1, col: 4 }, "Medina": { row: 1, col: 5 },
  "Summit": { row: 1, col: 6 }, "Portage": { row: 1, col: 7 }, "Trumbull": { row: 1, col: 8 },
  
  "Paulding": { row: 2, col: 0 }, "Putnam": { row: 2, col: 1 }, "Hancock": { row: 2, col: 2 },
  "Seneca": { row: 2, col: 3 }, "Crawford": { row: 2, col: 4 }, "Richland": { row: 2, col: 5 },
  "Ashland": { row: 2, col: 5.5 }, "Wayne": { row: 2, col: 6 }, "Stark": { row: 2, col: 7 },
  "Mahoning": { row: 2, col: 8 }, "Columbiana": { row: 2, col: 9 },
  
  "Van Wert": { row: 3, col: 0 }, "Allen": { row: 3, col: 1 }, "Hardin": { row: 3, col: 2 },
  "Wyandot": { row: 3, col: 3 }, "Marion": { row: 3, col: 4 }, "Morrow": { row: 3, col: 5 },
  "Knox": { row: 3, col: 6 }, "Holmes": { row: 3, col: 6.5 }, "Tuscarawas": { row: 3, col: 7 },
  "Carroll": { row: 3, col: 8 }, "Jefferson": { row: 3, col: 9 },
  
  "Mercer": { row: 4, col: 0 }, "Auglaize": { row: 4, col: 1 }, "Logan": { row: 4, col: 2 },
  "Union": { row: 4, col: 3 }, "Delaware": { row: 4, col: 4 }, "Licking": { row: 4, col: 5 },
  "Coshocton": { row: 4, col: 6 }, "Harrison": { row: 4, col: 7 }, "Guernsey": { row: 4, col: 8 },
  "Belmont": { row: 4, col: 9 },
  
  "Darke": { row: 5, col: 0 }, "Shelby": { row: 5, col: 1 }, "Champaign": { row: 5, col: 2 },
  "Franklin": { row: 5, col: 4 }, "Fairfield": { row: 5, col: 5 }, "Perry": { row: 5, col: 6 },
  "Muskingum": { row: 5, col: 7 }, "Noble": { row: 5, col: 8 }, "Monroe": { row: 5, col: 9 },
  
  "Preble": { row: 6, col: 0 }, "Montgomery": { row: 6, col: 1 }, "Miami": { row: 6, col: 1.5 },
  "Clark": { row: 6, col: 2 }, "Madison": { row: 6, col: 3 }, "Pickaway": { row: 6, col: 4 },
  "Hocking": { row: 6, col: 5 }, "Morgan": { row: 6, col: 6 }, "Washington": { row: 6, col: 8 },
  
  "Butler": { row: 7, col: 0 }, "Warren": { row: 7, col: 1 }, "Greene": { row: 7, col: 2 },
  "Fayette": { row: 7, col: 3 }, "Ross": { row: 7, col: 4 }, "Vinton": { row: 7, col: 5 },
  "Athens": { row: 7, col: 6 }, "Meigs": { row: 7, col: 7 },
  
  "Hamilton": { row: 8, col: 0 }, "Clermont": { row: 8, col: 1 }, "Clinton": { row: 8, col: 2 },
  "Highland": { row: 8, col: 3 }, "Pike": { row: 8, col: 4 }, "Jackson": { row: 8, col: 5 },
  "Gallia": { row: 8, col: 6 },
  
  "Brown": { row: 9, col: 1 }, "Adams": { row: 9, col: 2 }, "Scioto": { row: 9, col: 4 },
  "Lawrence": { row: 9, col: 5 },
};

const regionColors: Record<string, string> = {
  "Northwest": "bg-blue-500",
  "Northeast": "bg-emerald-500",
  "Central": "bg-amber-500",
  "Southwest": "bg-rose-500",
  "Southeast": "bg-purple-500",
};

const programColors: Record<string, string> = {
  "Bridges": "bg-pink-500",
  "ILOH": "bg-blue-500",
  "OHTF": "bg-green-500",
  "PASSPORT": "bg-orange-500",
};

export function YouthHousingCountyMap() {
  const [selectedCounty, setSelectedCounty] = useState<CountyYouthData | null>(null);
  const [hoveredCounty, setHoveredCounty] = useState<string | null>(null);
  const [filterProgram, setFilterProgram] = useState<string>("all");
  const [filterRegion, setFilterRegion] = useState<string>("all");

  const dataByCounty = useMemo(() => {
    const map: Record<string, CountyYouthData> = {};
    COUNTY_YOUTH_DATA.forEach(data => {
      map[data.county] = data;
    });
    return map;
  }, []);

  const filteredData = useMemo(() => {
    return COUNTY_YOUTH_DATA.filter(county => {
      if (filterRegion !== "all" && county.region !== filterRegion) return false;
      if (filterProgram !== "all") {
        const program = county.programs.find(p => p.name === filterProgram);
        if (!program?.available) return false;
      }
      return true;
    });
  }, [filterProgram, filterRegion]);

  const regions = [...new Set(COUNTY_YOUTH_DATA.map(c => c.region))];
  const programs = ["Bridges", "ILOH", "OHTF", "PASSPORT"];

  const getCountyColor = (county: string) => {
    const data = dataByCounty[county];
    if (!data) return "bg-gray-200";
    
    if (filterProgram !== "all") {
      const program = data.programs.find(p => p.name === filterProgram);
      return program?.available ? programColors[filterProgram] : "bg-gray-300";
    }
    
    const availableCount = data.programs.filter(p => p.available).length;
    if (availableCount === 4) return "bg-emerald-500";
    if (availableCount >= 2) return "bg-amber-500";
    if (availableCount >= 1) return "bg-orange-500";
    return "bg-gray-300";
  };

  const totalStats = useMemo(() => ({
    counties: filteredData.length,
    providers: filteredData.reduce((sum, c) => sum + c.providers, 0),
    youthServed: filteredData.reduce((sum, c) => sum + c.youthServed, 0)
  }), [filteredData]);

  return (
    <TooltipProvider>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className="text-xl font-semibold flex items-center gap-2">
              <MapPin className="h-5 w-5 text-primary" />
              Ohio Youth Housing Map
            </h3>
            <p className="text-sm text-muted-foreground">
              Interactive map showing youth housing program availability by county
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <select 
              value={filterRegion}
              onChange={(e) => setFilterRegion(e.target.value)}
              className="text-sm border rounded-md px-3 py-1.5 bg-background"
            >
              <option value="all">All Regions</option>
              {regions.map(r => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
            <select 
              value={filterProgram}
              onChange={(e) => setFilterProgram(e.target.value)}
              className="text-sm border rounded-md px-3 py-1.5 bg-background"
            >
              <option value="all">All Programs</option>
              {programs.map(p => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-3 gap-4">
          <Card className="bg-primary/5 border-primary/20">
            <CardContent className="pt-4 text-center">
              <div className="text-2xl font-bold text-primary">{totalStats.counties}</div>
              <div className="text-xs text-muted-foreground">Active Counties</div>
            </CardContent>
          </Card>
          <Card className="bg-emerald-500/10 border-emerald-500/20">
            <CardContent className="pt-4 text-center">
              <div className="text-2xl font-bold text-emerald-600">{totalStats.providers}</div>
              <div className="text-xs text-muted-foreground">Total Providers</div>
            </CardContent>
          </Card>
          <Card className="bg-heart/10 border-heart/20">
            <CardContent className="pt-4 text-center">
              <div className="text-2xl font-bold text-heart">{totalStats.youthServed.toLocaleString()}</div>
              <div className="text-xs text-muted-foreground">Youth Served</div>
            </CardContent>
          </Card>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap gap-3 justify-center p-3 rounded-lg bg-muted/50">
          <div className="flex items-center gap-1 text-xs">
            <div className="w-3 h-3 rounded bg-emerald-500" />
            <span>4 Programs</span>
          </div>
          <div className="flex items-center gap-1 text-xs">
            <div className="w-3 h-3 rounded bg-amber-500" />
            <span>2-3 Programs</span>
          </div>
          <div className="flex items-center gap-1 text-xs">
            <div className="w-3 h-3 rounded bg-orange-500" />
            <span>1 Program</span>
          </div>
          <div className="flex items-center gap-1 text-xs">
            <div className="w-3 h-3 rounded bg-gray-300" />
            <span>No Data</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Map Grid */}
          <Card className="lg:col-span-2">
            <CardContent className="p-4">
              <div className="relative overflow-auto">
                <div 
                  className="grid gap-1 p-2" 
                  style={{ 
                    gridTemplateColumns: `repeat(10, minmax(50px, 1fr))`,
                    gridTemplateRows: `repeat(10, minmax(35px, 1fr))`
                  }}
                >
                  {Object.entries(countyPositions).map(([county, pos]) => {
                    const data = dataByCounty[county];
                    const colorClass = getCountyColor(county);
                    const isSelected = selectedCounty?.county === county;
                    const isHovered = hoveredCounty === county;
                    const isFiltered = filterRegion !== "all" && data?.region !== filterRegion;
                    
                    return (
                      <Tooltip key={county}>
                        <TooltipTrigger asChild>
                          <button
                            onClick={() => data && setSelectedCounty(data)}
                            onMouseEnter={() => setHoveredCounty(county)}
                            onMouseLeave={() => setHoveredCounty(null)}
                            className={`
                              ${colorClass}
                              ${isSelected ? 'ring-2 ring-primary ring-offset-2' : ''}
                              ${isHovered ? 'scale-110 z-10' : ''}
                              ${isFiltered ? 'opacity-30' : ''}
                              rounded text-[9px] font-medium text-white p-0.5 
                              transition-all duration-200 cursor-pointer
                              flex items-center justify-center text-center
                              shadow-sm hover:shadow-md
                            `}
                            style={{
                              gridRow: Math.floor(pos.row) + 1,
                              gridColumn: Math.floor(pos.col) + 1
                            }}
                          >
                            {county.slice(0, 5)}
                          </button>
                        </TooltipTrigger>
                        <TooltipContent side="top" className="max-w-xs">
                          <div className="text-sm">
                            <p className="font-semibold">{county} County</p>
                            {data ? (
                              <>
                                <p className="text-xs text-muted-foreground">{data.region} Region</p>
                                <p className="text-xs">{data.providers} providers • {data.youthServed} youth served</p>
                                <div className="flex gap-1 mt-1">
                                  {data.programs.filter(p => p.available).map(p => (
                                    <Badge key={p.name} variant="secondary" className="text-[10px] px-1">
                                      {p.name}
                                    </Badge>
                                  ))}
                                </div>
                              </>
                            ) : (
                              <p className="text-xs text-muted-foreground">No youth housing data available</p>
                            )}
                          </div>
                        </TooltipContent>
                      </Tooltip>
                    );
                  })}
                </div>
              </div>
              <p className="text-xs text-muted-foreground text-center mt-2">
                Click any county to view program details and contacts
              </p>
            </CardContent>
          </Card>

          {/* Selected County Details */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">County Details</CardTitle>
            </CardHeader>
            <CardContent>
              {selectedCounty ? (
                <ScrollArea className="h-[350px] pr-4">
                  <div className="space-y-4">
                    <div>
                      <h3 className="font-semibold text-lg flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-primary" />
                        {selectedCounty.county} County
                      </h3>
                      <Badge variant="secondary" className="mt-1">{selectedCounty.region} Region</Badge>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-center">
                      <div className="p-2 rounded-lg bg-primary/10">
                        <div className="font-bold text-primary">{selectedCounty.providers}</div>
                        <div className="text-xs text-muted-foreground">Providers</div>
                      </div>
                      <div className="p-2 rounded-lg bg-heart/10">
                        <div className="font-bold text-heart">{selectedCounty.youthServed}</div>
                        <div className="text-xs text-muted-foreground">Youth Served</div>
                      </div>
                    </div>

                    <div>
                      <h4 className="font-medium text-sm mb-2 flex items-center gap-2">
                        <Home className="h-4 w-4" />
                        Available Programs
                      </h4>
                      <div className="space-y-2">
                        {selectedCounty.programs.map(program => (
                          <div key={program.name} className="flex items-center justify-between text-sm p-2 rounded-lg bg-muted/50">
                            <div className="flex items-center gap-2">
                              {program.available ? (
                                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                              ) : (
                                <Info className="h-4 w-4 text-muted-foreground" />
                              )}
                              <span className={program.available ? "" : "text-muted-foreground"}>
                                {program.name}
                              </span>
                            </div>
                            {program.available && (
                              <Badge variant="outline" className="text-xs">
                                {program.providers} providers
                              </Badge>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h4 className="font-medium text-sm mb-2 flex items-center gap-2">
                        <Phone className="h-4 w-4" />
                        Key Contacts
                      </h4>
                      <div className="space-y-2 text-sm">
                        {selectedCounty.contacts.pcsa && (
                          <div className="flex items-center justify-between">
                            <span className="text-muted-foreground">PCSA (Children Services)</span>
                            <a href={`tel:${selectedCounty.contacts.pcsa}`} className="text-primary hover:underline">
                              {selectedCounty.contacts.pcsa}
                            </a>
                          </div>
                        )}
                        {selectedCounty.contacts.countyBoard && (
                          <div className="flex items-center justify-between">
                            <span className="text-muted-foreground">County Board DD</span>
                            <a href={`tel:${selectedCounty.contacts.countyBoard}`} className="text-primary hover:underline">
                              {selectedCounty.contacts.countyBoard}
                            </a>
                          </div>
                        )}
                        {selectedCounty.contacts.housingAuthority && (
                          <div className="flex items-center justify-between">
                            <span className="text-muted-foreground">Housing Authority</span>
                            <a href={`tel:${selectedCounty.contacts.housingAuthority}`} className="text-primary hover:underline">
                              {selectedCounty.contacts.housingAuthority}
                            </a>
                          </div>
                        )}
                      </div>
                    </div>

                    <Button size="sm" variant="outline" className="w-full gap-2">
                      <Mail className="h-4 w-4" />
                      Contact for Referrals
                    </Button>
                  </div>
                </ScrollArea>
              ) : (
                <div className="text-center py-12 text-muted-foreground">
                  <MapPin className="h-10 w-10 mx-auto mb-3 opacity-50" />
                  <p className="text-sm">Click a county on the map</p>
                  <p className="text-xs">to view youth housing details</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Program Quick Reference */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {programs.map(program => {
            const countiesWithProgram = COUNTY_YOUTH_DATA.filter(
              c => c.programs.find(p => p.name === program)?.available
            ).length;
            const providersCount = COUNTY_YOUTH_DATA.reduce((sum, c) => {
              const p = c.programs.find(p => p.name === program);
              return sum + (p?.providers || 0);
            }, 0);

            return (
              <Card key={program} className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setFilterProgram(program)}>
                <CardContent className="pt-4">
                  <div className="flex items-center gap-2 mb-2">
                    <div className={`w-3 h-3 rounded ${programColors[program]}`} />
                    <span className="font-medium text-sm">{program}</span>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {countiesWithProgram} counties • {providersCount} providers
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </TooltipProvider>
  );
}
