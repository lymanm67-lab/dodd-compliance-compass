import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import { 
  Mic, 
  Square, 
  Loader2, 
  Upload, 
  FileAudio, 
  Copy, 
  Download, 
  MicOff, 
  CheckCircle2,
  Sparkles,
  AlertCircle
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";

interface AudioTranscriptionProps {
  onTranscript?: (text: string) => void;
  className?: string;
  showCard?: boolean;
}

type MicPermissionStatus = "prompt" | "granted" | "denied" | "checking";

function pickSupportedAudioMimeType(): string | undefined {
  // Safari support is inconsistent; let the browser pick if none matches.
  const candidates = [
    "audio/webm;codecs=opus",
    "audio/webm",
    "audio/mp4",
    "audio/mpeg",
    "audio/ogg;codecs=opus",
    "audio/ogg",
  ];

  if (typeof MediaRecorder === "undefined" || !MediaRecorder.isTypeSupported) return undefined;
  return candidates.find((t) => MediaRecorder.isTypeSupported(t));
}

export function AudioTranscription({ onTranscript, className, showCard = true }: AudioTranscriptionProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [isPolishing, setIsPolishing] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [micPermission, setMicPermission] = useState<MicPermissionStatus>("checking");
  const [recordingTime, setRecordingTime] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const recordingTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Check microphone permission on mount
  useEffect(() => {
    checkMicrophonePermission();
  }, []);

  // Recording timer
  useEffect(() => {
    if (isRecording) {
      recordingTimerRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
    } else {
      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current);
      }
      setRecordingTime(0);
    }
    return () => {
      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current);
      }
    };
  }, [isRecording]);

  const checkMicrophonePermission = async () => {
    try {
      // Check if permission API is available
      if (navigator.permissions && navigator.permissions.query) {
        const result = await navigator.permissions.query({ name: "microphone" as PermissionName });
        setMicPermission(result.state as MicPermissionStatus);
        
        // Listen for permission changes
        result.addEventListener("change", () => {
          setMicPermission(result.state as MicPermissionStatus);
        });
      } else {
        // Fallback: assume we need to prompt
        setMicPermission("prompt");
      }
    } catch (error) {
      // Firefox doesn't support microphone permission query
      setMicPermission("prompt");
    }
  };

  const requestMicrophoneAccess = async () => {
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error(
          "Microphone access is not available in this browser/environment. Please use a modern browser (Chrome/Edge/Firefox/Safari) and ensure the site is loaded over HTTPS."
        );
      }
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach(track => track.stop()); // Stop immediately, just testing
      setMicPermission("granted");
      toast({
        title: "Microphone Access Granted",
        description: "You can now record audio for transcription.",
      });
    } catch (error: any) {
      console.error("Microphone permission denied:", error);
      setMicPermission("denied");
      toast({
        title: "Microphone Access Denied",
        description: "Please enable microphone access in your browser settings.",
        variant: "destructive",
      });
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const startRecording = async () => {
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error(
          "Microphone access is not available in this browser/environment. Please use a modern browser (Chrome/Edge/Firefox/Safari) and ensure the site is loaded over HTTPS."
        );
      }

      if (typeof MediaRecorder === "undefined") {
        throw new Error(
          "Audio recording is not supported in this browser. Please try Chrome/Edge/Firefox, or upload an audio file instead."
        );
      }

      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          sampleRate: 16000,
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        } 
      });
      
      setMicPermission("granted");

      const supportedMimeType = pickSupportedAudioMimeType();
      
      // If we force an unsupported mimeType, MediaRecorder constructor throws.
      // Passing no mimeType lets the browser pick the best available container/codec.
      const mediaRecorder = supportedMimeType
        ? new MediaRecorder(stream, { mimeType: supportedMimeType })
        : new MediaRecorder(stream);
      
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
        
        if (blob.size < 1000) {
          toast({
            title: "Recording Too Short",
            description: "Please record for at least a few seconds.",
            variant: "destructive",
          });
          return;
        }
        
        await transcribeAudio(blob, mediaRecorder.mimeType);
      };

      mediaRecorder.start(1000);
      setIsRecording(true);
      
      toast({
        title: "Recording Started",
        description: "Speak clearly into your microphone. Click Stop when finished.",
      });
    } catch (error: any) {
      console.error("Error starting recording:", error);
      setMicPermission("denied");
      toast({
        title: "Microphone Error",
        description: error.message || "Could not access microphone. Please check permissions.",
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

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const validTypes = ["audio/webm", "audio/mp3", "audio/mpeg", "audio/wav", "audio/mp4", "audio/m4a"];
    if (!validTypes.some(type => file.type.includes(type.split("/")[1]))) {
      toast({
        title: "Invalid file type",
        description: "Please upload an audio file (MP3, WAV, M4A, or WebM).",
        variant: "destructive",
      });
      return;
    }

    if (file.size > 25 * 1024 * 1024) {
      toast({
        title: "File too large",
        description: "Please upload an audio file smaller than 25MB.",
        variant: "destructive",
      });
      return;
    }

    await transcribeAudio(file, file.type);
  };

  const transcribeAudio = async (blob: Blob, mimeType: string) => {
    setIsTranscribing(true);
    
    try {
      const buffer = await blob.arrayBuffer();
      const base64 = btoa(
        new Uint8Array(buffer).reduce((data, byte) => data + String.fromCharCode(byte), "")
      );

      console.log("Sending audio for transcription, size:", blob.size, "type:", mimeType);

      const { data, error } = await supabase.functions.invoke("transcribe-audio", {
        body: { audio: base64, mimeType },
      });

      if (error) {
        console.error("Transcription error:", error);
        throw new Error(error.message || "Transcription failed");
      }

      if (data.error) {
        throw new Error(data.error);
      }

      if (data.noSpeech || !data.text) {
        toast({
          title: "No Speech Detected",
          description: "Could not detect clear speech. Please speak louder and closer to your microphone.",
          variant: "destructive",
        });
        return;
      }

      setTranscript(data.text);
      onTranscript?.(data.text);
      toast({
        title: "Transcription Complete",
        description: "Your audio has been converted to text. You can edit or polish it with FocusOS.",
      });
    } catch (error: any) {
      console.error("Transcription error:", error);
      toast({
        title: "Transcription Error",
        description: error.message || "Failed to transcribe audio. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsTranscribing(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const polishWithFocusOS = async () => {
    if (!transcript.trim()) return;
    
    setIsPolishing(true);
    
    try {
      const { data, error } = await supabase.functions.invoke("compliance-ai", {
        body: {
          prompt: `Please correct the grammar, spelling, and punctuation in the following transcribed text. 
Keep the original meaning and tone intact. Make it professional and clear.
Only return the corrected text, no explanations.

Original text:
${transcript}`,
          context: "grammar_correction",
        },
      });

      if (error) throw error;

      if (data?.response) {
        setTranscript(data.response);
        onTranscript?.(data.response);
        toast({
          title: "Text Polished",
          description: "Grammar and spelling have been corrected by FocusOS.",
        });
      }
    } catch (error: any) {
      console.error("Polish error:", error);
      toast({
        title: "Polish Failed",
        description: "Could not connect to FocusOS. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsPolishing(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(transcript);
    toast({
      title: "Copied!",
      description: "Transcript copied to clipboard.",
    });
  };

  const downloadTranscript = () => {
    const blob = new Blob([transcript], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `transcript-${new Date().toISOString().split("T")[0]}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const content = (
    <div className={cn("space-y-4", className)}>
      {/* Microphone Permission Setup */}
      {micPermission === "denied" && (
        <Alert variant="destructive">
          <MicOff className="h-4 w-4" />
          <AlertTitle>Microphone Access Blocked</AlertTitle>
          <AlertDescription>
            Please enable microphone access in your browser settings to record audio.
            Click the lock icon in your address bar and allow microphone access.
          </AlertDescription>
        </Alert>
      )}
      
      {micPermission === "prompt" && (
        <Alert className="border-primary/50 bg-primary/5">
          <Mic className="h-4 w-4 text-primary" />
          <AlertTitle>Microphone Setup Required</AlertTitle>
          <AlertDescription className="flex flex-col gap-3">
            <span>To transcribe your voice, we need access to your microphone.</span>
            <Button 
              onClick={requestMicrophoneAccess}
              size="sm"
              className="w-fit gap-2"
            >
              <Mic className="h-4 w-4" />
              Enable Microphone
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {micPermission === "granted" && !isRecording && !isTranscribing && (
        <Alert className="border-emerald-500/50 bg-emerald-500/5">
          <CheckCircle2 className="h-4 w-4 text-emerald-500" />
          <AlertTitle className="text-emerald-600">Microphone Ready</AlertTitle>
          <AlertDescription>
            Click "Record Audio" and speak clearly. Your voice will be transcribed to text.
          </AlertDescription>
        </Alert>
      )}

      {/* Recording Controls */}
      <div className="flex flex-wrap gap-3 items-center">
        {isTranscribing ? (
          <Button variant="outline" disabled className="gap-2">
            <Loader2 className="h-4 w-4 animate-spin" />
            Transcribing...
          </Button>
        ) : isRecording ? (
          <div className="flex items-center gap-3">
            <Button
              variant="destructive"
              onClick={stopRecording}
              className="gap-2"
            >
              <Square className="h-4 w-4" />
              Stop Recording
            </Button>
            <div className="flex items-center gap-2 px-3 py-2 bg-red-500/10 rounded-md">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
              <span className="text-sm font-mono text-red-600">{formatTime(recordingTime)}</span>
            </div>
          </div>
        ) : (
          <Button
            variant="outline"
            onClick={async () => {
              // Some browsers won't show the permission prompt unless we explicitly
              // request access from a user gesture.
              if (micPermission === "prompt") {
                await requestMicrophoneAccess();
              }
              await startRecording();
            }}
            disabled={micPermission === "denied" || micPermission === "checking"}
            className="gap-2"
          >
            <Mic className="h-4 w-4" />
            Record Audio
          </Button>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept="audio/*"
          onChange={handleFileUpload}
          className="hidden"
        />
        
        <Button
          variant="outline"
          onClick={() => fileInputRef.current?.click()}
          disabled={isTranscribing || isRecording}
          className="gap-2"
        >
          <Upload className="h-4 w-4" />
          Upload Audio
        </Button>
      </div>

      {/* Transcript Result */}
      {transcript && (
        <div className="space-y-3">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <FileAudio className="h-4 w-4" />
              <span>Transcription Result</span>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button 
                variant="secondary" 
                size="sm" 
                onClick={polishWithFocusOS}
                disabled={isPolishing}
                className="gap-1 bg-gradient-to-r from-primary/20 to-accent/20 hover:from-primary/30 hover:to-accent/30"
              >
                {isPolishing ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Sparkles className="h-4 w-4 text-primary" />
                )}
                Polish with Compass
              </Button>
              <Button variant="ghost" size="sm" onClick={copyToClipboard} className="gap-1">
                <Copy className="h-4 w-4" />
                Copy
              </Button>
              <Button variant="ghost" size="sm" onClick={downloadTranscript} className="gap-1">
                <Download className="h-4 w-4" />
                Download
              </Button>
            </div>
          </div>
          <Textarea
            value={transcript}
            onChange={(e) => {
              setTranscript(e.target.value);
              onTranscript?.(e.target.value);
            }}
            rows={6}
            className="resize-none"
            placeholder="Transcription will appear here..."
          />
          <p className="text-xs text-muted-foreground">
            Edit the text above manually, or click "Polish with Compass" to auto-correct grammar and spelling.
          </p>
        </div>
      )}
    </div>
  );

  if (!showCard) return content;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileAudio className="h-5 w-5 text-primary" />
          Voice Transcription
        </CardTitle>
        <CardDescription>
          Record your voice or upload an audio file — Compass will transcribe and polish it
        </CardDescription>
      </CardHeader>
      <CardContent>
        {content}
      </CardContent>
    </Card>
  );
}
