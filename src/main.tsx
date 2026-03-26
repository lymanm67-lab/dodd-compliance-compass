import { createRoot } from "react-dom/client";
import { ThemeProvider } from "./hooks/useTheme";
import { ColorThemeProvider } from "./hooks/useColorTheme";
import App from "./App.tsx";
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

async function clearPreviewCaching() {
  if ("serviceWorker" in navigator) {
    const registrations = await navigator.serviceWorker.getRegistrations();
    await Promise.all(registrations.map((registration) => registration.unregister()));
  }

  if ("caches" in window) {
    const cacheNames = await caches.keys();
    await Promise.all(cacheNames.map((cacheName) => caches.delete(cacheName)));
  }
}

async function setupApp() {
  if (isPreviewHost || isInIframe) {
    await clearPreviewCaching();
  } else {
    const { registerSW } = await import("virtual:pwa-register");
    registerSW({ immediate: true });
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
