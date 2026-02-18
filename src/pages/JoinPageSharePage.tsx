import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { usePageShareAudience } from "@/hooks/usePageShareBroadcast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Radio, Loader2, AlertCircle, Monitor } from "lucide-react";

export default function JoinPageSharePage() {
  const { code: urlCode } = useParams<{ code: string }>();
  const [inputCode, setInputCode] = useState(urlCode || "");
  const [activeCode, setActiveCode] = useState<string | null>(urlCode || null);
  const navigate = useNavigate();

  const { currentPath, isConnected, error } = usePageShareAudience(activeCode);

  const handleJoin = () => {
    const trimmed = inputCode.trim().toUpperCase();
    if (trimmed.length >= 4) {
      setActiveCode(trimmed);
      // Update URL without full navigation
      window.history.replaceState(null, "", `/join-page-share/${trimmed}`);
    }
  };

  // Build the iframe src from the current path
  const iframeSrc = currentPath
    ? `${window.location.origin}${currentPath}`
    : null;

  if (!activeCode) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="mx-auto mb-3 h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
              <Radio className="h-6 w-6 text-primary" />
            </div>
            <CardTitle>Join Page Share</CardTitle>
            <CardDescription>
              Enter the share code from your presenter to follow along live.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Input
              placeholder="Enter 6-character code"
              value={inputCode}
              onChange={(e) => setInputCode(e.target.value.toUpperCase())}
              className="text-center text-lg font-mono tracking-widest"
              maxLength={6}
              onKeyDown={(e) => e.key === "Enter" && handleJoin()}
            />
            <Button onClick={handleJoin} className="w-full" disabled={inputCode.length < 4}>
              Join Session
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="mx-auto mb-3 h-12 w-12 rounded-full bg-destructive/10 flex items-center justify-center">
              <AlertCircle className="h-6 w-6 text-destructive" />
            </div>
            <CardTitle>Session Unavailable</CardTitle>
            <CardDescription>{error}</CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              variant="outline"
              className="w-full"
              onClick={() => {
                setActiveCode(null);
                setInputCode("");
              }}
            >
              Try Another Code
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!isConnected) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-muted-foreground">Connecting to session...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col">
      {/* Minimal top bar */}
      <div className="bg-primary text-primary-foreground px-4 py-2 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-2">
          <Monitor className="h-4 w-4" />
          <span className="text-sm font-medium">Following presenter</span>
          <Badge variant="secondary" className="bg-primary-foreground/20 text-primary-foreground border-0 gap-1">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-destructive opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-destructive" />
            </span>
            Live
          </Badge>
        </div>
        <Badge variant="outline" className="font-mono text-primary-foreground border-primary-foreground/30">
          {activeCode}
        </Badge>
      </div>

      {/* Iframe showing the presenter's current page */}
      {iframeSrc && (
        <iframe
          key={iframeSrc}
          src={iframeSrc}
          className="flex-1 w-full border-0"
          title="Shared page view"
          sandbox="allow-scripts allow-same-origin allow-popups allow-forms"
        />
      )}
    </div>
  );
}
