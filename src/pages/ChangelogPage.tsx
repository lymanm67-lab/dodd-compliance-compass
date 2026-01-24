import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { AppChangelog } from "@/components/AppChangelog";
import { AppVersion, APP_VERSION, BUILD_DATE } from "@/components/AppVersion";
import { AdminCacheToggle } from "@/components/AdminCacheToggle";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Info, Settings } from "lucide-react";
import { PageSEOConfig } from "@/components/seo/PageSEO";

export default function ChangelogPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <PageSEOConfig page="snapshot" />
      <Header />
      
      <main className="flex-grow py-8 px-4">
        <div className="container mx-auto max-w-4xl">
          {/* Page Header */}
          <div className="text-center mb-8">
            <h1 className="text-3xl font-display font-bold text-foreground mb-2">
              App Updates & Changelog
            </h1>
            <p className="text-muted-foreground">
              Stay informed about new features, bug fixes, and improvements
            </p>
          </div>

          {/* Current Version Info */}
          <Card className="mb-8 bg-primary/5 border-primary/20">
            <CardContent className="py-6">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                    <Info className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Current Version</p>
                    <p className="text-2xl font-bold text-foreground">v{APP_VERSION}</p>
                  </div>
                </div>
                <div className="text-center sm:text-right">
                  <p className="text-sm text-muted-foreground">Last Updated</p>
                  <p className="font-medium text-foreground">{BUILD_DATE}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Changelog */}
          <div className="mb-8">
            <AppChangelog maxHeight="600px" />
          </div>

          {/* App Settings Section */}
          <div className="mb-8">
            <h2 className="text-xl font-display font-semibold text-foreground mb-4 flex items-center gap-2">
              <Settings className="h-5 w-5 text-primary" />
              App Settings
            </h2>
            <AdminCacheToggle />
          </div>

          {/* System Info */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">System Information</CardTitle>
              <CardDescription>Technical details about your app installation</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">App Version</span>
                <AppVersion variant="badge" />
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Build Date</span>
                <span className="font-medium">{BUILD_DATE}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Platform</span>
                <span className="font-medium">
                  {typeof window !== 'undefined' && (window.matchMedia('(display-mode: standalone)').matches ? 'Installed App' : 'Web Browser')}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Service Worker</span>
                <Badge variant="outline" className="text-xs">
                  {typeof navigator !== 'undefined' && 'serviceWorker' in navigator ? 'Active' : 'Not Available'}
                </Badge>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  );
}
