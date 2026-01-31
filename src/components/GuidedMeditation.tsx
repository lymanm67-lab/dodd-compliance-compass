import { useState, useRef, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Slider } from "@/components/ui/slider";
import { 
  Play, 
  Pause, 
  SkipBack, 
  Volume2, 
  VolumeX,
  Music,
  Waves,
  TreePine,
  CloudRain,
  Bird,
  Moon,
  Sparkles,
  Clock
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface MeditationTrack {
  id: string;
  name: string;
  description: string;
  duration: number; // in seconds
  icon: React.ReactNode;
  frequency: number; // Hz for generated tone
  color: string;
}

const meditationTracks: MeditationTrack[] = [
  {
    id: "calm-waves",
    name: "Calm Waves",
    description: "Gentle ocean waves for deep relaxation",
    duration: 300,
    icon: <Waves className="h-5 w-5" />,
    frequency: 174,
    color: "from-blue-500/20 to-cyan-500/20",
  },
  {
    id: "forest-peace",
    name: "Forest Peace",
    description: "Ambient forest sounds for grounding",
    duration: 300,
    icon: <TreePine className="h-5 w-5" />,
    frequency: 285,
    color: "from-green-500/20 to-emerald-500/20",
  },
  {
    id: "rain-serenity",
    name: "Rain Serenity",
    description: "Soft rainfall for mental clarity",
    duration: 300,
    icon: <CloudRain className="h-5 w-5" />,
    frequency: 396,
    color: "from-slate-500/20 to-blue-500/20",
  },
  {
    id: "morning-birds",
    name: "Morning Birds",
    description: "Peaceful birdsong for awakening",
    duration: 300,
    icon: <Bird className="h-5 w-5" />,
    frequency: 417,
    color: "from-amber-500/20 to-yellow-500/20",
  },
  {
    id: "night-calm",
    name: "Night Calm",
    description: "Deep tones for evening relaxation",
    duration: 300,
    icon: <Moon className="h-5 w-5" />,
    frequency: 528,
    color: "from-purple-500/20 to-indigo-500/20",
  },
  {
    id: "healing-frequency",
    name: "Healing Frequency",
    description: "528Hz Solfeggio healing tones",
    duration: 300,
    icon: <Sparkles className="h-5 w-5" />,
    frequency: 528,
    color: "from-pink-500/20 to-rose-500/20",
  },
];

interface GuidedMeditationProps {
  className?: string;
}

export function GuidedMeditation({ className }: GuidedMeditationProps) {
  const [selectedTrack, setSelectedTrack] = useState<MeditationTrack>(meditationTracks[0]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [volume, setVolume] = useState(0.5);
  const [isMuted, setIsMuted] = useState(false);
  const [customDuration, setCustomDuration] = useState(5); // minutes
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const oscillatorRef = useRef<OscillatorNode | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const noiseNodeRef = useRef<AudioBufferSourceNode | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const actualDuration = customDuration * 60;

  // Create white/pink noise for ambient sounds
  const createNoise = (ctx: AudioContext): AudioBuffer => {
    const bufferSize = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = buffer.getChannelData(0);
    
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }
    
    return buffer;
  };

  const startAudio = () => {
    try {
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      
      const ctx = audioContextRef.current;
      
      // Create gain node for volume control
      gainNodeRef.current = ctx.createGain();
      gainNodeRef.current.gain.value = isMuted ? 0 : volume * 0.3;
      gainNodeRef.current.connect(ctx.destination);
      
      // Create oscillator for base frequency
      oscillatorRef.current = ctx.createOscillator();
      oscillatorRef.current.type = "sine";
      oscillatorRef.current.frequency.value = selectedTrack.frequency;
      
      // Add subtle modulation
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.1;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 5;
      lfo.connect(lfoGain);
      lfoGain.connect(oscillatorRef.current.frequency);
      lfo.start();
      
      oscillatorRef.current.connect(gainNodeRef.current);
      oscillatorRef.current.start();
      
      // Add ambient noise
      const noiseBuffer = createNoise(ctx);
      noiseNodeRef.current = ctx.createBufferSource();
      noiseNodeRef.current.buffer = noiseBuffer;
      noiseNodeRef.current.loop = true;
      
      const noiseFilter = ctx.createBiquadFilter();
      noiseFilter.type = "lowpass";
      noiseFilter.frequency.value = 800;
      
      const noiseGain = ctx.createGain();
      noiseGain.gain.value = isMuted ? 0 : volume * 0.1;
      
      noiseNodeRef.current.connect(noiseFilter);
      noiseFilter.connect(noiseGain);
      noiseGain.connect(ctx.destination);
      noiseNodeRef.current.start();
      
    } catch (error) {
      console.log("Audio not available:", error);
    }
  };

  const stopAudio = () => {
    try {
      oscillatorRef.current?.stop();
      noiseNodeRef.current?.stop();
    } catch (e) {
      // Ignore errors on stop
    }
    oscillatorRef.current = null;
    noiseNodeRef.current = null;
    gainNodeRef.current = null;
  };

  const handlePlay = () => {
    setIsPlaying(true);
    startAudio();
    
    intervalRef.current = setInterval(() => {
      setCurrentTime((prev) => {
        if (prev >= actualDuration) {
          handleStop();
          return 0;
        }
        return prev + 1;
      });
    }, 1000);
  };

  const handlePause = () => {
    setIsPlaying(false);
    stopAudio();
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
  };

  const handleStop = () => {
    setIsPlaying(false);
    setCurrentTime(0);
    stopAudio();
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
  };

  const handleVolumeChange = (newVolume: number[]) => {
    setVolume(newVolume[0]);
    if (gainNodeRef.current) {
      gainNodeRef.current.gain.value = isMuted ? 0 : newVolume[0] * 0.3;
    }
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
    if (gainNodeRef.current) {
      gainNodeRef.current.gain.value = !isMuted ? 0 : volume * 0.3;
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const selectTrack = (track: MeditationTrack) => {
    const wasPlaying = isPlaying;
    if (isPlaying) {
      handleStop();
    }
    setSelectedTrack(track);
    if (wasPlaying) {
      setTimeout(() => handlePlay(), 100);
    }
  };

  useEffect(() => {
    return () => {
      stopAudio();
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  return (
    <Card className={cn("overflow-hidden", className)}>
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2">
          <Music className="h-5 w-5 text-purple-500" />
          Guided Meditation
        </CardTitle>
        <CardDescription>
          Relaxing soundscapes for mindfulness and stress relief
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Track Selection */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
          {meditationTracks.map((track) => (
            <button
              key={track.id}
              onClick={() => selectTrack(track)}
              className={cn(
                "p-3 rounded-lg text-left transition-all border",
                selectedTrack.id === track.id
                  ? "ring-2 ring-primary bg-primary/10 border-primary/20"
                  : "bg-muted/50 hover:bg-muted border-transparent"
              )}
            >
              <div className="flex items-center gap-2 mb-1">
                <span className={cn(
                  "p-1.5 rounded-md",
                  selectedTrack.id === track.id ? "bg-primary/20" : "bg-background"
                )}>
                  {track.icon}
                </span>
                <span className="font-medium text-sm">{track.name}</span>
              </div>
              <p className="text-xs text-muted-foreground line-clamp-1">
                {track.description}
              </p>
            </button>
          ))}
        </div>

        {/* Now Playing Card */}
        <div className={cn(
          "p-4 rounded-xl bg-gradient-to-br border",
          selectedTrack.color
        )}>
          <div className="flex items-center gap-4">
            <div className={cn(
              "w-16 h-16 rounded-xl flex items-center justify-center",
              isPlaying ? "animate-pulse" : "",
              "bg-background/50"
            )}>
              {selectedTrack.icon}
            </div>
            <div className="flex-1">
              <p className="font-semibold">{selectedTrack.name}</p>
              <p className="text-sm text-muted-foreground">{selectedTrack.description}</p>
              <div className="flex items-center gap-2 mt-1">
                <Badge variant="outline" className="text-xs">
                  {selectedTrack.frequency}Hz
                </Badge>
                {isPlaying && (
                  <Badge className="text-xs bg-green-500/20 text-green-600 border-green-500/30">
                    Playing
                  </Badge>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Duration Selector */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium">Duration</span>
            </div>
            <span className="text-sm font-semibold">{customDuration} minutes</span>
          </div>
          <div className="flex gap-2">
            {[3, 5, 10, 15, 20].map((mins) => (
              <Button
                key={mins}
                variant={customDuration === mins ? "default" : "outline"}
                size="sm"
                onClick={() => {
                  setCustomDuration(mins);
                  if (!isPlaying) setCurrentTime(0);
                }}
                className="flex-1"
              >
                {mins}m
              </Button>
            ))}
          </div>
        </div>

        {/* Progress */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">{formatTime(currentTime)}</span>
            <span className="text-muted-foreground">{formatTime(actualDuration)}</span>
          </div>
          <Progress value={(currentTime / actualDuration) * 100} className="h-2" />
        </div>

        {/* Volume Control */}
        <div className="flex items-center gap-3">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" onClick={toggleMute} className="h-8 w-8">
                {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>{isMuted ? "Unmute" : "Mute"}</p>
            </TooltipContent>
          </Tooltip>
          <Slider
            value={[isMuted ? 0 : volume]}
            onValueChange={handleVolumeChange}
            max={1}
            min={0}
            step={0.1}
            className="flex-1"
          />
          <span className="text-sm text-muted-foreground w-10 text-right">
            {Math.round((isMuted ? 0 : volume) * 100)}%
          </span>
        </div>

        {/* Controls */}
        <div className="flex justify-center gap-3">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="outline" size="icon" onClick={handleStop} disabled={currentTime === 0}>
                <SkipBack className="h-5 w-5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Restart</p>
            </TooltipContent>
          </Tooltip>
          {!isPlaying ? (
            <Button size="lg" onClick={handlePlay} className="gap-2 px-8">
              <Play className="h-5 w-5" />
              {currentTime > 0 ? "Resume" : "Start"}
            </Button>
          ) : (
            <Button size="lg" variant="outline" onClick={handlePause} className="gap-2 px-8">
              <Pause className="h-5 w-5" />
              Pause
            </Button>
          )}
        </div>

        {/* Benefits */}
        <div className="p-4 bg-purple-500/10 border border-purple-500/20 rounded-lg">
          <p className="font-medium text-sm text-purple-700 dark:text-purple-300 mb-2">
            Benefits of Meditation Music
          </p>
          <ul className="text-sm text-muted-foreground space-y-1">
            <li>• Reduces stress and anxiety levels</li>
            <li>• Improves focus and mental clarity</li>
            <li>• Enhances sleep quality</li>
            <li>• Activates relaxation response</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}
