import { ReactNode } from "react";
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { Menu } from "lucide-react";
import fdcLogo from "@/assets/fdc-app-logo.png";
import { Link } from "react-router-dom";

interface AppLayoutProps {
  children: ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  return (
    <SidebarProvider defaultOpen={true}>
      <AppSidebar />
      <SidebarInset>
        {/* Mobile header with hamburger menu */}
        <header className="flex md:hidden items-center gap-3 px-4 py-3 border-b border-border bg-background sticky top-0 z-40">
          <SidebarTrigger className="h-9 w-9">
            <Menu className="h-5 w-5" />
            <span className="sr-only">Open menu</span>
          </SidebarTrigger>
          <Link to="/" className="flex items-center gap-2">
            <img 
              src={fdcLogo} 
              alt="FDC" 
              className="h-7 w-7 object-contain"
            />
            <span className="font-display font-bold text-foreground">
              FDC Compass
            </span>
          </Link>
        </header>
        <main className="flex-1">
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
