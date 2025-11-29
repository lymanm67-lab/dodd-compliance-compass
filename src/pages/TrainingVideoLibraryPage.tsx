import { useState, useRef, useEffect } from "react";
import { Layout } from "@/components/Layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
  ListVideo
} from "lucide-react";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { useIsMobile } from "@/hooks/use-mobile";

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

// Training videos - can be expanded
const trainingVideos: Video[] = [
  // Individual Rights & Dignity
  { id: "1", title: "DODD Individual Rights Overview", description: "Understanding the rights of individuals receiving services", youtubeId: "LZ4v_iL-MT8", category: "rights", duration: "15 min", required: true },
  { id: "2", title: "Person-Centered Planning Basics", description: "How to develop and implement person-centered ISPs", youtubeId: "LZ4v_iL-MT8", category: "rights", duration: "20 min", required: true },
  { id: "3", title: "Dignity of Risk", description: "Balancing safety with individual choice and autonomy", youtubeId: "LZ4v_iL-MT8", category: "rights", duration: "12 min", required: false },
  
  // Health & Safety
  { id: "4", title: "Medication Administration Training", description: "Proper procedures for administering medications", youtubeId: "LZ4v_iL-MT8", category: "health", duration: "30 min", required: true },
  { id: "5", title: "First Aid Basics for DSPs", description: "Essential first aid knowledge for direct support", youtubeId: "LZ4v_iL-MT8", category: "health", duration: "25 min", required: true },
  { id: "6", title: "Infection Control & Prevention", description: "Preventing the spread of illness in care settings", youtubeId: "LZ4v_iL-MT8", category: "health", duration: "18 min", required: true },
  
  // Abuse Prevention
  { id: "7", title: "MUI/UI Recognition & Reporting", description: "How to identify and report major unusual incidents", youtubeId: "LZ4v_iL-MT8", category: "abuse", duration: "22 min", required: true },
  { id: "8", title: "Abuse, Neglect & Exploitation Prevention", description: "Recognizing signs and prevention strategies", youtubeId: "LZ4v_iL-MT8", category: "abuse", duration: "28 min", required: true },
  { id: "9", title: "Mandatory Reporting Requirements", description: "Legal obligations for reporting suspected abuse", youtubeId: "LZ4v_iL-MT8", category: "abuse", duration: "15 min", required: true },
  
  // Documentation
  { id: "10", title: "Documentation Best Practices", description: "How to write clear, compliant documentation", youtubeId: "LZ4v_iL-MT8", category: "documentation", duration: "20 min", required: true },
  { id: "11", title: "ISP Implementation & Tracking", description: "Following and documenting ISP goals", youtubeId: "LZ4v_iL-MT8", category: "documentation", duration: "18 min", required: true },
  { id: "12", title: "HIPAA Compliance for DSPs", description: "Protecting individual privacy and confidentiality", youtubeId: "LZ4v_iL-MT8", category: "documentation", duration: "15 min", required: true },
  
  // Professional Development
  { id: "13", title: "Communication Skills for DSPs", description: "Effective communication with individuals and teams", youtubeId: "LZ4v_iL-MT8", category: "professional", duration: "20 min", required: false },
  { id: "14", title: "De-escalation Techniques", description: "Managing challenging behaviors safely", youtubeId: "LZ4v_iL-MT8", category: "professional", duration: "25 min", required: false },
  { id: "15", title: "Self-Care for Caregivers", description: "Preventing burnout and maintaining wellness", youtubeId: "LZ4v_iL-MT8", category: "professional", duration: "15 min", required: false },
];

const categories = [
  { id: "all", label: "All Videos", icon: ListVideo },
  { id: "rights", label: "Individual Rights", icon: Heart },
  { id: "health", label: "Health & Safety", icon: Shield },
  { id: "abuse", label: "Abuse Prevention", icon: AlertTriangle },
  { id: "documentation", label: "Documentation", icon: FileText },
  { id: "professional", label: "Professional Dev", icon: Users },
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

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-display font-bold text-foreground">Compliance Training Videos</h1>
            <p className="text-muted-foreground mt-1">
              Watch required and recommended training videos for DODD compliance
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
                  <p className="text-2xl font-bold text-foreground">~5 hours</p>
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
                    <div className="aspect-video rounded-t-lg overflow-hidden bg-muted">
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
                <TabsList className="grid grid-cols-3 h-auto">
                  {categories.slice(0, 3).map(cat => (
                    <TabsTrigger key={cat.id} value={cat.id} className="text-xs py-2">
                      <cat.icon className="h-3 w-3 mr-1" />
                      {cat.id === "all" ? "All" : cat.label.split(" ")[0]}
                    </TabsTrigger>
                  ))}
                </TabsList>
                <TabsList className="grid grid-cols-3 h-auto mt-1">
                  {categories.slice(3).map(cat => (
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
                    <CardContent className="p-3">
                      <div className="flex items-start gap-3">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                          isWatched(video.id) ? "bg-[hsl(var(--traffic-green))]/20" : "bg-primary/10"
                        }`}>
                          {isWatched(video.id) ? (
                            <CheckCircle2 className="h-4 w-4 text-[hsl(var(--traffic-green))]" />
                          ) : (
                            <Play className="h-4 w-4 text-primary" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-medium text-sm text-foreground truncate">{video.title}</h4>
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
    </Layout>
  );
}
