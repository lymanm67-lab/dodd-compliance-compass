import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  RefreshCw, 
  CheckCircle2, 
  AlertCircle, 
  ExternalLink,
  Loader2,
  Clock,
  Database,
  Sparkles
} from "lucide-react";
import { toast } from "sonner";
import { firecrawlApi } from "@/lib/api/firecrawl";
import { formatDistanceToNow } from "date-fns";

interface FundingSource {
  id: string;
  name: string;
  url: string;
  lastChecked: Date | null;
  status: "current" | "outdated" | "error" | "checking";
  summary?: string;
}

const FUNDING_SOURCES: FundingSource[] = [
  {
    id: "bridges",
    name: "Bridges Program (ODJFS)",
    url: "https://jfs.ohio.gov/bridges",
    lastChecked: null,
    status: "outdated"
  },
  {
    id: "iloh",
    name: "Independent Living Ohio",
    url: "https://jfs.ohio.gov/ofc/ILOH.stm",
    lastChecked: null,
    status: "outdated"
  },
  {
    id: "ohfa",
    name: "Ohio Housing Trust Fund",
    url: "https://ohiohome.org",
    lastChecked: null,
    status: "outdated"
  },
  {
    id: "dodd",
    name: "DODD Youth Transition Resources",
    url: "https://dodd.ohio.gov",
    lastChecked: null,
    status: "outdated"
  }
];

export function YouthFundingScraper() {
  const [sources, setSources] = useState<FundingSource[]>(FUNDING_SOURCES);
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [lastFullScan, setLastFullScan] = useState<Date | null>(null);
  const [scrapedContent, setScrapedContent] = useState<Record<string, string>>({});

  const updateSourceStatus = (id: string, status: FundingSource["status"], summary?: string) => {
    setSources(prev => prev.map(s => 
      s.id === id 
        ? { ...s, status, lastChecked: new Date(), summary } 
        : s
    ));
  };

  const scanFundingSources = async () => {
    setIsScanning(true);
    setScanProgress(0);
    
    const totalSources = sources.length;
    let completedSources = 0;

    for (const source of sources) {
      updateSourceStatus(source.id, "checking");
      
      try {
        const response = await firecrawlApi.scrape(source.url, {
          formats: ['summary', 'markdown'],
          onlyMainContent: true
        });

        if (response.success) {
          const summary = response.data?.summary || response.summary || "Content retrieved successfully";
          const markdown = response.data?.markdown || response.markdown || "";
          
          setScrapedContent(prev => ({ ...prev, [source.id]: markdown }));
          updateSourceStatus(source.id, "current", summary);
          
          toast.success(`Updated: ${source.name}`);
        } else {
          updateSourceStatus(source.id, "error", response.error);
          toast.error(`Failed to scan ${source.name}: ${response.error}`);
        }
      } catch (error) {
        console.error(`Error scanning ${source.name}:`, error);
        updateSourceStatus(source.id, "error", "Failed to connect");
        toast.error(`Error scanning ${source.name}`);
      }

      completedSources++;
      setScanProgress((completedSources / totalSources) * 100);
    }

    setLastFullScan(new Date());
    setIsScanning(false);
    toast.success("Funding sources scan complete!");
  };

  const scanSingleSource = async (sourceId: string) => {
    const source = sources.find(s => s.id === sourceId);
    if (!source) return;

    updateSourceStatus(sourceId, "checking");

    try {
      const response = await firecrawlApi.scrape(source.url, {
        formats: ['summary', 'markdown'],
        onlyMainContent: true
      });

      if (response.success) {
        const summary = response.data?.summary || response.summary || "Content retrieved successfully";
        const markdown = response.data?.markdown || response.markdown || "";
        
        setScrapedContent(prev => ({ ...prev, [sourceId]: markdown }));
        updateSourceStatus(sourceId, "current", summary);
        toast.success(`Updated: ${source.name}`);
      } else {
        updateSourceStatus(sourceId, "error", response.error);
        toast.error(`Failed: ${response.error}`);
      }
    } catch (error) {
      console.error(`Error scanning ${source.name}:`, error);
      updateSourceStatus(sourceId, "error", "Failed to connect");
      toast.error(`Error scanning ${source.name}`);
    }
  };

  const getStatusBadge = (status: FundingSource["status"]) => {
    switch (status) {
      case "current":
        return <Badge variant="default" className="gap-1"><CheckCircle2 className="h-3 w-3" /> Current</Badge>;
      case "checking":
        return <Badge variant="secondary" className="gap-1"><Loader2 className="h-3 w-3 animate-spin" /> Checking</Badge>;
      case "error":
        return <Badge variant="destructive" className="gap-1"><AlertCircle className="h-3 w-3" /> Error</Badge>;
      default:
        return <Badge variant="outline" className="gap-1"><Clock className="h-3 w-3" /> Outdated</Badge>;
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Database className="h-5 w-5 text-primary" />
            <CardTitle className="text-lg">Funding Resources Sync</CardTitle>
          </div>
          {lastFullScan && (
            <Badge variant="secondary" className="gap-1">
              <Clock className="h-3 w-3" />
              Last scan: {formatDistanceToNow(lastFullScan, { addSuffix: true })}
            </Badge>
          )}
        </div>
        <CardDescription>
          Keep funding information up-to-date by scanning official Ohio agency websites
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Scan All Button */}
        <Button 
          onClick={scanFundingSources} 
          disabled={isScanning}
          className="w-full gap-2"
          size="lg"
        >
          {isScanning ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Scanning Funding Sources...
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" />
              Scan All Funding Sources
            </>
          )}
        </Button>

        {/* Progress Bar */}
        {isScanning && (
          <div className="space-y-2">
            <Progress value={scanProgress} className="h-2" />
            <p className="text-xs text-center text-muted-foreground">
              Scanning {Math.round(scanProgress)}% complete...
            </p>
          </div>
        )}

        {/* Source List */}
        <div className="space-y-3">
          {sources.map((source) => (
            <div 
              key={source.id} 
              className="flex items-center justify-between p-3 rounded-lg bg-muted/50 border"
            >
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-medium text-sm">{source.name}</span>
                  {getStatusBadge(source.status)}
                </div>
                {source.summary && (
                  <p className="text-xs text-muted-foreground line-clamp-2 mt-1">
                    {source.summary}
                  </p>
                )}
                {source.lastChecked && (
                  <p className="text-xs text-muted-foreground mt-1">
                    Checked: {formatDistanceToNow(source.lastChecked, { addSuffix: true })}
                  </p>
                )}
              </div>
              <div className="flex gap-2">
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => scanSingleSource(source.id)}
                  disabled={isScanning || source.status === "checking"}
                >
                  <RefreshCw className={`h-4 w-4 ${source.status === "checking" ? "animate-spin" : ""}`} />
                </Button>
                <Button variant="ghost" size="sm" asChild>
                  <a href={source.url} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="h-4 w-4" />
                  </a>
                </Button>
              </div>
            </div>
          ))}
        </div>

        {/* Info Note */}
        <div className="flex items-start gap-2 p-3 rounded-lg bg-primary/5 border border-primary/20">
          <AlertCircle className="h-4 w-4 text-primary shrink-0 mt-0.5" />
          <p className="text-xs text-muted-foreground">
            This tool scans official Ohio agency websites to ensure funding information stays current. 
            Scan results are summarized using AI for quick reference. Always verify details on the official websites.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
