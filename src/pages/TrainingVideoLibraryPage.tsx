import { useState, useRef } from "react";
import { Layout } from "@/components/Layout";
import { PageSEOConfig } from "@/components/seo/PageSEO";
import { VideoSchema } from "@/components/seo/StructuredData";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Play, 
  Search, 
  Clock, 
  CheckCircle2, 
  BookOpen,
  Shield,
  Heart,
  Users,
  FileText,
  AlertTriangle,
  ExternalLink,
  ListVideo,
  ArrowLeft
} from "lucide-react";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { useIsMobile } from "@/hooks/use-mobile";
import { PullToRefresh } from "@/components/PullToRefresh";
import { toast } from "sonner";

interface Video {
  id: string;
  title: string;
  description: string;
  youtubeId: string;
  category: string;
  duration: string;
  required: boolean;
}

interface WatchedVideo {
  videoId: string;
  watchedAt: string;
  completed: boolean;
}

// Training videos
const trainingVideos: Video[] = [
  { id: "1", title: "DODD Compliance Made Easy: Choose Focused Driven Compliance Advisor Now!", description: "Introduction to Focused Driven Compliance and how we can help your agency", youtubeId: "LZ4v_iL-MT8", category: "overview", duration: "10 min", required: true },
  { id: "2", title: "Unlock the Secrets of DODD Service Planning", description: "Learn the key elements of effective DODD service planning", youtubeId: "EMdua1YGqxw", category: "planning", duration: "12 min", required: true },
  { id: "3", title: "Mastering DODD Medication Administration: Essential Tips", description: "Proper procedures and best practices for medication administration", youtubeId: "_fbfIOxyAAU", category: "health", duration: "15 min", required: true },
  { id: "4", title: "The Surprising Truth About Recordkeeping Nobody Tells You", description: "Documentation secrets that keep your agency compliant", youtubeId: "L8UzD6vmgpY", category: "documentation", duration: "10 min", required: true },
  { id: "5", title: "Breaking Down DODD Personnel & Policy Rules!", description: "Understanding personnel requirements and policy compliance", youtubeId: "L9rRrv-Whog", category: "policy", duration: "12 min", required: true },
  { id: "6", title: "Discover the Hidden Loopholes in DODD Personal Funds Rule!", description: "Navigate personal funds management with confidence", youtubeId: "Aem61nyWcJc", category: "policy", duration: "10 min", required: true },
  { id: "7", title: "Avoid 5 Costly Errors: These Can Get You Closed Down", description: "Critical mistakes to avoid that could jeopardize your agency", youtubeId: "MTep43ZIr4A", category: "compliance", duration: "15 min", required: true },
  { id: "8", title: "DODD Agency Setup Made EASY in Indiana with These Tricks!", description: "Step-by-step guide to setting up your DODD agency", youtubeId: "uLJLVz5M9Ds", category: "startup", duration: "12 min", required: false },
];

const categories = [
  { id: "all", label: "All Videos", icon: ListVideo },
  { id: "overview", label: "Overview", icon: BookOpen },
  { id: "planning", label: "Service Planning", icon: Heart },
  { id: "health", label: "Health & Safety", icon: Shield },
  { id: "documentation", label: "Documentation", icon: FileText },
  { id: "policy", label: "Policy & Personnel", icon: Users },
  { id: "compliance", label: "Compliance", icon: AlertTriangle },
  { id: "startup", label: "Agency Setup", icon: Users },
];

const PLAYLIST_ID = "PLLJ-NqFs_FU5ZVIxLxcS5yo5YNNI9oFQU";

export default function TrainingVideoLibraryPage() {
  const [watchedVideos, setWatchedVideos] = useLocalStorage<WatchedVideo[]>("training-watched-videos", []);
  const [selectedVideo, setSelectedVideo] = useState<Video | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const [showPlaylist, setShowPlaylist] = useState(false);
  const isMobile = useIsMobile();
  const playerRef = useRef<HTMLDivElement>(null);

  const handleVideoSelect = (video: Video) => {
    setSelectedVideo(video);
    // On mobile, scroll to the player when a video is selected
    if (isMobile && playerRef.current) {
      setTimeout(() => {
        playerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
    }
  };

  const markAsWatched = (videoId: string) => {
    const existing = watchedVideos.find(w => w.videoId === videoId);
    if (existing) {
      setWatchedVideos(watchedVideos.map(w => 
        w.videoId === videoId 
          ? { ...w, completed: true, watchedAt: new Date().toISOString() }
          : w
      ));
    } else {
      setWatchedVideos([...watchedVideos, {
        videoId,
        watchedAt: new Date().toISOString(),
        completed: true
      }]);
    }
  };

  const isWatched = (videoId: string) => {
    return watchedVideos.some(w => w.videoId === videoId && w.completed);
  };

  const filteredVideos = trainingVideos.filter(video => {
    const matchesSearch = video.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         video.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = activeCategory === "all" || video.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  const completedCount = watchedVideos.filter(w => w.completed).length;
  const requiredCount = trainingVideos.filter(v => v.required).length;
  const completedRequired = trainingVideos.filter(v => v.required && isWatched(v.id)).length;

  const handleRefresh = async () => {
    // Simulate a refresh delay
    await new Promise(resolve => setTimeout(resolve, 800));
    setSelectedVideo(null);
    setSearchQuery("");
    setActiveCategory("all");
    toast.success("Video library refreshed");
  };

  return (
    <Layout>
      <PageSEOConfig page="trainingVideos" />
      <VideoSchema 
        name="DODD Compliance Training Videos"
        description="On-demand training videos covering Ohio DODD compliance topics including medication administration, service planning, documentation, and policy requirements."
      />
      <PullToRefresh onRefresh={handleRefresh} className="h-full">
        <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-center md:items-start gap-4 mb-8 text-center md:text-left">
          <div>
            <h1 className="text-lg sm:text-2xl md:text-3xl font-display font-bold text-foreground whitespace-nowrap">Training Videos</h1>
            <p className="text-xs sm:text-sm text-muted-foreground mt-1">
              Required DODD compliance videos
            </p>
          </div>
          <Button 
            variant="outline" 
            onClick={() => setShowPlaylist(!showPlaylist)}
            className="gap-2"
          >
            <ListVideo className="h-4 w-4" />
            {showPlaylist ? "Show Individual Videos" : "View Full Playlist"}
          </Button>
        </div>

        {/* Progress Summary */}
        <div className="grid md:grid-cols-3 gap-4 mb-8">
          <Card className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Progress</p>
                  <p className="text-2xl font-bold text-foreground">{completedCount} / {trainingVideos.length}</p>
                </div>
                <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center">
                  <Play className="h-6 w-6 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className={`border-2 ${completedRequired === requiredCount ? "bg-[hsl(var(--traffic-green))]/10 border-[hsl(var(--traffic-green))]/30" : "bg-[hsl(var(--traffic-yellow))]/10 border-[hsl(var(--traffic-yellow))]/30"}`}>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Required Training</p>
                  <p className="text-2xl font-bold text-foreground">{completedRequired} / {requiredCount}</p>
                </div>
                <div className={`w-12 h-12 rounded-full flex items-center justify-center ${completedRequired === requiredCount ? "bg-[hsl(var(--traffic-green))]/20" : "bg-[hsl(var(--traffic-yellow))]/20"}`}>
                  <CheckCircle2 className={`h-6 w-6 ${completedRequired === requiredCount ? "text-[hsl(var(--traffic-green))]" : "text-[hsl(var(--traffic-yellow))]"}`} />
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                <p className="text-sm text-muted-foreground">Est. Total Time</p>
                  <p className="text-2xl font-bold text-foreground">~1.5 hours</p>
                </div>
                <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center">
                  <Clock className="h-6 w-6 text-muted-foreground" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {showPlaylist ? (
          /* Full Playlist View */
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ListVideo className="h-5 w-5 text-accent" />
                FDCA Compliance Training Playlist
              </CardTitle>
              <CardDescription>
                Watch all training videos from the Focused Driven Compliance playlist
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="aspect-video rounded-lg overflow-hidden bg-muted">
                <iframe
                  width="100%"
                  height="100%"
                  src={`https://www.youtube.com/embed/videoseries?list=${PLAYLIST_ID}`}
                  title="FDCA Compliance Training Playlist"
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  className="w-full h-full"
                />
              </div>
              <div className="mt-4 flex items-center justify-between">
                <p className="text-sm text-muted-foreground">
                  Watch the complete playlist on YouTube for the full training experience
                </p>
                <Button variant="outline" asChild className="gap-2">
                  <a 
                    href={`https://www.youtube.com/playlist?list=${PLAYLIST_ID}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <ExternalLink className="h-4 w-4" />
                    Open on YouTube
                  </a>
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          /* Individual Videos View */
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Video Player - Show first on mobile */}
            <div ref={playerRef} className="lg:col-span-2 order-first lg:order-last">
              {selectedVideo ? (
                <Card>
                  <CardContent className="p-0">
                    {/* Back to list button - mobile only */}
                    {isMobile && (
                      <Button 
                        variant="ghost" 
                        onClick={() => setSelectedVideo(null)}
                        className="w-full justify-start gap-2 rounded-none border-b"
                      >
                        <ArrowLeft className="h-4 w-4" />
                        Back to video list
                      </Button>
                    )}
                    <div className="aspect-video rounded-t-lg lg:rounded-t-lg overflow-hidden bg-muted">
                      <iframe
                        width="100%"
                        height="100%"
                        src={`https://www.youtube.com/embed/${selectedVideo.youtubeId}?rel=0`}
                        title={selectedVideo.title}
                        frameBorder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        allowFullScreen
                        className="w-full h-full"
                      />
                    </div>
                    <div className="p-4 sm:p-6">
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                        <div>
                          <h2 className="text-lg sm:text-xl font-display font-bold text-foreground">{selectedVideo.title}</h2>
                          <p className="text-muted-foreground mt-1 text-sm sm:text-base">{selectedVideo.description}</p>
                          <div className="flex flex-wrap items-center gap-2 mt-3">
                            <Badge variant="secondary" className="gap-1">
                              <Clock className="h-3 w-3" />
                              {selectedVideo.duration}
                            </Badge>
                            {selectedVideo.required && (
                              <Badge className="bg-accent text-accent-foreground">Required Training</Badge>
                            )}
                            {isWatched(selectedVideo.id) && (
                              <Badge className="bg-[hsl(var(--traffic-green))] text-white gap-1">
                                <CheckCircle2 className="h-3 w-3" />
                                Completed
                              </Badge>
                            )}
                          </div>
                        </div>
                        {!isWatched(selectedVideo.id) && (
                          <Button onClick={() => markAsWatched(selectedVideo.id)} className="gap-2 w-full sm:w-auto">
                            <CheckCircle2 className="h-4 w-4" />
                            Mark Complete
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <Card className="h-full min-h-[200px] lg:min-h-[400px]">
                  <CardContent className="flex flex-col items-center justify-center h-full py-8">
                    <BookOpen className="h-12 w-12 lg:h-16 lg:w-16 text-muted-foreground/30 mb-4" />
                    <h3 className="text-lg font-semibold text-foreground mb-2">Select a Video</h3>
                    <p className="text-muted-foreground text-center max-w-md text-sm">
                      Choose a training video from the list below to start watching.
                    </p>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Video List */}
            <div className="lg:col-span-1 space-y-4 order-last lg:order-first">
              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search videos..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>

              {/* Category Tabs */}
              <Tabs value={activeCategory} onValueChange={setActiveCategory}>
                <TabsList className="grid grid-cols-4 h-auto">
                  {categories.slice(0, 4).map(cat => (
                    <TabsTrigger key={cat.id} value={cat.id} className="text-xs py-2">
                      <cat.icon className="h-3 w-3 mr-1" />
                      {cat.id === "all" ? "All" : cat.label.split(" ")[0]}
                    </TabsTrigger>
                  ))}
                </TabsList>
                <TabsList className="grid grid-cols-4 h-auto mt-1">
                  {categories.slice(4).map(cat => (
                    <TabsTrigger key={cat.id} value={cat.id} className="text-xs py-2">
                      <cat.icon className="h-3 w-3 mr-1" />
                      {cat.label.split(" ")[0]}
                    </TabsTrigger>
                  ))}
                </TabsList>
              </Tabs>

              {/* Video List */}
              <div className="space-y-2 max-h-[400px] lg:max-h-[600px] overflow-y-auto pr-2">
                {filteredVideos.map(video => (
                  <Card 
                    key={video.id}
                    className={`cursor-pointer transition-all hover:shadow-md ${
                      selectedVideo?.id === video.id ? "ring-2 ring-accent" : ""
                    } ${isWatched(video.id) ? "bg-[hsl(var(--traffic-green))]/5" : ""}`}
                    onClick={() => handleVideoSelect(video)}
                  >
                    <CardContent className="p-2">
                      <div className="flex items-start gap-3">
                        {/* Video Thumbnail */}
                        <div className="relative flex-shrink-0 w-24 h-14 rounded overflow-hidden bg-muted">
                          <img 
                            src={`https://img.youtube.com/vi/${video.youtubeId}/mqdefault.jpg`}
                            alt={video.title}
                            className="w-full h-full object-cover"
                          />
                          <div className={`absolute inset-0 flex items-center justify-center ${
                            isWatched(video.id) ? "bg-[hsl(var(--traffic-green))]/60" : "bg-black/30"
                          }`}>
                            {isWatched(video.id) ? (
                              <CheckCircle2 className="h-5 w-5 text-white" />
                            ) : (
                              <Play className="h-5 w-5 text-white" />
                            )}
                          </div>
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-medium text-sm text-foreground line-clamp-2 leading-tight">{video.title}</h4>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-xs text-muted-foreground">{video.duration}</span>
                            {video.required && (
                              <Badge variant="outline" className="text-xs py-0">Required</Badge>
                            )}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
      </PullToRefresh>
    </Layout>
  );
}
