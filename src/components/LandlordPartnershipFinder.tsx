import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { 
  Building2, 
  MapPin, 
  Search, 
  Heart, 
  Home, 
  Phone, 
  Mail, 
  DollarSign, 
  CheckCircle2, 
  Users,
  FileText,
  Star,
  Filter,
  Send
} from "lucide-react";

// Ohio Counties
const OHIO_COUNTIES = [
  "Adams", "Allen", "Ashland", "Ashtabula", "Athens", "Auglaize", "Belmont", "Brown",
  "Butler", "Carroll", "Champaign", "Clark", "Clermont", "Clinton", "Columbiana", "Coshocton",
  "Crawford", "Cuyahoga", "Darke", "Defiance", "Delaware", "Erie", "Fairfield", "Fayette",
  "Franklin", "Fulton", "Gallia", "Geauga", "Greene", "Guernsey", "Hamilton", "Hancock",
  "Hardin", "Harrison", "Henry", "Highland", "Hocking", "Holmes", "Huron", "Jackson",
  "Jefferson", "Knox", "Lake", "Lawrence", "Licking", "Logan", "Lorain", "Lucas",
  "Madison", "Mahoning", "Marion", "Medina", "Meigs", "Mercer", "Miami", "Monroe",
  "Montgomery", "Morgan", "Morrow", "Muskingum", "Noble", "Ottawa", "Paulding", "Perry",
  "Pickaway", "Pike", "Portage", "Preble", "Putnam", "Richland", "Ross", "Sandusky",
  "Scioto", "Seneca", "Shelby", "Stark", "Summit", "Trumbull", "Tuscarawas", "Union",
  "Van Wert", "Vinton", "Warren", "Washington", "Wayne", "Williams", "Wood", "Wyandot"
];

interface LandlordListing {
  id: string;
  name: string;
  type: "individual" | "property_management" | "housing_authority";
  county: string;
  city: string;
  propertyTypes: string[];
  availableUnits: number;
  acceptsHousingPrograms: boolean;
  programs: string[];
  contact: {
    phone?: string;
    email?: string;
  };
  amenities: string[];
  priceRange: string;
  rating: number;
  verified: boolean;
}

// Sample data for demonstration
const SAMPLE_LANDLORDS: LandlordListing[] = [
  {
    id: "1",
    name: "Franklin County Housing Collaborative",
    type: "housing_authority",
    county: "Franklin",
    city: "Columbus",
    propertyTypes: ["Apartment", "Single Family"],
    availableUnits: 12,
    acceptsHousingPrograms: true,
    programs: ["Bridges", "ILOH", "OHTF"],
    contact: { phone: "614-555-0100", email: "housing@fchc.org" },
    amenities: ["Accessible", "Transit Access", "On-site Support"],
    priceRange: "$800 - $1,200",
    rating: 4.8,
    verified: true
  },
  {
    id: "2",
    name: "Summit Youth Housing Partners",
    type: "property_management",
    county: "Summit",
    city: "Akron",
    propertyTypes: ["Apartment", "Shared Living"],
    availableUnits: 8,
    acceptsHousingPrograms: true,
    programs: ["Bridges", "ILOH"],
    contact: { phone: "330-555-0200", email: "info@syhp.org" },
    amenities: ["Accessible", "Furnished Options", "Community Room"],
    priceRange: "$650 - $950",
    rating: 4.5,
    verified: true
  },
  {
    id: "3",
    name: "Cuyahoga Supportive Living",
    type: "property_management",
    county: "Cuyahoga",
    city: "Cleveland",
    propertyTypes: ["Apartment", "Studio"],
    availableUnits: 15,
    acceptsHousingPrograms: true,
    programs: ["ILOH", "OHTF", "PASSPORT"],
    contact: { phone: "216-555-0300", email: "leasing@csliving.com" },
    amenities: ["Accessible", "24/7 Security", "Laundry"],
    priceRange: "$700 - $1,100",
    rating: 4.6,
    verified: true
  },
  {
    id: "4",
    name: "Hamilton Youth Transition Properties",
    type: "individual",
    county: "Hamilton",
    city: "Cincinnati",
    propertyTypes: ["Single Family", "Duplex"],
    availableUnits: 4,
    acceptsHousingPrograms: true,
    programs: ["Bridges", "OHTF"],
    contact: { email: "hytp@gmail.com" },
    amenities: ["Yard", "Parking", "Pet Friendly"],
    priceRange: "$900 - $1,400",
    rating: 4.3,
    verified: false
  },
  {
    id: "5",
    name: "Montgomery Inclusive Housing",
    type: "property_management",
    county: "Montgomery",
    city: "Dayton",
    propertyTypes: ["Apartment", "Townhouse"],
    availableUnits: 6,
    acceptsHousingPrograms: true,
    programs: ["Bridges", "ILOH", "PASSPORT"],
    contact: { phone: "937-555-0400", email: "info@mihome.org" },
    amenities: ["Accessible", "Transit Access", "Utilities Included"],
    priceRange: "$600 - $900",
    rating: 4.7,
    verified: true
  }
];

export function LandlordPartnershipFinder() {
  const [selectedCounty, setSelectedCounty] = useState<string>("");
  const [selectedPrograms, setSelectedPrograms] = useState<string[]>([]);
  const [propertyType, setPropertyType] = useState<string>("");
  const [searchResults, setSearchResults] = useState<LandlordListing[]>([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [showRegisterForm, setShowRegisterForm] = useState(false);
  
  // Registration form state
  const [registerData, setRegisterData] = useState({
    landlordName: "",
    county: "",
    city: "",
    propertyTypes: [] as string[],
    programs: [] as string[],
    phone: "",
    email: "",
    notes: ""
  });

  const programs = ["Bridges", "ILOH", "OHTF", "PASSPORT", "DODD Residential"];
  const propertyTypes = ["Apartment", "Single Family", "Duplex", "Townhouse", "Shared Living", "Studio"];

  const handleSearch = () => {
    let results = [...SAMPLE_LANDLORDS];
    
    if (selectedCounty) {
      results = results.filter(l => l.county === selectedCounty);
    }
    
    if (selectedPrograms.length > 0) {
      results = results.filter(l => 
        selectedPrograms.some(p => l.programs.includes(p))
      );
    }
    
    if (propertyType) {
      results = results.filter(l => l.propertyTypes.includes(propertyType));
    }
    
    setSearchResults(results);
    setHasSearched(true);
    
    if (results.length === 0) {
      toast.info("No landlords found matching your criteria. Try broadening your search or register a new landlord.");
    }
  };

  const handleRegisterSubmit = () => {
    if (!registerData.landlordName || !registerData.county || !registerData.email) {
      toast.error("Please fill in required fields");
      return;
    }
    
    toast.success("Landlord registration submitted! We'll review and add them to the directory.");
    setShowRegisterForm(false);
    setRegisterData({
      landlordName: "",
      county: "",
      city: "",
      propertyTypes: [],
      programs: [],
      phone: "",
      email: "",
      notes: ""
    });
  };

  const toggleProgram = (program: string) => {
    setSelectedPrograms(prev => 
      prev.includes(program) 
        ? prev.filter(p => p !== program)
        : [...prev, program]
    );
  };

  const toggleRegisterProgram = (program: string) => {
    setRegisterData(prev => ({
      ...prev,
      programs: prev.programs.includes(program)
        ? prev.programs.filter(p => p !== program)
        : [...prev.programs, program]
    }));
  };

  const toggleRegisterPropertyType = (type: string) => {
    setRegisterData(prev => ({
      ...prev,
      propertyTypes: prev.propertyTypes.includes(type)
        ? prev.propertyTypes.filter(t => t !== type)
        : [...prev.propertyTypes, type]
    }));
  };

  return (
    <Card className="border-heart/30 bg-gradient-to-br from-heart/5 to-background">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Building2 className="h-5 w-5 text-heart" />
          Landlord Partnership Finder
        </CardTitle>
        <CardDescription>
          Connect with property owners who accept youth housing programs in Ohio counties
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="search">
          <TabsList className="grid w-full grid-cols-2 mb-6">
            <TabsTrigger value="search">Search Landlords</TabsTrigger>
            <TabsTrigger value="register">Register Landlord</TabsTrigger>
          </TabsList>

          <TabsContent value="search" className="space-y-6">
            {/* Search Filters */}
            <div className="grid md:grid-cols-3 gap-4 p-4 bg-muted/50 rounded-lg border">
              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  County
                </Label>
                <Select value={selectedCounty} onValueChange={setSelectedCounty}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select county" />
                  </SelectTrigger>
                  <SelectContent className="max-h-60">
                    <SelectItem value="">All Counties</SelectItem>
                    {OHIO_COUNTIES.map(county => (
                      <SelectItem key={county} value={county}>{county}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <Home className="h-4 w-4 text-muted-foreground" />
                  Property Type
                </Label>
                <Select value={propertyType} onValueChange={setPropertyType}>
                  <SelectTrigger>
                    <SelectValue placeholder="Any type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">Any Type</SelectItem>
                    {propertyTypes.map(type => (
                      <SelectItem key={type} value={type}>{type}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-end">
                <Button onClick={handleSearch} className="w-full gap-2">
                  <Search className="h-4 w-4" />
                  Search
                </Button>
              </div>
            </div>

            {/* Program Filters */}
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-muted-foreground" />
                Filter by Programs Accepted
              </Label>
              <div className="flex flex-wrap gap-2">
                {programs.map(program => (
                  <Button
                    key={program}
                    variant={selectedPrograms.includes(program) ? "default" : "outline"}
                    size="sm"
                    onClick={() => toggleProgram(program)}
                  >
                    {program}
                  </Button>
                ))}
              </div>
            </div>

            {/* Results */}
            {hasSearched && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold">
                    {searchResults.length} Landlord{searchResults.length !== 1 ? "s" : ""} Found
                  </h3>
                </div>

                {searchResults.length > 0 ? (
                  <div className="grid gap-4">
                    {searchResults.map(landlord => (
                      <Card key={landlord.id} className="overflow-hidden">
                        <CardContent className="p-4">
                          <div className="flex flex-col md:flex-row md:items-start gap-4">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <h4 className="font-semibold text-lg">{landlord.name}</h4>
                                {landlord.verified && (
                                  <Badge variant="secondary" className="text-xs bg-[hsl(var(--traffic-green))]/10 text-[hsl(var(--traffic-green))]">
                                    <CheckCircle2 className="h-3 w-3 mr-1" />
                                    Verified
                                  </Badge>
                                )}
                              </div>
                              
                              <div className="flex items-center gap-4 text-sm text-muted-foreground mb-3">
                                <span className="flex items-center gap-1">
                                  <MapPin className="h-4 w-4" />
                                  {landlord.city}, {landlord.county} County
                                </span>
                                <span className="flex items-center gap-1">
                                  <Users className="h-4 w-4" />
                                  {landlord.availableUnits} units available
                                </span>
                                <span className="flex items-center gap-1">
                                  <Star className="h-4 w-4 text-amber-500" />
                                  {landlord.rating}
                                </span>
                              </div>

                              <div className="flex flex-wrap gap-2 mb-3">
                                {landlord.programs.map(program => (
                                  <Badge key={program} variant="outline" className="text-xs">
                                    {program}
                                  </Badge>
                                ))}
                              </div>

                              <div className="flex flex-wrap gap-2 mb-3">
                                {landlord.amenities.map(amenity => (
                                  <span key={amenity} className="text-xs bg-muted px-2 py-1 rounded">
                                    {amenity}
                                  </span>
                                ))}
                              </div>

                              <div className="flex items-center gap-2 text-sm">
                                <DollarSign className="h-4 w-4 text-[hsl(var(--traffic-green))]" />
                                <span className="font-medium">{landlord.priceRange}/month</span>
                              </div>
                            </div>

                            <div className="flex flex-col gap-2 min-w-[140px]">
                              {landlord.contact.phone && (
                                <Button variant="outline" size="sm" className="gap-2" asChild>
                                  <a href={`tel:${landlord.contact.phone}`}>
                                    <Phone className="h-4 w-4" />
                                    Call
                                  </a>
                                </Button>
                              )}
                              {landlord.contact.email && (
                                <Button variant="outline" size="sm" className="gap-2" asChild>
                                  <a href={`mailto:${landlord.contact.email}`}>
                                    <Mail className="h-4 w-4" />
                                    Email
                                  </a>
                                </Button>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <Card className="p-8 text-center">
                    <Building2 className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                    <p className="text-muted-foreground mb-4">
                      No landlords found matching your criteria.
                    </p>
                    <Button variant="outline" onClick={() => setShowRegisterForm(true)}>
                      Register a Landlord Partner
                    </Button>
                  </Card>
                )}
              </div>
            )}

            {!hasSearched && (
              <div className="text-center py-8">
                <Building2 className="h-16 w-16 mx-auto text-muted-foreground/50 mb-4" />
                <p className="text-muted-foreground">
                  Use the filters above to search for landlords who partner with youth housing programs.
                </p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="register" className="space-y-6">
            <div className="p-4 bg-heart/5 border border-heart/20 rounded-lg mb-6">
              <h4 className="font-semibold text-heart mb-2">Register a Landlord Partner</h4>
              <p className="text-sm text-muted-foreground">
                Know a landlord who accepts youth housing programs? Register them to help other providers find housing partnerships.
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Landlord/Company Name *</Label>
                <Input 
                  placeholder="Property owner or company name"
                  value={registerData.landlordName}
                  onChange={e => setRegisterData(prev => ({ ...prev, landlordName: e.target.value }))}
                />
              </div>

              <div className="space-y-2">
                <Label>County *</Label>
                <Select 
                  value={registerData.county} 
                  onValueChange={v => setRegisterData(prev => ({ ...prev, county: v }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select county" />
                  </SelectTrigger>
                  <SelectContent className="max-h-60">
                    {OHIO_COUNTIES.map(county => (
                      <SelectItem key={county} value={county}>{county}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>City</Label>
                <Input 
                  placeholder="City"
                  value={registerData.city}
                  onChange={e => setRegisterData(prev => ({ ...prev, city: e.target.value }))}
                />
              </div>

              <div className="space-y-2">
                <Label>Email *</Label>
                <Input 
                  type="email"
                  placeholder="Contact email"
                  value={registerData.email}
                  onChange={e => setRegisterData(prev => ({ ...prev, email: e.target.value }))}
                />
              </div>

              <div className="space-y-2">
                <Label>Phone</Label>
                <Input 
                  type="tel"
                  placeholder="Contact phone"
                  value={registerData.phone}
                  onChange={e => setRegisterData(prev => ({ ...prev, phone: e.target.value }))}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Property Types</Label>
              <div className="flex flex-wrap gap-2">
                {propertyTypes.map(type => (
                  <Button
                    key={type}
                    variant={registerData.propertyTypes.includes(type) ? "default" : "outline"}
                    size="sm"
                    onClick={() => toggleRegisterPropertyType(type)}
                  >
                    {type}
                  </Button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label>Programs Accepted</Label>
              <div className="flex flex-wrap gap-2">
                {programs.map(program => (
                  <Button
                    key={program}
                    variant={registerData.programs.includes(program) ? "default" : "outline"}
                    size="sm"
                    onClick={() => toggleRegisterProgram(program)}
                  >
                    {program}
                  </Button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label>Additional Notes</Label>
              <Textarea 
                placeholder="Any additional information about this landlord partnership..."
                value={registerData.notes}
                onChange={e => setRegisterData(prev => ({ ...prev, notes: e.target.value }))}
                rows={3}
              />
            </div>

            <Button onClick={handleRegisterSubmit} className="w-full gap-2">
              <Send className="h-4 w-4" />
              Submit Landlord Registration
            </Button>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
