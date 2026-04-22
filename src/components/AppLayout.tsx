import { ReactNode } from "react";
import { AppHeader } from "@/components/AppHeader";
import { AppSidebar } from "@/components/AppSidebar";
import { MobileBottomNav } from "@/components/MobileBottomNav";
import { SidebarProvider, SidebarTrigger, useSidebar } from "@/components/ui/sidebar";
import { DateTimeDisplay } from "@/components/DateTimeDisplay";
import { PresentationModeBanner } from "@/components/PresentationModeBanner";
import { DemoModeBanner } from "@/components/DemoModeBanner";
import { PathwayCoach } from "@/components/PathwayCoach";
import { PathwayBanner } from "@/components/PathwayBanner";
import { cn } from "@/lib/utils";

interface AppLayoutProps {
  children: ReactNode;
}

function SidebarToggleButton() {
  const { state } = useSidebar();
  const isCollapsed = state === "collapsed";

  return (
    <div
      className={cn(
        "fixed left-0 top-1/2 -translate-y-1/2 z-50 transition-opacity duration-200 hidden md:block",
        isCollapsed ? "opacity-100" : "opacity-0 pointer-events-none"
      )}
    >
      <SidebarTrigger 
        className="h-10 w-6 rounded-l-none rounded-r-md bg-sidebar border border-l-0 border-sidebar-border hover:bg-sidebar-accent shadow-md"
      />
    </div>
  );
}

export function AppLayout({ children }: AppLayoutProps) {
  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background">
        {/* Floating sidebar toggle when collapsed */}
        <SidebarToggleButton />
        
        {/* Sidebar - hidden on mobile, visible on tablet+ */}
        <div className="hidden md:block">
          <AppSidebar />
        </div>
        
        {/* Main content area */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Demo Mode Banner - shown when demo mode is active */}
          <DemoModeBanner />
          
          {/* Presentation Mode Banner */}
          <PresentationModeBanner />
          
          {/* Mobile header only */}
          <div className="md:hidden">
            <AppHeader />
          </div>
          
          {/* Date and Time Display - only on desktop (sidebar layout) */}
          <div className="hidden md:block">
            <DateTimeDisplay />
          </div>
          
          {/* Permanent inline banner for users on My Pathway destination pages */}
          <PathwayBanner />

          <main className="flex-1 pb-16 md:pb-0" role="main" aria-label="Main content">
            <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-primary focus:text-primary-foreground focus:rounded">
              Skip to main content
            </a>
            <div id="main-content">
              {children}
            </div>
          </main>
        </div>
        
        {/* Mobile Bottom Tab Bar */}
        <MobileBottomNav />

        {/* Floating helper for users navigating from My Pathway */}
        <PathwayCoach />
      </div>
    </SidebarProvider>
  );
}
