import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  BusinessCardForm, 
  BusinessCardQR, 
  QRScanner, 
  ScannedContactsList,
  MemberNetwork 
} from "@/components/card-swap";
import { useAuth } from "@/hooks/useAuth";
import { QrCode, ScanLine, Users, Network, CreditCard } from "lucide-react";
import { SEOHead } from "@/components/SEOHead";

export default function CardSwapPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuth();
  const activeTab = searchParams.get("tab") || "scan";

  const handleTabChange = (value: string) => {
    setSearchParams({ tab: value });
  };

  return (
    <>
      <SEOHead
        title="Card Swap - Digital Business Card Exchange"
        description="Create and share your digital business card via QR code. Scan contacts and build your professional network."
      />
      
      <div className="container mx-auto py-6 px-4 max-w-4xl">
        <div className="mb-6">
          <h1 className="text-2xl sm:text-3xl font-bold flex items-center gap-2">
            <CreditCard className="h-7 w-7 text-primary" />
            Card Swap
          </h1>
          <p className="text-muted-foreground mt-1">
            Exchange contact information instantly with QR codes
          </p>
        </div>

        <Tabs value={activeTab} onValueChange={handleTabChange}>
          <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4 mb-6">
            <TabsTrigger value="scan" className="gap-2">
              <ScanLine className="h-4 w-4" />
              <span className="hidden sm:inline">Scan</span>
            </TabsTrigger>
            <TabsTrigger value="card" className="gap-2">
              <QrCode className="h-4 w-4" />
              <span className="hidden sm:inline">My Card</span>
            </TabsTrigger>
            <TabsTrigger value="contacts" className="gap-2">
              <Users className="h-4 w-4" />
              <span className="hidden sm:inline">Contacts</span>
            </TabsTrigger>
            <TabsTrigger value="network" className="gap-2">
              <Network className="h-4 w-4" />
              <span className="hidden sm:inline">Network</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="scan" className="space-y-6">
            <QRScanner />
          </TabsContent>

          <TabsContent value="card" className="space-y-6">
            {user ? (
              <div className="grid gap-6 lg:grid-cols-2">
                <BusinessCardForm />
                <BusinessCardQR />
              </div>
            ) : (
              <div className="text-center py-12">
                <QrCode className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
                <h2 className="text-xl font-semibold mb-2">Sign in to create your card</h2>
                <p className="text-muted-foreground mb-4">
                  Create a digital business card to share via QR code
                </p>
                <a 
                  href="/auth" 
                  className="inline-flex items-center justify-center rounded-lg bg-primary px-6 py-3 text-primary-foreground hover:bg-primary/90"
                >
                  Sign In
                </a>
              </div>
            )}
          </TabsContent>

          <TabsContent value="contacts" className="space-y-6">
            {user ? (
              <ScannedContactsList />
            ) : (
              <div className="text-center py-12">
                <Users className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
                <h2 className="text-xl font-semibold mb-2">Sign in to view contacts</h2>
                <p className="text-muted-foreground mb-4">
                  Save and manage your scanned contacts
                </p>
                <a 
                  href="/auth" 
                  className="inline-flex items-center justify-center rounded-lg bg-primary px-6 py-3 text-primary-foreground hover:bg-primary/90"
                >
                  Sign In
                </a>
              </div>
            )}
          </TabsContent>

          <TabsContent value="network" className="space-y-6">
            {user ? (
              <MemberNetwork />
            ) : (
              <div className="text-center py-12">
                <Network className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
                <h2 className="text-xl font-semibold mb-2">Sign in to access your network</h2>
                <p className="text-muted-foreground mb-4">
                  Connect with other app users and build your professional network
                </p>
                <a 
                  href="/auth" 
                  className="inline-flex items-center justify-center rounded-lg bg-primary px-6 py-3 text-primary-foreground hover:bg-primary/90"
                >
                  Sign In
                </a>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </>
  );
}
