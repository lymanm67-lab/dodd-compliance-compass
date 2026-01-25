import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import { Mic, Square, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

// Animated waveform bars component
function RecordingIndicator() {
  return (
    <div className="flex items-center gap-1 ml-2">
      <div className="flex items-end gap-0.5 h-4">
        {[1, 2, 3, 4, 5].map((i) => (
          <div
            key={i}
            className="w-1 bg-destructive rounded-full animate-pulse"
            style={{
              height: `${Math.random() * 50 + 50}%`,
              animationDelay: `${i * 0.1}s`,
              animationDuration: `${0.3 + Math.random() * 0.3}s`,
            }}
          />
        ))}
      </div>
      <span className="text-xs text-destructive font-medium animate-pulse">
        Recording...
      </span>
    </div>
  );
}

// Live audio level indicator with semantic colors
function AudioLevelIndicator({ level }: { level: number }) {
  const getBarColor = () => {
    if (level < 0.3) return "bg-primary";
    if (level < 0.7) return "bg-accent";
    return "bg-destructive";
  };
  
  return (
    <div className="flex items-center gap-2 ml-2">
      <div className="w-24 h-2 bg-muted rounded-full overflow-hidden">
        <div 
          className={cn("h-full transition-all duration-75", getBarColor())}
          style={{ width: `${Math.min(level * 100, 100)}%` }}
        />
      </div>
      <span className="text-xs text-muted-foreground">
        {Math.round(level * 100)}%
      </span>
    </div>
  );
}

interface VoiceRecorderProps {
  onTranscript: (text: string) => void;
  className?: string;
}

export function VoiceRecorder({ onTranscript, className }: VoiceRecorderProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [audioLevel, setAudioLevel] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  // Cleanup animation frame on unmount
  useEffect(() => {
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, []);

  const updateAudioLevel = () => {
    if (analyserRef.current) {
      const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
      analyserRef.current.getByteFrequencyData(dataArray);
      const average = dataArray.reduce((a, b) => a + b, 0) / dataArray.length;
      setAudioLevel(average / 255);
      animationFrameRef.current = requestAnimationFrame(updateAudioLevel);
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          sampleRate: 16000,
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true,
        } 
      });
      
      // Set up audio analyser for level visualization
      const audioContext = new AudioContext();
      const source = audioContext.createMediaStreamSource(stream);
      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);
      analyserRef.current = analyser;
      
      // Start updating audio level
      updateAudioLevel();
      
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: MediaRecorder.isTypeSupported("audio/webm") ? "audio/webm" : "audio/mp4",
      });
      
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const blob = new Blob(chunksRef.current, { type: mediaRecorder.mimeType });
        stream.getTracks().forEach(track => track.stop());
        
        // Stop audio level updates
        if (animationFrameRef.current) {
          cancelAnimationFrame(animationFrameRef.current);
        }
        analyserRef.current = null;
        setAudioLevel(0);
        
        await transcribeAudio(blob, mediaRecorder.mimeType);
      };

      mediaRecorder.start(1000);
      setIsRecording(true);
      
      toast({
        title: "🎙️ Recording started",
        description: "Speak clearly into your microphone.",
      });
    } catch (error: any) {
      console.error("Error starting recording:", error);
      toast({
        title: "Microphone Error",
        description: "Could not access microphone. Please check permissions.",
        variant: "destructive",
      });
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const transcribeAudio = async (blob: Blob, mimeType: string) => {
    setIsTranscribing(true);
    
    try {
      // Convert blob to base64
      const buffer = await blob.arrayBuffer();
      const base64 = btoa(
        new Uint8Array(buffer).reduce((data, byte) => data + String.fromCharCode(byte), "")
      );

      const { data, error } = await supabase.functions.invoke("transcribe-audio", {
        body: { audio: base64, mimeType },
      });

      if (error) throw error;

      if (data.text) {
        onTranscript(data.text);
        toast({
          title: "Transcription complete",
          description: "Your speech has been converted to text.",
        });
      } else {
        toast({
          title: "No speech detected",
          description: "Please try recording again.",
          variant: "destructive",
        });
      }
    } catch (error: any) {
      console.error("Transcription error:", error);
      toast({
        title: "Transcription Error",
        description: error.message || "Failed to transcribe audio. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsTranscribing(false);
    }
  };

  return (
    <div className={cn("flex items-center gap-2 flex-wrap", className)}>
      {isTranscribing ? (
        <Button variant="outline" disabled className="gap-2">
          <Loader2 className="h-4 w-4 animate-spin" />
          Transcribing...
        </Button>
      ) : isRecording ? (
        <>
          <Button
            variant="destructive"
            onClick={stopRecording}
            className="gap-2"
          >
            <Square className="h-4 w-4" />
            Stop Recording
          </Button>
          <RecordingIndicator />
          <AudioLevelIndicator level={audioLevel} />
        </>
      ) : (
        <Button
          variant="outline"
          onClick={startRecording}
          className="gap-2"
        >
          <Mic className="h-4 w-4" />
          Voice Input
        </Button>
      )}
    </div>
  );
}
