import { ReactNode } from "react";
import { AppHeader } from "@/components/AppHeader";
import { AppSidebar } from "@/components/AppSidebar";
import { SidebarProvider } from "@/components/ui/sidebar";
import { DateTimeDisplay } from "@/components/DateTimeDisplay";
import { PresentationModeBanner } from "@/components/PresentationModeBanner";
import { DemoModeBanner } from "@/components/DemoModeBanner";

interface AppLayoutProps {
  children: ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background">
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
          
          <main className="flex-1">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
