import { useState } from "react";
import { Check, ChevronDown, Plus, Building2, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { useAgencyProfiles, AgencyProfile } from "@/hooks/useAgencyProfiles";
import { PROVIDER_TYPE_CONFIG, ProviderTypeId } from "@/constants/providerTypes";
import { speakText } from "@/lib/speechUtils";
import { cn } from "@/lib/utils";
import { useAgencyProfiles, AgencyProfile } from "@/hooks/useAgencyProfiles";
import { PROVIDER_TYPE_CONFIG, ProviderTypeId } from "@/constants/providerTypes";
import { speakText } from "@/lib/speechUtils";
import { cn } from "@/lib/utils";

interface AgencyProfileSwitcherProps {
  onAddNew?: () => void;
  className?: string;
  showTTSHint?: boolean;
}

export function AgencyProfileSwitcher({ 
  onAddNew, 
  className,
  showTTSHint = false 
}: AgencyProfileSwitcherProps) {
  const { profiles, activeProfile, setActiveProfile, isLoading } = useAgencyProfiles();
  const [open, setOpen] = useState(false);
  const [showAddConfirm, setShowAddConfirm] = useState(false);

  const handleSwitchProfile = (profile: AgencyProfile) => {
    setActiveProfile(profile);
    setOpen(false);
    
    const config = PROVIDER_TYPE_CONFIG[profile.provider_type];
    if (showTTSHint) {
      speakText(`Switched to ${profile.profile_name}, a ${config?.shortLabel || profile.provider_type} agency profile.`);
    }
  };

  const handleAddNew = () => {
    setOpen(false);
    setShowAddConfirm(true);
  };

  const confirmAddNew = () => {
    setShowAddConfirm(false);
    if (showTTSHint) {
      speakText("Opening the form to add a new agency profile. If you run multiple businesses, you can create separate profiles for each one.");
    }
    onAddNew?.();
  };

  if (isLoading) {
    return (
      <div className={cn("h-9 w-40 bg-muted animate-pulse rounded-md", className)} />
    );
  }

  if (profiles.length === 0) {
    return null;
  }

  const activeConfig = activeProfile 
    ? PROVIDER_TYPE_CONFIG[activeProfile.provider_type] 
    : null;

  return (
    <>
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <Button 
          variant="outline" 
          className={cn("gap-2 justify-between min-w-[180px]", className)}
        >
          <div className="flex items-center gap-2 truncate">
            {activeConfig && (
              <activeConfig.icon className={cn("w-4 h-4 flex-shrink-0", activeConfig.color)} />
            )}
            <span className="truncate text-sm">
              {activeProfile?.profile_name || "Select Profile"}
            </span>
          </div>
          <ChevronDown className="w-4 h-4 flex-shrink-0 opacity-50" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        {profiles.length > 1 && showTTSHint && (
          <div className="px-2 py-1.5 text-xs text-muted-foreground flex items-center gap-1.5 border-b mb-1">
            <Volume2 className="w-3 h-3" />
            <span>Select a profile to switch</span>
          </div>
        )}
        
        {profiles.map((profile) => {
          const config = PROVIDER_TYPE_CONFIG[profile.provider_type];
          const isActive = activeProfile?.id === profile.id;
          
          return (
            <DropdownMenuItem
              key={profile.id}
              onClick={() => handleSwitchProfile(profile)}
              className={cn(
                "flex items-center gap-2 cursor-pointer",
                isActive && "bg-accent"
              )}
            >
              {config && (
                <config.icon className={cn("w-4 h-4 flex-shrink-0", config.color)} />
              )}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="truncate font-medium" title={profile.profile_name}>{profile.profile_name}</span>
                  {profile.is_primary && (
                    <Badge variant="secondary" className="text-[10px] px-1 py-0">
                      Primary
                    </Badge>
                  )}
                </div>
                <span className="text-xs text-muted-foreground">
                  {config?.shortLabel || profile.provider_type}
                </span>
              </div>
              {isActive && <Check className="w-4 h-4 text-primary" />}
            </DropdownMenuItem>
          );
        })}
        
        {onAddNew && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleAddNew} className="cursor-pointer">
              <Plus className="w-4 h-4 mr-2" />
              <span>Add Another Agency</span>
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>

      <AlertDialog open={showAddConfirm} onOpenChange={setShowAddConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Add Another Agency Profile?</AlertDialogTitle>
            <AlertDialogDescription>
              This is only needed if you operate a <span className="font-semibold text-foreground">separate business</span> (e.g., a Group Home AND a Home Health agency).
              If you just want to update your current profile, edit it from the setup page instead.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmAddNew}>
              Yes, Add New Agency
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
