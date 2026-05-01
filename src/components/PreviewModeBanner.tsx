import { Eye } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";

export function PreviewModeBanner() {
  const location = useLocation();
  // Strip the preview param so users return here after sign-in
  const params = new URLSearchParams(location.search);
  params.delete("preview");
  const cleanQuery = params.toString();
  const returnTo = `${location.pathname}${cleanQuery ? `?${cleanQuery}` : ""}`;

  return (
    <div className="mb-4 rounded-lg border border-amber-300 bg-gradient-to-r from-amber-50 to-yellow-50 px-4 py-3 shadow-sm">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm text-amber-900">
          <Eye className="h-4 w-4 flex-shrink-0" />
          <span>
            <strong>Read-only preview.</strong> You're exploring this feature with sample data.
          </span>
        </div>
        <Link to={`/auth?redirect=${encodeURIComponent(returnTo)}`}>
          <Button size="sm" className="bg-amber-600 hover:bg-amber-700 text-white">
            Sign in to use this feature
          </Button>
        </Link>
      </div>
    </div>
  );
}
