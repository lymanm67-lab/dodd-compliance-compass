import { ReactNode } from "react";
import { useIsMobile } from "@/hooks/use-mobile";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { Header } from "@/components/Header";
import { DemoModeBanner } from "@/components/DemoModeBanner";

interface AppLayoutProps {
  children: ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  const isMobile = useIsMobile();

  // Mobile: Use the traditional top header
  if (isMobile) {
    return (
      <div className="min-h-screen flex flex-col w-full">
        <Header />
        <main className="flex-1">
          {children}
        </main>
      </div>
    );
  }

  // Desktop: Use sidebar layout
  return (
    <SidebarProvider defaultOpen={true}>
      <AppSidebar />
      <SidebarInset>
        <DemoModeBanner />
        <main className="flex-1">
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
