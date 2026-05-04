import { Link, useLocation } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

const LEGAL_SUBROUTES = [
  "/trust",
  "/hipaa-acknowledgment",
  "/terms",
  "/privacy",
  "/cookies",
  "/subprocessors",
];

export function BackToComplianceHub() {
  const { pathname } = useLocation();
  if (!LEGAL_SUBROUTES.includes(pathname)) return null;

  return (
    <div className="border-b bg-muted/30">
      <div className="max-w-6xl mx-auto px-4 py-2">
        <Link
          to="/compliance-legal"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-primary transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Compliance &amp; Legal Resources
        </Link>
      </div>
    </div>
  );
}
