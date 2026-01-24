import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { MapPin, Phone, Globe, ExternalLink, Mail } from "lucide-react";

interface CountyBoard {
  name: string;
  county: string;
  region: string;
  phone?: string;
  website?: string;
}

interface OhioCountyMapProps {
  countyBoards: CountyBoard[];
  onContactClick?: (board: CountyBoard) => void;
}

// Ohio county coordinates for the interactive map (simplified grid representation)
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
  "Northwest": "bg-blue-500/80 hover:bg-blue-500",
  "Northeast": "bg-emerald-500/80 hover:bg-emerald-500",
  "Central": "bg-amber-500/80 hover:bg-amber-500",
  "Southwest": "bg-rose-500/80 hover:bg-rose-500",
  "Southeast": "bg-purple-500/80 hover:bg-purple-500",
  "Eastern": "bg-cyan-500/80 hover:bg-cyan-500",
  "Southern": "bg-orange-500/80 hover:bg-orange-500",
  "Western": "bg-pink-500/80 hover:bg-pink-500",
  "North Central": "bg-teal-500/80 hover:bg-teal-500",
};

export function OhioCountyMap({ countyBoards, onContactClick }: OhioCountyMapProps) {
  const [selectedCounty, setSelectedCounty] = useState<CountyBoard | null>(null);
  const [hoveredCounty, setHoveredCounty] = useState<string | null>(null);

  const boardsByCounty = useMemo(() => {
    const map: Record<string, CountyBoard> = {};
    countyBoards.forEach(board => {
      map[board.county] = board;
    });
    return map;
  }, [countyBoards]);

  const maxRow = 10;
  const maxCol = 10;

  return (
    <div className="space-y-4">
      {/* Legend */}
      <div className="flex flex-wrap gap-2 justify-center">
        {Object.entries(regionColors).map(([region, color]) => (
          <Badge key={region} variant="outline" className="gap-1">
            <div className={`w-3 h-3 rounded ${color.split(' ')[0]}`} />
            {region}
          </Badge>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Map Grid */}
        <Card className="lg:col-span-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center gap-2">
              <MapPin className="h-5 w-5 text-primary" />
              Interactive Ohio County Map
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="relative overflow-auto">
              <div 
                className="grid gap-1 p-2" 
                style={{ 
                  gridTemplateColumns: `repeat(${maxCol}, minmax(60px, 1fr))`,
                  gridTemplateRows: `repeat(${maxRow}, minmax(40px, 1fr))`
                }}
              >
                {Object.entries(countyPositions).map(([county, pos]) => {
                  const board = boardsByCounty[county];
                  const colorClass = board ? regionColors[board.region] || "bg-gray-400" : "bg-gray-300";
                  const isSelected = selectedCounty?.county === county;
                  const isHovered = hoveredCounty === county;
                  
                  return (
                    <button
                      key={county}
                      onClick={() => board && setSelectedCounty(board)}
                      onMouseEnter={() => setHoveredCounty(county)}
                      onMouseLeave={() => setHoveredCounty(null)}
                      className={`
                        ${colorClass}
                        ${isSelected ? 'ring-2 ring-primary ring-offset-2' : ''}
                        ${isHovered ? 'scale-110 z-10' : ''}
                        rounded text-[10px] font-medium text-white p-1 
                        transition-all duration-200 cursor-pointer
                        flex items-center justify-center text-center
                        shadow-sm hover:shadow-md
                      `}
                      style={{
                        gridRow: Math.floor(pos.row) + 1,
                        gridColumn: Math.floor(pos.col) + 1
                      }}
                      title={board?.name || county}
                    >
                      {county.slice(0, 6)}
                    </button>
                  );
                })}
              </div>
            </div>
            <p className="text-xs text-muted-foreground text-center mt-2">
              Click any county to view details • Hover for name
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
              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold text-lg">{selectedCounty.county} County</h3>
                  <p className="text-sm text-muted-foreground">{selectedCounty.name}</p>
                  <Badge className="mt-2" variant="secondary">{selectedCounty.region} Region</Badge>
                </div>

                <div className="space-y-2">
                  {selectedCounty.phone && (
                    <a 
                      href={`tel:${selectedCounty.phone}`}
                      className="flex items-center gap-2 text-sm hover:text-primary"
                    >
                      <Phone className="h-4 w-4" />
                      {selectedCounty.phone}
                    </a>
                  )}
                  {selectedCounty.website && (
                    <a 
                      href={selectedCounty.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 text-sm text-primary hover:underline"
                    >
                      <Globe className="h-4 w-4" />
                      Visit Website
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>

                <div className="flex gap-2 pt-2">
                  {onContactClick && (
                    <Button 
                      size="sm" 
                      onClick={() => onContactClick(selectedCounty)}
                      className="flex-1 gap-2"
                    >
                      <Mail className="h-4 w-4" />
                      Contact
                    </Button>
                  )}
                  {selectedCounty.website && (
                    <Button size="sm" variant="outline" asChild className="flex-1">
                      <a href={selectedCounty.website} target="_blank" rel="noopener noreferrer">
                        Website
                      </a>
                    </Button>
                  )}
                </div>
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <MapPin className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p>Click a county on the map to view details</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
