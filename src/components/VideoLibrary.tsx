import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Play, Clock, Star, Search, Filter, ExternalLink, Grid, List, Lock, Sparkles } from "lucide-react";
import { useTrainingVideos, TrainingVideo } from "@/hooks/useTrainingVideos";
import { Skeleton } from "@/components/ui/skeleton";
import { useSubscription } from "@/hooks/useSubscription";
import { Link } from "react-router-dom";
const CATEGORY_LABELS: Record<string, string> = {
  general: "General Training",
  compliance: "Compliance & Regulations",
  safety: "Health & Safety",
  documentation: "Documentation",
  rights: "Individual Rights",
  medication: "Medication Administration",
  behavioral: "Behavioral Support",
  communication: "Communication Skills",
  "staff-training": "Staff Training Requirements",
  "human-resources": "Human Resources",
  finance: "Finance & Billing",
  "agency-setup": "Agency Setup",
  audits: "Audits & Reviews",
  "background-checks": "Background Checks",
};

function VideoCard({ video, onPlay }: { video: TrainingVideo; onPlay: (video: TrainingVideo) => void }) {
  return (
    <Card className="group overflow-hidden hover:shadow-lg transition-all duration-300 cursor-pointer" onClick={() => onPlay(video)}>
      <div className="relative aspect-video overflow-hidden">
        <img
          src={video.thumbnail_url || `https://img.youtube.com/vi/${video.youtube_id}/maxresdefault.jpg`}
          alt={video.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
          <div className="w-16 h-16 rounded-full bg-white/90 flex items-center justify-center">
            <Play className="h-8 w-8 text-primary ml-1" />
          </div>
        </div>
        {video.is_featured && (
          <Badge className="absolute top-2 left-2 bg-amber-500/90 text-white">
            <Star className="h-3 w-3 mr-1" />
            Featured
          </Badge>
        )}
        {video.duration_minutes && (
          <Badge variant="secondary" className="absolute bottom-2 right-2 bg-black/70 text-white">
            <Clock className="h-3 w-3 mr-1" />
            {video.duration_minutes} min
          </Badge>
        )}
      </div>
      <CardHeader className="pb-2">
        <CardTitle className="text-base line-clamp-2">{video.title}</CardTitle>
        <CardDescription className="line-clamp-2">{video.description}</CardDescription>
      </CardHeader>
      <CardContent className="pt-0">
        <Badge variant="outline" className="text-xs">
          {CATEGORY_LABELS[video.category] || video.category}
        </Badge>
      </CardContent>
    </Card>
  );
}

function VideoPlayer({ video, open, onOpenChange }: { video: TrainingVideo | null; open: boolean; onOpenChange: (open: boolean) => void }) {
  if (!video) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl">
        <DialogHeader>
          <DialogTitle>{video.title}</DialogTitle>
          <DialogDescription>{video.description}</DialogDescription>
        </DialogHeader>
        <div className="aspect-video">
          <iframe
            width="100%"
            height="100%"
            src={`https://www.youtube.com/embed/${video.youtube_id}?autoplay=1`}
            title={video.title}
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="rounded-lg"
          />
        </div>
        <div className="flex items-center justify-between">
          <Badge variant="outline">
            {CATEGORY_LABELS[video.category] || video.category}
          </Badge>
          <Button variant="outline" asChild>
            <a href={video.youtube_url} target="_blank" rel="noopener noreferrer" className="gap-2">
              <ExternalLink className="h-4 w-4" />
              Open in YouTube
            </a>
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function VideoLibrary() {
  const { videos, loading, categories, featuredVideos } = useTrainingVideos();
  const { hasFeatureAccess } = useSubscription();
  const hasFullAccess = hasFeatureAccess("training_videos_full");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [selectedVideo, setSelectedVideo] = useState<TrainingVideo | null>(null);
  const [playerOpen, setPlayerOpen] = useState(false);
  
  // Free users only see featured videos (up to 3)
  const freeVideos = featuredVideos.slice(0, 3);
  const accessibleVideos = hasFullAccess ? videos : freeVideos;

  const filteredVideos = accessibleVideos.filter((video) => {
    const matchesSearch = video.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      video.description?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === "all" || video.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });
  
  const lockedVideoCount = videos.length - freeVideos.length;

  const handlePlayVideo = (video: TrainingVideo) => {
    setSelectedVideo(video);
    setPlayerOpen(true);
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Skeleton className="h-10 flex-1" />
          <Skeleton className="h-10 w-40" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Card key={i}>
              <Skeleton className="aspect-video" />
              <CardHeader>
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-full" />
              </CardHeader>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (videos.length === 0) {
    return (
      <Card className="py-12">
        <CardContent className="text-center">
          <Play className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">No Training Videos Yet</h3>
          <p className="text-muted-foreground mb-4">
            Training videos will appear here once added by administrators.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Free Preview Banner for non-subscribers */}
      {!hasFullAccess && (
        <Card className="bg-gradient-to-r from-primary/10 via-primary/5 to-transparent border-primary/20">
          <CardContent className="flex flex-col sm:flex-row items-center justify-between gap-4 py-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-full bg-primary/10">
                <Star className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="font-medium">Free Preview: {freeVideos.length} Featured Videos</p>
                <p className="text-sm text-muted-foreground">
                  Upgrade to Growth to unlock all {videos.length} training videos
                </p>
              </div>
            </div>
            <Link to="/pricing">
              <Button size="sm" className="gap-2">
                <Sparkles className="h-4 w-4" />
                Unlock Full Library
              </Button>
            </Link>
          </CardContent>
        </Card>
      )}

      {/* Featured Videos - Always visible */}
      {freeVideos.length > 0 && !hasFullAccess && (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <Star className="h-5 w-5 text-amber-500" />
            Free Training Videos
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {freeVideos.map((video) => (
              <VideoCard key={video.id} video={video} onPlay={handlePlayVideo} />
            ))}
          </div>
        </div>
      )}

      {/* Locked Videos Preview for free users */}
      {!hasFullAccess && lockedVideoCount > 0 && (
        <Card className="border-dashed border-2 border-muted-foreground/25">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 p-3 rounded-full bg-muted">
              <Lock className="h-6 w-6 text-muted-foreground" />
            </div>
            <CardTitle className="text-lg">+{lockedVideoCount} More Training Videos</CardTitle>
            <CardDescription>
              Upgrade to Growth to access the complete video library including MUI/UI reporting, 
              ISP development, rights restrictions, and staff training courses.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center">
            <Link to="/pricing">
              <Button className="gap-2">
                <Sparkles className="h-4 w-4" />
                View Plans
              </Button>
            </Link>
          </CardContent>
        </Card>
      )}

      {/* Full Library for subscribers */}
      {hasFullAccess && featuredVideos.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <Star className="h-5 w-5 text-amber-500" />
            Featured Training
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredVideos.slice(0, 3).map((video) => (
              <VideoCard key={video.id} video={video} onPlay={handlePlayVideo} />
            ))}
          </div>
        </div>
      )}

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search videos..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={selectedCategory} onValueChange={setSelectedCategory}>
          <SelectTrigger className="w-full sm:w-48">
            <Filter className="h-4 w-4 mr-2" />
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {categories.map((cat) => (
              <SelectItem key={cat} value={cat}>
                {CATEGORY_LABELS[cat] || cat}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <div className="flex gap-1 border rounded-md p-1">
          <Button
            variant={viewMode === "grid" ? "secondary" : "ghost"}
            size="sm"
            onClick={() => setViewMode("grid")}
          >
            <Grid className="h-4 w-4" />
          </Button>
          <Button
            variant={viewMode === "list" ? "secondary" : "ghost"}
            size="sm"
            onClick={() => setViewMode("list")}
          >
            <List className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Video Grid/List */}
      {filteredVideos.length === 0 ? (
        <Card className="py-8">
          <CardContent className="text-center text-muted-foreground">
            No videos match your search criteria
          </CardContent>
        </Card>
      ) : viewMode === "grid" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredVideos.map((video) => (
            <VideoCard key={video.id} video={video} onPlay={handlePlayVideo} />
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {filteredVideos.map((video) => (
            <Card 
              key={video.id} 
              className="flex overflow-hidden hover:shadow-md transition-shadow cursor-pointer"
              onClick={() => handlePlayVideo(video)}
            >
              <div className="w-48 flex-shrink-0">
                <img
                  src={video.thumbnail_url || `https://img.youtube.com/vi/${video.youtube_id}/maxresdefault.jpg`}
                  alt={video.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex-1 p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold mb-1">{video.title}</h3>
                    <p className="text-sm text-muted-foreground line-clamp-2">{video.description}</p>
                  </div>
                  {video.is_featured && (
                    <Badge className="bg-amber-500/90 text-white ml-2">
                      <Star className="h-3 w-3 mr-1" />
                      Featured
                    </Badge>
                  )}
                </div>
                <div className="flex items-center gap-3 mt-3">
                  <Badge variant="outline">
                    {CATEGORY_LABELS[video.category] || video.category}
                  </Badge>
                  {video.duration_minutes && (
                    <span className="text-sm text-muted-foreground flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {video.duration_minutes} min
                    </span>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Video Player Modal */}
      <VideoPlayer 
        video={selectedVideo} 
        open={playerOpen} 
        onOpenChange={setPlayerOpen} 
      />
    </div>
  );
}
