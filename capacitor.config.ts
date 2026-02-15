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
      launchShowDuration: 2500,
      launchAutoHide: true,
      backgroundColor: "#0a1628",
      androidSplashResourceName: "splash",
      androidScaleType: "CENTER_CROP",
      showSpinner: true,
      spinnerColor: "#2563EB",
      splashFullScreen: true,
      splashImmersive: true,
    },
    StatusBar: {
      style: "DARK",
      backgroundColor: "#0a1628",
      overlaysWebView: false,
    },
    PushNotifications: {
      presentationOptions: ["badge", "sound", "alert"],
    },
    Keyboard: {
      resize: "body",
      resizeOnFullScreen: true,
    },
    LocalNotifications: {
      smallIcon: "ic_stat_icon",
      iconColor: "#2563EB",
    },
  },
  android: {
    allowMixedContent: true,
    backgroundColor: "#0a1628",
  },
  ios: {
    contentInset: "automatic",
    backgroundColor: "#0a1628",
    preferredContentMode: "mobile",
  },
};

export default config;
