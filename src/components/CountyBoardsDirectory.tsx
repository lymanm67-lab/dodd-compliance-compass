import { useState, useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { IframeLinkViewer } from "@/components/IframeLinkViewer";
import { 
  Search, 
  MapPin, 
  Phone, 
  Globe, 
  Building2, 
  RefreshCw,
  Mail,
  Users,
  Filter,
  Map,
  GitCompare,
  Star,
  Heart,
  Trash2,
  Lock,
  Sparkles,
  ChevronDown
} from "lucide-react";
import { useFavoriteCountyBoards } from "@/hooks/useFavoriteCountyBoards";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useSubscription } from "@/hooks/useSubscription";
import { Link } from "react-router-dom";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CountyBoardContactForm } from "./CountyBoardContactForm";
import { OhioCountyMap } from "./OhioCountyMap";
import { CountyBoardComparison } from "./CountyBoardComparison";
import { DODDProviderSearch } from "./DODDProviderSearch";

interface CountyBoard {
  name: string;
  county: string;
  region: string;
  address?: string;
  phone?: string;
  website?: string;
  email?: string;
  services?: string[];
}

// Curated list of Ohio County Boards of DD
const ohioCountyBoards: CountyBoard[] = [
  { name: "Adams County Board of DD", county: "Adams", region: "Southern", phone: "(937) 544-5765", website: "https://www.adamscountyohiodd.org", services: ["Early Intervention", "Adult Services", "Family Support"] },
  { name: "Allen County Board of DD", county: "Allen", region: "Northwest", phone: "(419) 221-1385", website: "https://www.acbdd.org", services: ["Early Intervention", "School Age", "Adult Services"] },
  { name: "Ashland County Board of DD", county: "Ashland", region: "Northeast", phone: "(419) 289-0470", website: "https://www.ashlanddd.org", services: ["Early Intervention", "SSA Services", "Provider Support"] },
  { name: "Ashtabula County Board of DD", county: "Ashtabula", region: "Northeast", phone: "(440) 998-3117", website: "https://www.ashtabuladd.org", services: ["Early Intervention", "Adult Services", "Employment"] },
  { name: "Athens County Board of DD", county: "Athens", region: "Southeast", phone: "(740) 594-3539", website: "https://www.athenscbdd.org", services: ["Early Intervention", "Family Support", "Adult Services"] },
  { name: "Auglaize County Board of DD", county: "Auglaize", region: "Northwest", phone: "(419) 738-3565", website: "https://auglaizedd.org", services: ["Early Intervention", "SSA Services", "Waiver Admin"] },
  { name: "Belmont County Board of DD", county: "Belmont", region: "Eastern", phone: "(740) 695-0407", website: "https://www.belmontdd.org", services: ["Early Intervention", "Adult Services", "Transportation"] },
  { name: "Brown County Board of DD", county: "Brown", region: "Southern", phone: "(937) 378-6038", website: "https://browncountydd.org", services: ["Early Intervention", "Family Support", "Adult Services"] },
  { name: "Butler County Board of DD", county: "Butler", region: "Southwest", phone: "(513) 785-1000", website: "https://bcbdd.org", services: ["Early Intervention", "School Age", "Adult Services", "Employment"] },
  { name: "Carroll County Board of DD", county: "Carroll", region: "Eastern", phone: "(330) 627-5525", website: "https://carrollcountydd.org", services: ["Early Intervention", "SSA Services", "Family Support"] },
  { name: "Champaign County Board of DD", county: "Champaign", region: "Central", phone: "(937) 653-4208", website: "https://champaigndd.org", services: ["Early Intervention", "Adult Services", "Residential"] },
  { name: "Clark County Board of DD", county: "Clark", region: "Central", phone: "(937) 328-6200", website: "https://clarkdd.org", services: ["Early Intervention", "School Age", "Adult Services", "Employment"] },
  { name: "Clermont County Board of DD", county: "Clermont", region: "Southwest", phone: "(513) 732-7000", website: "https://clermontdd.org", services: ["Early Intervention", "Adult Services", "Employment", "Transportation"] },
  { name: "Clinton County Board of DD", county: "Clinton", region: "Southwest", phone: "(937) 382-7519", website: "https://clintondd.org", services: ["Early Intervention", "Family Support", "Adult Services"] },
  { name: "Columbiana County Board of DD", county: "Columbiana", region: "Eastern", phone: "(330) 424-0624", website: "https://columbianacbdd.org", services: ["Early Intervention", "SSA Services", "Adult Services"] },
  { name: "Coshocton County Board of DD", county: "Coshocton", region: "Eastern", phone: "(740) 622-1265", website: "https://coshoctondd.org", services: ["Early Intervention", "Adult Services", "Transportation"] },
  { name: "Crawford County Board of DD", county: "Crawford", region: "North Central", phone: "(419) 562-5221", website: "https://crawforddd.org", services: ["Early Intervention", "SSA Services", "Family Support"] },
  { name: "Cuyahoga County Board of DD", county: "Cuyahoga", region: "Northeast", phone: "(216) 241-8230", website: "https://cuyahogabdd.org", services: ["Early Intervention", "School Age", "Adult Services", "Employment", "Transportation"] },
  { name: "Darke County Board of DD", county: "Darke", region: "Western", phone: "(937) 548-4412", website: "https://darkedd.org", services: ["Early Intervention", "Adult Services", "Family Support"] },
  { name: "Defiance County Board of DD", county: "Defiance", region: "Northwest", phone: "(419) 782-6621", website: "https://defiancecbdd.org", services: ["Early Intervention", "SSA Services", "Adult Services"] },
  { name: "Delaware County Board of DD", county: "Delaware", region: "Central", phone: "(740) 362-3703", website: "https://dcbdd.org", services: ["Early Intervention", "School Age", "Adult Services", "Employment"] },
  { name: "Erie County Board of DD", county: "Erie", region: "North Central", phone: "(419) 626-0208", website: "https://eriecbdd.org", services: ["Early Intervention", "Adult Services", "Employment"] },
  { name: "Fairfield County Board of DD", county: "Fairfield", region: "Central", phone: "(740) 653-2927", website: "https://fairfielddd.org", services: ["Early Intervention", "School Age", "Adult Services", "Employment"] },
  { name: "Fayette County Board of DD", county: "Fayette", region: "Southwest", phone: "(740) 335-0965", website: "https://fayettedd.org", services: ["Early Intervention", "Family Support", "Adult Services"] },
  { name: "Franklin County Board of DD", county: "Franklin", region: "Central", phone: "(614) 475-6440", website: "https://fcbdd.org", services: ["Early Intervention", "School Age", "Adult Services", "Employment", "Transportation"] },
  { name: "Fulton County Board of DD", county: "Fulton", region: "Northwest", phone: "(419) 337-4575", website: "https://fultondd.org", services: ["Early Intervention", "SSA Services", "Adult Services"] },
  { name: "Gallia County Board of DD", county: "Gallia", region: "Southern", phone: "(740) 446-1726", website: "https://galliadd.org", services: ["Early Intervention", "Family Support", "Adult Services"] },
  { name: "Geauga County Board of DD", county: "Geauga", region: "Northeast", phone: "(440) 729-9406", website: "https://geaugadd.org", services: ["Early Intervention", "Adult Services", "Employment"] },
  { name: "Greene County Board of DD", county: "Greene", region: "Southwest", phone: "(937) 562-6500", website: "https://greenedd.org", services: ["Early Intervention", "School Age", "Adult Services", "Employment"] },
  { name: "Guernsey County Board of DD", county: "Guernsey", region: "Eastern", phone: "(740) 439-3906", website: "https://guernseydd.org", services: ["Early Intervention", "Adult Services", "Family Support"] },
  { name: "Hamilton County Board of DD", county: "Hamilton", region: "Southwest", phone: "(513) 794-3300", website: "https://hcddservices.org", services: ["Early Intervention", "School Age", "Adult Services", "Employment", "Transportation"] },
  { name: "Hancock County Board of DD", county: "Hancock", region: "Northwest", phone: "(419) 422-6387", website: "https://hancockdd.org", services: ["Early Intervention", "SSA Services", "Adult Services"] },
  { name: "Hardin County Board of DD", county: "Hardin", region: "Northwest", phone: "(419) 673-7272", website: "https://hardindd.org", services: ["Early Intervention", "Family Support", "Adult Services"] },
  { name: "Harrison County Board of DD", county: "Harrison", region: "Eastern", phone: "(740) 942-2175", website: "https://harrisoncbdd.org", services: ["Early Intervention", "SSA Services", "Family Support"] },
  { name: "Henry County Board of DD", county: "Henry", region: "Northwest", phone: "(419) 599-2892", website: "https://henrydd.org", services: ["Early Intervention", "Adult Services", "Family Support"] },
  { name: "Highland County Board of DD", county: "Highland", region: "Southern", phone: "(937) 393-4333", website: "https://highlanddd.org", services: ["Early Intervention", "Family Support", "Adult Services"] },
  { name: "Hocking County Board of DD", county: "Hocking", region: "Southeast", phone: "(740) 385-6805", website: "https://hockingdd.org", services: ["Early Intervention", "SSA Services", "Adult Services"] },
  { name: "Holmes County Board of DD", county: "Holmes", region: "Eastern", phone: "(330) 674-8045", website: "https://holmesdd.org", services: ["Early Intervention", "Family Support", "Adult Services"] },
  { name: "Huron County Board of DD", county: "Huron", region: "North Central", phone: "(419) 668-8840", website: "https://hurondd.org", services: ["Early Intervention", "Adult Services", "Employment"] },
  { name: "Jackson County Board of DD", county: "Jackson", region: "Southern", phone: "(740) 286-4283", website: "https://jacksondd.org", services: ["Early Intervention", "Family Support", "Adult Services"] },
  { name: "Jefferson County Board of DD", county: "Jefferson", region: "Eastern", phone: "(740) 264-1825", website: "https://jeffersoncdd.org", services: ["Early Intervention", "Adult Services", "Transportation"] },
  { name: "Knox County Board of DD", county: "Knox", region: "Central", phone: "(740) 393-3556", website: "https://knoxdd.org", services: ["Early Intervention", "SSA Services", "Adult Services"] },
  { name: "Lake County Board of DD", county: "Lake", region: "Northeast", phone: "(440) 350-5765", website: "https://lakebdd.org", services: ["Early Intervention", "School Age", "Adult Services", "Employment"] },
  { name: "Lawrence County Board of DD", county: "Lawrence", region: "Southern", phone: "(740) 532-7401", website: "https://lawrencedd.org", services: ["Early Intervention", "Family Support", "Adult Services"] },
  { name: "Licking County Board of DD", county: "Licking", region: "Central", phone: "(740) 349-6588", website: "https://lickingdd.org", services: ["Early Intervention", "School Age", "Adult Services", "Employment"] },
  { name: "Logan County Board of DD", county: "Logan", region: "Central", phone: "(937) 592-0015", website: "https://logandd.org", services: ["Early Intervention", "Adult Services", "Family Support"] },
  { name: "Lorain County Board of DD", county: "Lorain", region: "Northeast", phone: "(440) 284-2020", website: "https://murrayridgecenter.org", services: ["Early Intervention", "School Age", "Adult Services", "Employment"] },
  { name: "Lucas County Board of DD", county: "Lucas", region: "Northwest", phone: "(419) 380-4000", website: "https://lucasdd.org", services: ["Early Intervention", "School Age", "Adult Services", "Employment", "Transportation"] },
  { name: "Madison County Board of DD", county: "Madison", region: "Central", phone: "(740) 852-5500", website: "https://madisondd.org", services: ["Early Intervention", "SSA Services", "Adult Services"] },
  { name: "Mahoning County Board of DD", county: "Mahoning", region: "Northeast", phone: "(330) 746-3411", website: "https://mahoningdd.org", services: ["Early Intervention", "School Age", "Adult Services", "Employment"] },
  { name: "Marion County Board of DD", county: "Marion", region: "Central", phone: "(740) 387-6500", website: "https://marioncbdd.org", services: ["Early Intervention", "Adult Services", "Employment"] },
  { name: "Medina County Board of DD", county: "Medina", region: "Northeast", phone: "(330) 725-7751", website: "https://mcbdd.org", services: ["Early Intervention", "School Age", "Adult Services", "Employment"] },
  { name: "Meigs County Board of DD", county: "Meigs", region: "Southeast", phone: "(740) 992-6681", website: "https://meigsdd.org", services: ["Early Intervention", "Family Support", "Adult Services"] },
  { name: "Mercer County Board of DD", county: "Mercer", region: "Western", phone: "(419) 586-2369", website: "https://mercerdd.org", services: ["Early Intervention", "SSA Services", "Adult Services"] },
  { name: "Miami County Board of DD", county: "Miami", region: "Western", phone: "(937) 440-3000", website: "https://miamicountydd.org", services: ["Early Intervention", "School Age", "Adult Services", "Employment"] },
  { name: "Monroe County Board of DD", county: "Monroe", region: "Eastern", phone: "(740) 472-1685", website: "https://monroedd.org", services: ["Early Intervention", "Family Support", "Adult Services"] },
  { name: "Montgomery County Board of DD", county: "Montgomery", region: "Southwest", phone: "(937) 837-9200", website: "https://mcbdds.org", services: ["Early Intervention", "School Age", "Adult Services", "Employment", "Transportation"] },
  { name: "Morgan County Board of DD", county: "Morgan", region: "Southeast", phone: "(740) 962-3414", website: "https://morgancountydd.org", services: ["Early Intervention", "SSA Services", "Family Support"] },
  { name: "Morrow County Board of DD", county: "Morrow", region: "Central", phone: "(419) 946-3613", website: "https://morrowdd.org", services: ["Early Intervention", "Adult Services", "Family Support"] },
  { name: "Muskingum County Board of DD", county: "Muskingum", region: "Eastern", phone: "(740) 454-8200", website: "https://muskingumcountydd.org", services: ["Early Intervention", "School Age", "Adult Services", "Employment"] },
  { name: "Noble County Board of DD", county: "Noble", region: "Eastern", phone: "(740) 732-4397", website: "https://nobledd.org", services: ["Early Intervention", "Family Support", "Adult Services"] },
  { name: "Ottawa County Board of DD", county: "Ottawa", region: "North Central", phone: "(419) 898-0400", website: "https://ottawadd.org", services: ["Early Intervention", "SSA Services", "Adult Services"] },
  { name: "Paulding County Board of DD", county: "Paulding", region: "Northwest", phone: "(419) 399-4800", website: "https://pauldingdd.org", services: ["Early Intervention", "Adult Services", "Family Support"] },
  { name: "Perry County Board of DD", county: "Perry", region: "Southeast", phone: "(740) 743-1435", website: "https://perrycbdd.org", services: ["Early Intervention", "SSA Services", "Adult Services"] },
  { name: "Pickaway County Board of DD", county: "Pickaway", region: "Central", phone: "(740) 477-3452", website: "https://pickawaydd.org", services: ["Early Intervention", "Adult Services", "Employment"] },
  { name: "Pike County Board of DD", county: "Pike", region: "Southern", phone: "(740) 947-2327", website: "https://pikedd.org", services: ["Early Intervention", "Family Support", "Adult Services"] },
  { name: "Portage County Board of DD", county: "Portage", region: "Northeast", phone: "(330) 297-6046", website: "https://portagedd.org", services: ["Early Intervention", "School Age", "Adult Services", "Employment"] },
  { name: "Preble County Board of DD", county: "Preble", region: "Western", phone: "(937) 456-4712", website: "https://prebledd.org", services: ["Early Intervention", "SSA Services", "Adult Services"] },
  { name: "Putnam County Board of DD", county: "Putnam", region: "Northwest", phone: "(419) 523-5608", website: "https://putnamdd.org", services: ["Early Intervention", "Adult Services", "Family Support"] },
  { name: "Richland County Board of DD", county: "Richland", region: "North Central", phone: "(419) 774-4200", website: "https://richlanddd.org", services: ["Early Intervention", "School Age", "Adult Services", "Employment"] },
  { name: "Ross County Board of DD", county: "Ross", region: "Southern", phone: "(740) 773-3333", website: "https://rosscbdd.org", services: ["Early Intervention", "Adult Services", "Employment"] },
  { name: "Sandusky County Board of DD", county: "Sandusky", region: "North Central", phone: "(419) 334-2505", website: "https://sanduskyDD.org", services: ["Early Intervention", "SSA Services", "Adult Services"] },
  { name: "Scioto County Board of DD", county: "Scioto", region: "Southern", phone: "(740) 353-2251", website: "https://sciotodd.org", services: ["Early Intervention", "Adult Services", "Employment"] },
  { name: "Seneca County Board of DD", county: "Seneca", region: "North Central", phone: "(419) 447-8263", website: "https://senecadd.org", services: ["Early Intervention", "Adult Services", "Family Support"] },
  { name: "Shelby County Board of DD", county: "Shelby", region: "Western", phone: "(937) 497-8155", website: "https://shelbydd.org", services: ["Early Intervention", "SSA Services", "Adult Services"] },
  { name: "Stark County Board of DD", county: "Stark", region: "Northeast", phone: "(330) 477-5200", website: "https://starkdd.org", services: ["Early Intervention", "School Age", "Adult Services", "Employment", "Transportation"] },
  { name: "Summit County Board of DD", county: "Summit", region: "Northeast", phone: "(330) 634-8000", website: "https://summitdd.org", services: ["Early Intervention", "School Age", "Adult Services", "Employment", "Transportation"] },
  { name: "Trumbull County Board of DD", county: "Trumbull", region: "Northeast", phone: "(330) 675-2608", website: "https://trumbulldd.org", services: ["Early Intervention", "School Age", "Adult Services", "Employment"] },
  { name: "Tuscarawas County Board of DD", county: "Tuscarawas", region: "Eastern", phone: "(330) 308-7507", website: "https://tuscbdd.org", services: ["Early Intervention", "Adult Services", "Employment"] },
  { name: "Union County Board of DD", county: "Union", region: "Central", phone: "(937) 642-9700", website: "https://uniondd.org", services: ["Early Intervention", "SSA Services", "Adult Services"] },
  { name: "Van Wert County Board of DD", county: "Van Wert", region: "Northwest", phone: "(419) 238-5034", website: "https://vanwertdd.org", services: ["Early Intervention", "Adult Services", "Family Support"] },
  { name: "Vinton County Board of DD", county: "Vinton", region: "Southeast", phone: "(740) 596-5227", website: "https://vintondd.org", services: ["Early Intervention", "Family Support", "Adult Services"] },
  { name: "Warren County Board of DD", county: "Warren", region: "Southwest", phone: "(513) 695-2880", website: "https://warrencountydd.org", services: ["Early Intervention", "School Age", "Adult Services", "Employment"] },
  { name: "Washington County Board of DD", county: "Washington", region: "Southeast", phone: "(740) 373-3507", website: "https://washingtoncbdd.org", services: ["Early Intervention", "Adult Services", "Employment"] },
  { name: "Wayne County Board of DD", county: "Wayne", region: "Northeast", phone: "(330) 345-6946", website: "https://waynedd.org", services: ["Early Intervention", "School Age", "Adult Services", "Employment"] },
  { name: "Williams County Board of DD", county: "Williams", region: "Northwest", phone: "(419) 636-5765", website: "https://williamsdd.org", services: ["Early Intervention", "SSA Services", "Adult Services"] },
  { name: "Wood County Board of DD", county: "Wood", region: "Northwest", phone: "(419) 352-5115", website: "https://woodcountydd.org", services: ["Early Intervention", "School Age", "Adult Services", "Employment"] },
  { name: "Wyandot County Board of DD", county: "Wyandot", region: "North Central", phone: "(419) 294-4921", website: "https://wyandotdd.org", services: ["Early Intervention", "Family Support", "Adult Services"] },
];

const regions = ["All Regions", "Central", "Eastern", "North Central", "Northeast", "Northwest", "Southeast", "Southern", "Southwest", "Western"];
const serviceTypes = ["All Services", "Early Intervention", "School Age", "Adult Services", "Employment", "Transportation", "Family Support", "SSA Services", "Residential", "Waiver Admin", "Provider Support"];

export default function CountyBoardsDirectory() {
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedRegion, setSelectedRegion] = useState("All Regions");
  const [selectedService, setSelectedService] = useState("All Services");
  const [syncing, setSyncing] = useState(false);
  const [scrapedData, setScrapedData] = useState<any>(null);
  const [contactDialogOpen, setContactDialogOpen] = useState(false);
  const [selectedBoard, setSelectedBoard] = useState<CountyBoard | null>(null);
  const { favorites, toggleFavorite, isFavorite, clearFavorites, favoritesCount } = useFavoriteCountyBoards();
  const { hasFeatureAccess } = useSubscription();
  
  // Feature access checks
  const canUseFavorites = hasFeatureAccess("county_favorites");
  const canUseContactForms = hasFeatureAccess("county_contact_forms");
  const canUseComparison = hasFeatureAccess("county_comparison");

  const handleContactClick = (board: CountyBoard) => {
    if (!canUseContactForms) {
      toast({
        title: "Upgrade Required",
        description: "Contact forms require a Growth plan or higher.",
        variant: "destructive",
      });
      return;
    }
    setSelectedBoard(board);
    setContactDialogOpen(true);
  };

  const filteredBoards = useMemo(() => {
    return ohioCountyBoards.filter(board => {
      const matchesSearch = 
        board.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        board.county.toLowerCase().includes(searchTerm.toLowerCase()) ||
        board.region.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesRegion = selectedRegion === "All Regions" || board.region === selectedRegion;
      
      const matchesService = selectedService === "All Services" || 
        (board.services && board.services.includes(selectedService));
      
      return matchesSearch && matchesRegion && matchesService;
    });
  }, [searchTerm, selectedRegion, selectedService]);

  const favoriteBoards = useMemo(() => {
    return ohioCountyBoards.filter(board => favorites.includes(board.county));
  }, [favorites]);

  const handleToggleFavorite = (county: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (!canUseFavorites) {
      toast({
        title: "Upgrade Required",
        description: "Save favorites with a Growth plan or higher.",
        variant: "destructive",
      });
      return;
    }
    toggleFavorite(county);
    const isNowFavorite = !isFavorite(county);
    toast({
      title: isNowFavorite ? "Added to Favorites" : "Removed from Favorites",
      description: `${county} County has been ${isNowFavorite ? "added to" : "removed from"} your favorites.`,
    });
  };

  const handleSync = async () => {
    setSyncing(true);
    try {
      const { data, error } = await supabase.functions.invoke('scrape-county-boards');
      
      if (error) throw error;
      
      if (data?.success) {
        setScrapedData(data.data);
        toast({
          title: "Sync Complete",
          description: "Latest county board information retrieved from DODD",
        });
      } else {
        throw new Error(data?.error || "Failed to sync");
      }
    } catch (error) {
      console.error('Sync error:', error);
      toast({
        title: "Sync Notice",
        description: "Using cached county board data. Live sync may be restricted.",
        variant: "destructive",
      });
    } finally {
      setSyncing(false);
    }
  };

  const regionCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    ohioCountyBoards.forEach(board => {
      counts[board.region] = (counts[board.region] || 0) + 1;
    });
    return counts;
  }, []);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Building2 className="h-6 w-6 text-primary" />
            Ohio County Boards of DD Directory
          </h2>
          <p className="text-muted-foreground">
            Search and locate all 88 Ohio County Boards of Developmental Disabilities
          </p>
        </div>
        <Button 
          onClick={handleSync} 
          disabled={syncing}
          variant="outline"
          className="gap-2"
        >
          <RefreshCw className={`h-4 w-4 ${syncing ? 'animate-spin' : ''}`} />
          {syncing ? "Syncing..." : "Sync from DODD"}
        </Button>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="relative md:col-span-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by county, name, or region..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={selectedRegion} onValueChange={setSelectedRegion}>
              <SelectTrigger>
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Filter by region" />
              </SelectTrigger>
              <SelectContent>
                {regions.map(region => (
                  <SelectItem key={region} value={region}>
                    {region} {region !== "All Regions" && `(${regionCounts[region] || 0})`}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={selectedService} onValueChange={setSelectedService}>
              <SelectTrigger>
                <Users className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Filter by service" />
              </SelectTrigger>
              <SelectContent>
                {serviceTypes.map(service => (
                  <SelectItem key={service} value={service}>{service}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-4 text-center">
            <div className="text-3xl font-bold text-primary">{ohioCountyBoards.length}</div>
            <div className="text-sm text-muted-foreground">Total County Boards</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 text-center">
            <div className="text-3xl font-bold text-primary">{filteredBoards.length}</div>
            <div className="text-sm text-muted-foreground">Matching Results</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 text-center">
            <div className="text-3xl font-bold text-primary">{regions.length - 1}</div>
            <div className="text-sm text-muted-foreground">Regions</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 text-center">
            <div className="text-3xl font-bold text-primary">{serviceTypes.length - 1}</div>
            <div className="text-sm text-muted-foreground">Service Types</div>
          </CardContent>
        </Card>
      </div>

      {/* Results */}
      <Tabs defaultValue="grid" className="w-full">
        <TabsList className="mb-4 flex-wrap h-auto gap-1">
          <TabsTrigger value="grid">Grid View</TabsTrigger>
          <TabsTrigger value="list">List View</TabsTrigger>
          <TabsTrigger value="provider-search" className="gap-2">
            <Map className="h-4 w-4" />
            Provider Search
          </TabsTrigger>
          <TabsTrigger value="interactive-map" className="gap-2">
            <MapPin className="h-4 w-4" />
            County Map
          </TabsTrigger>
          <TabsTrigger value="map">By Region</TabsTrigger>
          <TabsTrigger value="favorites" className="gap-2">
            <Star className="h-4 w-4" />
            Favorites
            {!canUseFavorites && <Lock className="h-3 w-3 ml-1" />}
            {canUseFavorites && favoritesCount > 0 && (
              <Badge variant="secondary" className="ml-1 h-5 w-5 p-0 flex items-center justify-center text-xs">
                {favoritesCount}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="compare" className="gap-2">
            <GitCompare className="h-4 w-4" />
            Compare
            {!canUseComparison && <Lock className="h-3 w-3 ml-1" />}
          </TabsTrigger>
        </TabsList>

        {/* Favorites Tab - Requires Growth */}
        <TabsContent value="favorites">
          {!canUseFavorites ? (
            <Card className="p-8 text-center border-dashed border-2">
              <div className="mx-auto mb-4 p-3 rounded-full bg-primary/10 w-fit">
                <Lock className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Upgrade to Save Favorites</h3>
              <p className="text-muted-foreground mb-4 max-w-md mx-auto">
                Save your preferred county boards for quick access. Growth plan includes favorites, 
                contact forms, and more personalization features.
              </p>
              <Link to="/pricing">
                <Button className="gap-2">
                  <Sparkles className="h-4 w-4" />
                  Upgrade to Growth — $627/quarter
                </Button>
              </Link>
            </Card>
          ) : favoriteBoards.length === 0 ? (
            <Card className="p-8 text-center">
              <Star className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium mb-2">No Favorite County Boards Yet</h3>
              <p className="text-muted-foreground mb-4">
                Click the star icon on any county board to add it to your favorites for quick access.
              </p>
              <p className="text-sm text-muted-foreground">
                Browse the Grid View or List View to find and save your preferred county boards.
              </p>
            </Card>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">
                  {favoritesCount} favorite county board{favoritesCount !== 1 ? 's' : ''} saved
                </p>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => {
                    clearFavorites();
                    toast({
                      title: "Favorites Cleared",
                      description: "All favorite county boards have been removed.",
                    });
                  }}
                  className="gap-2 text-destructive hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                  Clear All
                </Button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {favoriteBoards.map((board, index) => (
                  <Card key={index} className="hover:shadow-lg transition-shadow border-primary/20">
                    <CardHeader className="pb-2">
                      <div className="flex items-start justify-between">
                        <CardTitle className="text-lg">{board.county} County</CardTitle>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-amber-500 hover:text-amber-600"
                            onClick={(e) => handleToggleFavorite(board.county, e)}
                          >
                            <Star className="h-5 w-5 fill-current" />
                          </Button>
                          <Badge variant="secondary">{board.region}</Badge>
                        </div>
                      </div>
                      <CardDescription>{board.name}</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {board.phone && (
                        <a 
                          href={`tel:${board.phone}`}
                          className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary"
                        >
                          <Phone className="h-4 w-4" />
                          {board.phone}
                        </a>
                      )}
                      {board.website && (
                        <IframeLinkViewer
                          url={board.website}
                          title={`${board.name} Website`}
                          description={`Official website for ${board.county} County Board of DD`}
                          buttonVariant="ghost"
                          buttonSize="sm"
                          buttonClassName="text-primary hover:underline p-0 h-auto"
                          triggerLabel="Visit Website"
                        />
                      )}
                      {board.services && (
                        <div className="flex flex-wrap gap-1 pt-2">
                          {board.services.slice(0, 3).map((service, i) => (
                            <Badge key={i} variant="outline" className="text-xs">
                              {service}
                            </Badge>
                          ))}
                          {board.services.length > 3 && (
                            <Badge variant="outline" className="text-xs">
                            +{board.services.length - 3} more
                            </Badge>
                          )}
                        </div>
                      )}
                      <Button 
                        size="sm" 
                        variant="outline" 
                        className="w-full mt-2 gap-2"
                        onClick={() => handleContactClick(board)}
                      >
                        <Mail className="h-4 w-4" />
                        Contact
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </TabsContent>

        {/* Provider Search Tab - FREE */}
        <TabsContent value="provider-search">
          <DODDProviderSearch />
        </TabsContent>

        {/* Interactive County Map Tab - FREE */}
        <TabsContent value="interactive-map">
          <OhioCountyMap 
            countyBoards={ohioCountyBoards} 
            onContactClick={handleContactClick}
          />
        </TabsContent>

        {/* Comparison Tab - Requires Professional */}
        <TabsContent value="compare">
          {!canUseComparison ? (
            <Card className="p-8 text-center border-dashed border-2">
              <div className="mx-auto mb-4 p-3 rounded-full bg-primary/10 w-fit">
                <Lock className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Upgrade to Compare County Boards</h3>
              <p className="text-muted-foreground mb-4 max-w-md mx-auto">
                Compare up to 4 county boards side-by-side. See services, contact info, and regions 
                at a glance to make informed decisions.
              </p>
              <Link to="/pricing">
                <Button className="gap-2">
                  <Sparkles className="h-4 w-4" />
                  Upgrade to Professional — $1,047/quarter
                </Button>
              </Link>
            </Card>
          ) : (
            <CountyBoardComparison 
              countyBoards={ohioCountyBoards}
              onContactClick={handleContactClick}
            />
          )}
        </TabsContent>

        <TabsContent value="grid">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredBoards.map((board, index) => (
              <Card key={index} className={`hover:shadow-lg transition-shadow ${canUseFavorites && isFavorite(board.county) ? 'border-primary/30 bg-primary/5' : ''}`}>
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between">
                    <CardTitle className="text-lg">{board.county} County</CardTitle>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        className={`h-8 w-8 ${canUseFavorites && isFavorite(board.county) ? 'text-amber-500 hover:text-amber-600' : 'text-muted-foreground hover:text-amber-500'}`}
                        onClick={(e) => handleToggleFavorite(board.county, e)}
                        title={canUseFavorites ? "Toggle favorite" : "Upgrade to Growth to save favorites"}
                      >
                        {canUseFavorites && isFavorite(board.county) ? (
                          <Star className="h-5 w-5 fill-current" />
                        ) : !canUseFavorites ? (
                          <Lock className="h-4 w-4" />
                        ) : (
                          <Star className="h-5 w-5" />
                        )}
                      </Button>
                      <Badge variant="secondary">{board.region}</Badge>
                    </div>
                  </div>
                  <CardDescription>{board.name}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {board.phone && (
                    <a 
                      href={`tel:${board.phone}`}
                      className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary"
                    >
                      <Phone className="h-4 w-4" />
                      {board.phone}
                    </a>
                  )}
                  {board.website && (
                    <IframeLinkViewer
                      url={board.website}
                      title={`${board.name} Website`}
                      description={`Official website for ${board.county} County Board of DD`}
                      buttonVariant="ghost"
                      buttonSize="sm"
                      buttonClassName="text-primary hover:underline p-0 h-auto"
                      triggerLabel="Visit Website"
                    />
                  )}
                  {board.services && (
                    <div className="flex flex-wrap gap-1 pt-2">
                      {board.services.slice(0, 3).map((service, i) => (
                        <Badge key={i} variant="outline" className="text-xs">
                          {service}
                        </Badge>
                      ))}
                      {board.services.length > 3 && (
                        <Badge variant="outline" className="text-xs">
                        +{board.services.length - 3} more
                        </Badge>
                      )}
                    </div>
                  )}
                  <Button 
                    size="sm" 
                    variant="outline" 
                    className="w-full mt-2 gap-2"
                    onClick={() => handleContactClick(board)}
                  >
                    {canUseContactForms ? (
                      <>
                        <Mail className="h-4 w-4" />
                        Contact
                      </>
                    ) : (
                      <>
                        <Lock className="h-4 w-4" />
                        Contact (Growth)
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="list">
          <Card>
            <ScrollArea className="h-[600px]">
              <div className="divide-y">
                {filteredBoards.map((board, index) => (
                  <div key={index} className={`p-4 hover:bg-muted/50 transition-colors ${canUseFavorites && isFavorite(board.county) ? 'bg-primary/5' : ''}`}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Button
                          variant="ghost"
                          size="icon"
                          className={`h-8 w-8 ${canUseFavorites && isFavorite(board.county) ? 'text-amber-500 hover:text-amber-600' : 'text-muted-foreground hover:text-amber-500'}`}
                          onClick={(e) => handleToggleFavorite(board.county, e)}
                          title={canUseFavorites ? "Toggle favorite" : "Upgrade to Growth to save favorites"}
                        >
                          {canUseFavorites && isFavorite(board.county) ? (
                            <Star className="h-5 w-5 fill-current" />
                          ) : !canUseFavorites ? (
                            <Lock className="h-4 w-4" />
                          ) : (
                            <Star className="h-5 w-5" />
                          )}
                        </Button>
                        <div>
                          <div className="font-medium">{board.name}</div>
                          <div className="text-sm text-muted-foreground flex items-center gap-4 mt-1">
                            <span className="flex items-center gap-1">
                              <MapPin className="h-3 w-3" />
                              {board.region} Region
                            </span>
                            {board.phone && (
                              <a href={`tel:${board.phone}`} className="flex items-center gap-1 hover:text-primary">
                                <Phone className="h-3 w-3" />
                                {board.phone}
                              </a>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => handleContactClick(board)}
                        >
                          {canUseContactForms ? (
                            <>
                              <Mail className="h-4 w-4 mr-1" />
                              Contact
                            </>
                          ) : (
                            <>
                              <Lock className="h-4 w-4 mr-1" />
                              Contact
                            </>
                          )}
                        </Button>
                        {board.website && (
                          <IframeLinkViewer
                            url={board.website}
                            title={`${board.name} Website`}
                            description={`Official website for ${board.county} County Board of DD`}
                            buttonVariant="outline"
                            buttonSize="sm"
                            triggerLabel="Website"
                          />
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </Card>
        </TabsContent>

        <TabsContent value="map">
          <TooltipProvider>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {regions.filter(r => r !== "All Regions").map(region => {
                const regionBoards = ohioCountyBoards.filter(b => b.region === region);
                return (
                  <Collapsible key={region}>
                    <Card>
                      <CollapsibleTrigger asChild>
                        <CardHeader className="cursor-pointer hover:bg-muted/50 transition-colors">
                          <CardTitle className="flex items-center justify-between">
                            <span className="flex items-center gap-2">
                              <ChevronDown className="h-4 w-4 transition-transform duration-200 [[data-state=closed]_&]:-rotate-90" />
                              {region} Region
                            </span>
                            <Badge>{regionBoards.length} counties</Badge>
                          </CardTitle>
                        </CardHeader>
                      </CollapsibleTrigger>
                      <CollapsibleContent>
                        <CardContent className="pt-0">
                          <ScrollArea className="h-[200px]">
                            <div className="space-y-2 pr-4">
                              {regionBoards.map((board, i) => (
                                <div key={i} className="flex items-center justify-between text-sm">
                                  <span>{board.county}</span>
                                  {board.website && (
                                    <IframeLinkViewer
                                      url={board.website}
                                      title={`${board.name} Website`}
                                      description={`Official website for ${board.county} County Board of DD`}
                                      showExternalLink={false}
                                    >
                                      <Tooltip>
                                        <TooltipTrigger asChild>
                                          <span className="text-primary hover:underline p-1 cursor-pointer">
                                            <Globe className="h-3 w-3" />
                                          </span>
                                        </TooltipTrigger>
                                        <TooltipContent side="left" className="max-w-xs">
                                          <p className="text-xs break-all">{board.website}</p>
                                        </TooltipContent>
                                      </Tooltip>
                                    </IframeLinkViewer>
                                  )}
                                </div>
                              ))}
                            </div>
                          </ScrollArea>
                        </CardContent>
                      </CollapsibleContent>
                    </Card>
                  </Collapsible>
                );
              })}
            </div>
          </TooltipProvider>
        </TabsContent>
      </Tabs>

      {/* No results */}
      {filteredBoards.length === 0 && (
        <Card className="p-8 text-center">
          <Building2 className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-medium mb-2">No County Boards Found</h3>
          <p className="text-muted-foreground">
            Try adjusting your search or filter criteria
          </p>
        </Card>
      )}

      {/* Official Link */}
      <Card className="bg-primary/5 border-primary/20">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-medium">Official DODD County Boards Page</h3>
              <p className="text-sm text-muted-foreground">
                Access the official Ohio DODD website for the most current information
              </p>
            </div>
            <IframeLinkViewer
              url="https://dodd.ohio.gov/county-boards"
              title="Official DODD County Boards Page"
              description="Access the official Ohio DODD website for the most current information"
              buttonVariant="default"
              triggerLabel="Visit DODD"
            />
          </div>
        </CardContent>
      </Card>
      {/* Contact Form Dialog */}
      <CountyBoardContactForm
        open={contactDialogOpen}
        onOpenChange={setContactDialogOpen}
        countyBoard={selectedBoard}
      />
    </div>
  );
}
