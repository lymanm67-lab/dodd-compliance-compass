import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  GitCompare, 
  Plus, 
  X, 
  Phone, 
  Globe, 
  MapPin, 
  Users,
  ExternalLink,
  Check,
  Minus
} from "lucide-react";

interface CountyBoard {
  name: string;
  county: string;
  region: string;
  phone?: string;
  website?: string;
  services?: string[];
}

interface CountyBoardComparisonProps {
  countyBoards: CountyBoard[];
  onContactClick?: (board: CountyBoard) => void;
}

export function CountyBoardComparison({ countyBoards, onContactClick }: CountyBoardComparisonProps) {
  const [selectedBoards, setSelectedBoards] = useState<CountyBoard[]>([]);
  const [selectValue, setSelectValue] = useState("");

  const allServices = Array.from(new Set(
    countyBoards.flatMap(b => b.services || [])
  )).sort();

  const handleAddBoard = (county: string) => {
    const board = countyBoards.find(b => b.county === county);
    if (board && selectedBoards.length < 4 && !selectedBoards.find(b => b.county === county)) {
      setSelectedBoards([...selectedBoards, board]);
    }
    setSelectValue("");
  };

  const handleRemoveBoard = (county: string) => {
    setSelectedBoards(selectedBoards.filter(b => b.county !== county));
  };

  const availableBoards = countyBoards.filter(
    b => !selectedBoards.find(s => s.county === b.county)
  );

  return (
    <div className="space-y-6">
      {/* Board Selection */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <GitCompare className="h-5 w-5 text-primary" />
            Compare County Boards
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3 items-center">
            {selectedBoards.map(board => (
              <Badge 
                key={board.county} 
                variant="secondary" 
                className="gap-2 py-2 px-3 text-sm"
              >
                {board.county} County
                <button 
                  onClick={() => handleRemoveBoard(board.county)}
                  className="hover:text-destructive"
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            ))}
            
            {selectedBoards.length < 4 && (
              <Select value={selectValue} onValueChange={handleAddBoard}>
                <SelectTrigger className="w-[200px]">
                  <Plus className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Add county..." />
                </SelectTrigger>
                <SelectContent>
                  <ScrollArea className="h-[300px]">
                    {availableBoards.map(board => (
                      <SelectItem key={board.county} value={board.county}>
                        {board.county} County
                      </SelectItem>
                    ))}
                  </ScrollArea>
                </SelectContent>
              </Select>
            )}
          </div>
          
          {selectedBoards.length === 0 && (
            <p className="text-sm text-muted-foreground mt-4">
              Select up to 4 county boards to compare their services, contact information, and resources.
            </p>
          )}
        </CardContent>
      </Card>

      {/* Comparison Table */}
      {selectedBoards.length > 0 && (
        <Card>
          <CardContent className="pt-6">
            <ScrollArea className="w-full">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[200px] sticky left-0 bg-background">Feature</TableHead>
                    {selectedBoards.map(board => (
                      <TableHead key={board.county} className="min-w-[180px] text-center">
                        <div className="font-semibold">{board.county}</div>
                        <Badge variant="outline" className="mt-1 text-xs">
                          {board.region}
                        </Badge>
                      </TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {/* Contact Info Row */}
                  <TableRow>
                    <TableCell className="font-medium sticky left-0 bg-background">
                      <div className="flex items-center gap-2">
                        <Phone className="h-4 w-4 text-muted-foreground" />
                        Phone
                      </div>
                    </TableCell>
                    {selectedBoards.map(board => (
                      <TableCell key={board.county} className="text-center">
                        {board.phone ? (
                          <a href={`tel:${board.phone}`} className="text-primary hover:underline text-sm">
                            {board.phone}
                          </a>
                        ) : (
                          <Minus className="h-4 w-4 mx-auto text-muted-foreground" />
                        )}
                      </TableCell>
                    ))}
                  </TableRow>

                  {/* Website Row */}
                  <TableRow>
                    <TableCell className="font-medium sticky left-0 bg-background">
                      <div className="flex items-center gap-2">
                        <Globe className="h-4 w-4 text-muted-foreground" />
                        Website
                      </div>
                    </TableCell>
                    {selectedBoards.map(board => (
                      <TableCell key={board.county} className="text-center">
                        {board.website ? (
                          <a 
                            href={board.website} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-primary hover:underline text-sm"
                          >
                            Visit <ExternalLink className="h-3 w-3" />
                          </a>
                        ) : (
                          <Minus className="h-4 w-4 mx-auto text-muted-foreground" />
                        )}
                      </TableCell>
                    ))}
                  </TableRow>

                  {/* Region Row */}
                  <TableRow>
                    <TableCell className="font-medium sticky left-0 bg-background">
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-muted-foreground" />
                        Region
                      </div>
                    </TableCell>
                    {selectedBoards.map(board => (
                      <TableCell key={board.county} className="text-center">
                        <Badge variant="secondary">{board.region}</Badge>
                      </TableCell>
                    ))}
                  </TableRow>

                  {/* Services Header */}
                  <TableRow className="bg-muted/50">
                    <TableCell colSpan={selectedBoards.length + 1} className="font-semibold">
                      <div className="flex items-center gap-2">
                        <Users className="h-4 w-4" />
                        Available Services
                      </div>
                    </TableCell>
                  </TableRow>

                  {/* Service Rows */}
                  {allServices.map(service => (
                    <TableRow key={service}>
                      <TableCell className="sticky left-0 bg-background text-sm">
                        {service}
                      </TableCell>
                      {selectedBoards.map(board => {
                        const hasService = board.services?.includes(service);
                        return (
                          <TableCell key={board.county} className="text-center">
                            {hasService ? (
                              <Check className="h-5 w-5 mx-auto text-green-500" />
                            ) : (
                              <Minus className="h-4 w-4 mx-auto text-muted-foreground/50" />
                            )}
                          </TableCell>
                        );
                      })}
                    </TableRow>
                  ))}

                  {/* Actions Row */}
                  <TableRow>
                    <TableCell className="font-medium sticky left-0 bg-background">
                      Actions
                    </TableCell>
                    {selectedBoards.map(board => (
                      <TableCell key={board.county} className="text-center">
                        <div className="flex flex-col gap-2">
                          {onContactClick && (
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => onContactClick(board)}
                            >
                              Contact
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    ))}
                  </TableRow>
                </TableBody>
              </Table>
            </ScrollArea>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
