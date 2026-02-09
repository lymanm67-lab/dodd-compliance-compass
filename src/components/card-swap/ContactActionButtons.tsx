import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Video, MonitorSmartphone, MessageCircle, Mail, Phone } from "lucide-react";

interface ContactActionButtonsProps {
  phone?: string | null;
  email?: string | null;
  zoomLink?: string | null;
  teamsLink?: string | null;
  whatsappNumber?: string | null;
  compact?: boolean;
}

export function ContactActionButtons({
  phone,
  email,
  zoomLink,
  teamsLink,
  whatsappNumber,
  compact = false,
}: ContactActionButtonsProps) {
  // Derive WhatsApp number from phone if not explicitly set
  const waNumber = whatsappNumber || phone;
  const waLink = waNumber
    ? `https://wa.me/${waNumber.replace(/[^0-9+]/g, "").replace(/^\+/, "")}`
    : null;

  const buttons = [
    {
      show: !!zoomLink,
      href: zoomLink || "",
      icon: Video,
      label: "Zoom",
      color: "text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/30",
    },
    {
      show: !!teamsLink,
      href: teamsLink || "",
      icon: MonitorSmartphone,
      label: "Teams",
      color: "text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-950/30",
    },
    {
      show: !!waLink,
      href: waLink || "",
      icon: MessageCircle,
      label: "WhatsApp",
      color: "text-green-600 hover:bg-green-50 dark:hover:bg-green-950/30",
    },
    {
      show: !!email,
      href: `mailto:${email}`,
      icon: Mail,
      label: "Email",
      color: "text-orange-600 hover:bg-orange-50 dark:hover:bg-orange-950/30",
    },
    {
      show: !!phone,
      href: `tel:${phone}`,
      icon: Phone,
      label: "Call",
      color: "text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/30",
    },
  ].filter(b => b.show);

  if (buttons.length === 0) return null;

  return (
    <TooltipProvider delayDuration={0}>
      <div className="flex items-center gap-1">
        {buttons.map(({ href, icon: Icon, label, color }) => (
          <Tooltip key={label}>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className={`h-7 w-7 p-0 ${color}`}
                asChild
              >
                <a href={href} target="_blank" rel="noopener noreferrer">
                  <Icon className={compact ? "h-3.5 w-3.5" : "h-4 w-4"} />
                </a>
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom" className="text-xs px-2 py-1">
              {label}
            </TooltipContent>
          </Tooltip>
        ))}
      </div>
    </TooltipProvider>
  );
}
