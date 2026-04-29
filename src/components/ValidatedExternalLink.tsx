import { useEffect, useState } from "react";
import { ExternalLink, AlertTriangle, Loader2, CheckCircle2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";

type LinkStatus = "checking" | "ok" | "broken";

interface ValidatedExternalLinkProps {
  href: string;
  fallbackHref?: string;
  fallbackLabel?: string;
  title: string;
  description?: string;
  className?: string;
  iconClassName?: string;
}

// Module-level cache so we don't re-check the same URL on every mount.
const statusCache = new Map<string, { status: LinkStatus; effectiveHref: string }>();

/**
 * External link with built-in URL validation.
 * - Pings the URL via the `check-url` edge function (with browser UA, server-side).
 * - If the URL returns 4xx/5xx/error, falls back to `fallbackHref` (or disables the link
 *   and shows a "Link unavailable" badge if no fallback is provided).
 */
export function ValidatedExternalLink({
  href,
  fallbackHref,
  fallbackLabel = "Using backup link — primary site unavailable",
  title,
  description,
  className,
  iconClassName,
}: ValidatedExternalLinkProps) {
  const cached = statusCache.get(href);
  const [status, setStatus] = useState<LinkStatus>(cached?.status ?? "checking");
  const [effectiveHref, setEffectiveHref] = useState<string>(cached?.effectiveHref ?? href);

  useEffect(() => {
    if (cached) return;
    let cancelled = false;

    (async () => {
      try {
        // 1) First consult the weekly link-health table for an instant verdict
        const { data: health } = await supabase
          .from("link_health_status")
          .select("is_ok, consecutive_failures")
          .eq("url", href)
          .maybeSingle();

        if (cancelled) return;

        if (health && health.is_ok === false && (health.consecutive_failures ?? 0) >= 1) {
          // Known-broken from weekly check — flip to fallback immediately, skip live ping
          if (fallbackHref) {
            statusCache.set(href, { status: "broken", effectiveHref: fallbackHref });
            setStatus("broken");
            setEffectiveHref(fallbackHref);
          } else {
            statusCache.set(href, { status: "broken", effectiveHref: href });
            setStatus("broken");
          }
          return;
        }

        // 2) Otherwise do a live check via edge function
        const { data, error } = await supabase.functions.invoke("check-url", {
          body: { urls: [href] },
        });
        if (cancelled) return;
        const result = (data as { results?: { ok?: boolean }[] } | null)?.results?.[0];
        const ok = !error && result?.ok === true;
        if (ok) {
          statusCache.set(href, { status: "ok", effectiveHref: href });
          setStatus("ok");
          setEffectiveHref(href);
        } else if (fallbackHref) {
          statusCache.set(href, { status: "broken", effectiveHref: fallbackHref });
          setStatus("broken");
          setEffectiveHref(fallbackHref);
        } else {
          statusCache.set(href, { status: "broken", effectiveHref: href });
          setStatus("broken");
        }
      } catch {
        if (cancelled) return;
        // Fail open: assume the link works rather than blocking the user.
        setStatus("ok");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [href, fallbackHref, cached]);

  const isUnavailable = status === "broken" && !fallbackHref;

  const Inner = (
    <>
      {status === "checking" ? (
        <Loader2 className={cn("h-4 w-4 mt-0.5 flex-shrink-0 animate-spin text-muted-foreground", iconClassName)} />
      ) : isUnavailable ? (
        <AlertTriangle className={cn("h-4 w-4 mt-0.5 flex-shrink-0 text-amber-500", iconClassName)} />
      ) : (
        <ExternalLink className={cn("h-4 w-4 mt-0.5 flex-shrink-0", iconClassName)} />
      )}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-medium text-sm text-foreground">{title}</span>
          {status === "ok" && (
            <Badge variant="outline" className="h-5 px-1.5 gap-1 text-[10px] font-normal text-emerald-600 border-emerald-500/30">
              <CheckCircle2 className="h-2.5 w-2.5" /> Verified
            </Badge>
          )}
          {status === "broken" && fallbackHref && (
            <Badge variant="outline" className="h-5 px-1.5 gap-1 text-[10px] font-normal text-amber-600 border-amber-500/30">
              <AlertTriangle className="h-2.5 w-2.5" /> Backup link
            </Badge>
          )}
          {isUnavailable && (
            <Badge variant="outline" className="h-5 px-1.5 gap-1 text-[10px] font-normal text-amber-600 border-amber-500/30">
              <AlertTriangle className="h-2.5 w-2.5" /> Link unavailable
            </Badge>
          )}
        </div>
        {description && <div className="text-xs text-muted-foreground mt-0.5">{description}</div>}
        {status === "broken" && fallbackHref && (
          <div className="text-[11px] text-amber-600 mt-1">{fallbackLabel}</div>
        )}
        {isUnavailable && (
          <div className="text-[11px] text-amber-600 mt-1">
            This site is currently unreachable. Please try again later or visit{" "}
            <span className="underline">dodd.ohio.gov</span> directly.
          </div>
        )}
      </div>
    </>
  );

  const baseCls = cn(
    "flex items-start gap-3 p-3 rounded-lg border transition-colors",
    isUnavailable
      ? "border-amber-500/30 bg-amber-500/5 cursor-not-allowed opacity-80"
      : "border-rose-500/30 bg-background hover:bg-rose-500/10",
    className,
  );

  if (isUnavailable) {
    return (
      <div className={baseCls} aria-disabled="true">
        {Inner}
      </div>
    );
  }

  return (
    <a href={effectiveHref} target="_blank" rel="noopener noreferrer" className={baseCls}>
      {Inner}
    </a>
  );
}
