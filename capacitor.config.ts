import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'app.lovable.5fee2fa3b5ed4c77a25f5425e457197e',
  appName: 'FocusOS',
  webDir: 'dist',
  server: {
    url: 'https://5fee2fa3-b5ed-4c77-a25f-5425e457197e.lovableproject.com?forceHideBadge=true',
    cleartext: true
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 2000,
      backgroundColor: "#1a1a2e",
      showSpinner: false,
    },
    StatusBar: {
      style: "dark",
      backgroundColor: "#1a1a2e"
    }
  }
};

export default config;
