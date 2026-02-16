import { useEffect } from "react";

export default function YouTubeCallbackPage() {
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get("code");
    if (code && window.opener) {
      window.opener.postMessage({ type: "youtube-oauth-callback", code }, window.location.origin);
      window.close();
    }
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <p className="text-muted-foreground">Connecting YouTube... This window will close automatically.</p>
    </div>
  );
}
