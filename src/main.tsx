import { createRoot } from "react-dom/client";
import { ThemeProvider } from "./hooks/useTheme";
import { ColorThemeProvider } from "./hooks/useColorTheme";
import App from "./App.tsx";
import { clearBrowserCaches, ensureFreshPreviewLoad, isPreviewHost, shouldRegisterServiceWorker } from "./lib/cache";
import "@fontsource/archivo-black/400.css";
import "@fontsource/hind/400.css";
import "@fontsource/hind/500.css";
import "@fontsource/hind/600.css";
import "@fontsource/hind/700.css";
import "./index.css";

declare const __APP_BUILD_ID__: string;

const previewHost = isPreviewHost();

const isInIframe = (() => {
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
})();

async function setupApp() {
  if (ensureFreshPreviewLoad(__APP_BUILD_ID__)) {
    return;
  }

  const shouldUseServiceWorker = !previewHost && !isInIframe && shouldRegisterServiceWorker();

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
