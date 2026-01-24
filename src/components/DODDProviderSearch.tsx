import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Map, 
  ExternalLink, 
  Search, 
  MapPin, 
  Building2,
  Info,
  Maximize2,
  AlertCircle
} from "lucide-react";

export function DODDProviderSearch() {
  const [isFullscreen, setIsFullscreen] = useState(false);
  
  const mapUrl = "https://maps.ohio.gov/portal/apps/webappviewer/index.html?id=050ef877890c4161994749af358a2c47";

  return (
    <div className="space-y-6">
      {/* Info Card */}
      <Card className="bg-primary/5 border-primary/20">
        <CardContent className="pt-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
              <Map className="h-6 w-6 text-primary" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-lg mb-1">Ohio DODD Provider Search Map</h3>
              <p className="text-sm text-muted-foreground mb-3">
                Use the official Ohio GIS mapping tool to search for certified DODD providers by location, 
                service type, and availability. This interactive map provides real-time data from the 
                Ohio Department of Developmental Disabilities.
              </p>
              <div className="flex flex-wrap gap-2">
                <Badge variant="secondary" className="gap-1">
                  <MapPin className="h-3 w-3" />
                  Location-Based Search
                </Badge>
                <Badge variant="secondary" className="gap-1">
                  <Building2 className="h-3 w-3" />
                  Provider Directory
                </Badge>
                <Badge variant="secondary" className="gap-1">
                  <Search className="h-3 w-3" />
                  Service Filtering
                </Badge>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Map Tabs */}
      <Tabs defaultValue="embedded" className="w-full">
        <div className="flex items-center justify-between mb-4">
          <TabsList>
            <TabsTrigger value="embedded" className="gap-2">
              <Map className="h-4 w-4" />
              Interactive Map
            </TabsTrigger>
            <TabsTrigger value="instructions" className="gap-2">
              <Info className="h-4 w-4" />
              How to Use
            </TabsTrigger>
          </TabsList>
          
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsFullscreen(!isFullscreen)}
              className="gap-2"
            >
              <Maximize2 className="h-4 w-4" />
              {isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
            </Button>
            <Button asChild size="sm" className="gap-2">
              <a href={mapUrl} target="_blank" rel="noopener noreferrer">
                Open in New Tab
                <ExternalLink className="h-4 w-4" />
              </a>
            </Button>
          </div>
        </div>

        <TabsContent value="embedded">
          <Card className={isFullscreen ? "fixed inset-4 z-50" : ""}>
            <CardContent className="p-0">
              <div className={`relative ${isFullscreen ? "h-full" : "h-[600px]"} rounded-lg overflow-hidden`}>
                <iframe
                  src={mapUrl}
                  className="w-full h-full border-0"
                  title="Ohio DODD Provider Search Map"
                  loading="lazy"
                  allow="geolocation"
                />
                {/* Overlay for loading state */}
                <div className="absolute inset-0 bg-background/80 flex items-center justify-center pointer-events-none opacity-0 transition-opacity">
                  <div className="text-center">
                    <Map className="h-12 w-12 mx-auto text-primary animate-pulse mb-2" />
                    <p className="text-sm text-muted-foreground">Loading map...</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
          
          {isFullscreen && (
            <div className="fixed top-6 right-6 z-[51]">
              <Button
                onClick={() => setIsFullscreen(false)}
                variant="secondary"
                size="sm"
              >
                Exit Fullscreen
              </Button>
            </div>
          )}
        </TabsContent>

        <TabsContent value="instructions">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Info className="h-5 w-5 text-primary" />
                How to Use the DODD Provider Search Map
              </CardTitle>
              <CardDescription>
                Follow these steps to find certified providers in your area
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="flex gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center flex-shrink-0 text-sm font-semibold">
                      1
                    </div>
                    <div>
                      <h4 className="font-medium">Search by Location</h4>
                      <p className="text-sm text-muted-foreground">
                        Use the search bar to enter an address, city, or county name. The map will zoom to that location.
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center flex-shrink-0 text-sm font-semibold">
                      2
                    </div>
                    <div>
                      <h4 className="font-medium">Filter by Service Type</h4>
                      <p className="text-sm text-muted-foreground">
                        Use the layer controls to filter providers by the services they offer (residential, day services, employment, etc.).
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center flex-shrink-0 text-sm font-semibold">
                      3
                    </div>
                    <div>
                      <h4 className="font-medium">View Provider Details</h4>
                      <p className="text-sm text-muted-foreground">
                        Click on any provider marker to see their contact information, services offered, and certification status.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center flex-shrink-0 text-sm font-semibold">
                      4
                    </div>
                    <div>
                      <h4 className="font-medium">Use Your Location</h4>
                      <p className="text-sm text-muted-foreground">
                        Allow location access to find providers near your current location automatically.
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center flex-shrink-0 text-sm font-semibold">
                      5
                    </div>
                    <div>
                      <h4 className="font-medium">Print or Share</h4>
                      <p className="text-sm text-muted-foreground">
                        Use the map tools to print provider lists or share specific locations with others.
                      </p>
                    </div>
                  </div>

                  <Card className="bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800">
                    <CardContent className="pt-4">
                      <div className="flex gap-2">
                        <AlertCircle className="h-5 w-5 text-amber-600 flex-shrink-0" />
                        <div className="text-sm">
                          <p className="font-medium text-amber-800 dark:text-amber-200">Important Note</p>
                          <p className="text-amber-700 dark:text-amber-300">
                            Provider data is updated regularly by DODD. Always verify current certification status before contracting with a provider.
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Quick Links */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="hover:border-primary/50 transition-colors">
          <CardContent className="pt-4 text-center">
            <a 
              href="https://dodd.ohio.gov/providers-and-agencies/provider-certification"
              target="_blank"
              rel="noopener noreferrer"
              className="block"
            >
              <Building2 className="h-8 w-8 mx-auto text-primary mb-2" />
              <p className="text-sm font-medium">Provider Certification</p>
              <p className="text-xs text-muted-foreground">Requirements & Process</p>
            </a>
          </CardContent>
        </Card>

        <Card className="hover:border-primary/50 transition-colors">
          <CardContent className="pt-4 text-center">
            <a 
              href="https://dodd.ohio.gov/waivers"
              target="_blank"
              rel="noopener noreferrer"
              className="block"
            >
              <Search className="h-8 w-8 mx-auto text-primary mb-2" />
              <p className="text-sm font-medium">Waiver Services</p>
              <p className="text-xs text-muted-foreground">Available Programs</p>
            </a>
          </CardContent>
        </Card>

        <Card className="hover:border-primary/50 transition-colors">
          <CardContent className="pt-4 text-center">
            <a 
              href="https://dodd.ohio.gov/county-boards"
              target="_blank"
              rel="noopener noreferrer"
              className="block"
            >
              <MapPin className="h-8 w-8 mx-auto text-primary mb-2" />
              <p className="text-sm font-medium">County Boards</p>
              <p className="text-xs text-muted-foreground">Local Resources</p>
            </a>
          </CardContent>
        </Card>

        <Card className="hover:border-primary/50 transition-colors">
          <CardContent className="pt-4 text-center">
            <a 
              href={mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="block"
            >
              <Map className="h-8 w-8 mx-auto text-primary mb-2" />
              <p className="text-sm font-medium">Full Screen Map</p>
              <p className="text-xs text-muted-foreground">Open in New Tab</p>
            </a>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
