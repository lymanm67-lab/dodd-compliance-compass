import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import { Mic, Square, Loader2, Upload, FileAudio, Copy, Download } from "lucide-react";
import { cn } from "@/lib/utils";

interface AudioTranscriptionProps {
  onTranscript?: (text: string) => void;
  className?: string;
  showCard?: boolean;
}

export function AudioTranscription({ onTranscript, className, showCard = true }: AudioTranscriptionProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [transcript, setTranscript] = useState("");
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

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
        await transcribeAudio(blob, mediaRecorder.mimeType);
      };

      mediaRecorder.start(1000);
      setIsRecording(true);
      
      toast({
        title: "Recording started",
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

      const { data, error } = await supabase.functions.invoke("transcribe-audio", {
        body: { audio: base64, mimeType },
      });

      if (error) throw error;

      if (data.text) {
        setTranscript(data.text);
        onTranscript?.(data.text);
        toast({
          title: "Transcription complete",
          description: "Your audio has been converted to text.",
        });
      } else {
        toast({
          title: "No speech detected",
          description: "Please try again with clearer audio.",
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
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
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
      <div className="flex flex-wrap gap-3">
        {isTranscribing ? (
          <Button variant="outline" disabled className="gap-2">
            <Loader2 className="h-4 w-4 animate-spin" />
            Transcribing...
          </Button>
        ) : isRecording ? (
          <Button
            variant="destructive"
            onClick={stopRecording}
            className="gap-2 animate-pulse-urgent"
          >
            <Square className="h-4 w-4" />
            Stop Recording
          </Button>
        ) : (
          <Button
            variant="outline"
            onClick={startRecording}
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

      {transcript && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <FileAudio className="h-4 w-4" />
              <span>Transcription Result</span>
            </div>
            <div className="flex gap-2">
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
            onChange={(e) => setTranscript(e.target.value)}
            rows={6}
            className="resize-none"
            placeholder="Transcription will appear here..."
          />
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
          Audio Transcription
        </CardTitle>
        <CardDescription>
          Record audio or upload a file to convert speech to text
        </CardDescription>
      </CardHeader>
      <CardContent>
        {content}
      </CardContent>
    </Card>
  );
}