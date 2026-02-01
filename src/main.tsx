import { createRoot } from "react-dom/client";
import { ThemeProvider } from "./hooks/useTheme";
import { ColorThemeProvider } from "./hooks/useColorTheme";
import App from "./App.tsx";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <ThemeProvider>
    <ColorThemeProvider>
      <App />
    </ColorThemeProvider>
  </ThemeProvider>
);
