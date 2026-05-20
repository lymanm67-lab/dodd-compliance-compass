import { useTrialAccess } from "@/hooks/useTrialAccess";
import { Lock } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { ReactNode } from "react";

/**
 * Wrap admin-only routes/sections. Trial users see an upgrade card instead.
 */
export function TrialGate({ children, blockAdmin = false }: { children: ReactNode; blockAdmin?: boolean }) {
  const t = useTrialAccess();
  if (!blockAdmin || !t.isTrialUser) return <>{children}</>;

  return (
    <div className="max-w-2xl mx-auto p-6">
      <Card>
        <CardContent className="p-8 text-center space-y-4">
          <Lock className="w-12 h-12 mx-auto text-muted-foreground" />
          <h2 className="text-2xl font-bold">Admin tools available after upgrade</h2>
          <p className="text-muted-foreground">
            Your Enterprise trial includes full product access for your whole team. Admin & owner-only tools (workspace settings, billing, role management, Command Center) unlock when you convert to a paid Enterprise plan.
          </p>
          <div className="flex gap-2 justify-center pt-2">
            <Button asChild>
              <Link to="/pricing">Upgrade to Enterprise</Link>
            </Button>
            <Button asChild variant="outline">
              <a href="mailto:info@focuseddriven.com">Talk to sales</a>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
