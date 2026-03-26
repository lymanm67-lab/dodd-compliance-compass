import { createRoot } from "react-dom/client";
import { ThemeProvider } from "./hooks/useTheme";
import { ColorThemeProvider } from "./hooks/useColorTheme";
import App from "./App.tsx";
import { clearBrowserCaches, shouldRegisterServiceWorker } from "./lib/cache";
import "./index.css";

const isPreviewHost = (() => {
  const { hostname, search } = window.location;
  return (
    hostname.includes("id-preview--") ||
    hostname.includes("lovableproject.com") ||
    hostname.includes("lovable.app") ||
    search.includes("__lovable_token")
  );
})();

const isInIframe = (() => {
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
})();

async function setupApp() {
  const shouldUseServiceWorker = !isPreviewHost && !isInIframe && shouldRegisterServiceWorker();

  if (shouldUseServiceWorker) {
    if ("serviceWorker" in navigator) {
      await navigator.serviceWorker.register("/sw.js");
    }
  } else {
    await clearBrowserCaches({ unregisterServiceWorkers: true });
  }

  createRoot(document.getElementById("root")!).render(
    <ThemeProvider>
      <ColorThemeProvider>
        <App />
      </ColorThemeProvider>
    </ThemeProvider>
  );
}

void setupApp();
