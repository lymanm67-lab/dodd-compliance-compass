import { useEffect, useState } from "react";
import { AuthLoadingState } from "@/components/AuthLoadingState";
import { useNavigate } from "react-router-dom";
import { OnboardingWizard } from "@/components/OnboardingWizard";
import { PageSEOConfig } from "@/components/seo/PageSEO";
import { useAgencyProfiles } from "@/hooks/useAgencyProfiles";
import { AgencyProfileSwitcher } from "@/components/onboarding/AgencyProfileSwitcher";
import { PROVIDER_TYPE_CONFIG } from "@/constants/providerTypes";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  CheckCircle2, 
  Plus, 
  RefreshCw, 
  Building2, 
  Trash2,
  Edit,
  Volume2,
  ArrowRight,
  Sparkles,
  PlayCircle
} from "lucide-react";
import { speakText } from "@/lib/speechUtils";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Settings2 } from "lucide-react";
import { WorkspaceSetupStep } from "@/components/getting-started/WorkspaceSetupStep";

export default function OnboardingPage() {
  const navigate = useNavigate();
  const { profiles, activeProfile, deleteProfile, isLoading, refreshProfiles } = useAgencyProfiles();
  const [showWizard, setShowWizard] = useState(false);
  const [isRetake, setIsRetake] = useState(false);
  const [editingProfileId, setEditingProfileId] = useState<string | null>(null);
  const [showAddConfirm, setShowAddConfirm] = useState(false);
  const [workspaceDialogOpen, setWorkspaceDialogOpen] = useState(false);
  const [workspaceConfigured, setWorkspaceConfigured] = useState(
    () => typeof window !== "undefined" && localStorage.getItem("workspace-setup-complete") === "true"
  );

  // Check if user has any completed profiles
  const hasCompletedSetup = profiles.length > 0;
  const onboardingComplete = localStorage.getItem("onboarding-complete") === "true";

  useEffect(() => {
    // If no profiles and onboarding marked complete, show wizard for fresh start
    if (!isLoading && !hasCompletedSetup && !onboardingComplete) {
      setShowWizard(true);
    }
  }, [hasCompletedSetup, onboardingComplete, isLoading]);

  const handleComplete = () => {
    setShowWizard(false);
    setIsRetake(false);
    setEditingProfileId(null);
    refreshProfiles();
  };

  const handleStartNew = () => {
    // If user already has profiles, confirm before adding another
    if (profiles.length > 0) {
      setShowAddConfirm(true);
      return;
    }
    proceedWithNewProfile();
  };

  const proceedWithNewProfile = () => {
    setShowAddConfirm(false);
    localStorage.removeItem("selected-provider-type");
    setIsRetake(false);
    setEditingProfileId(null);
    setShowWizard(true);
    speakText("Starting a new agency profile. You can set up a different provider type while keeping your existing profiles.");
  };

  const handleRetake = () => {
    setIsRetake(true);
    setEditingProfileId(null);
    setShowWizard(true);
    speakText("Retaking agency setup. Your previous answers will be cleared and you can start fresh.");
    // Clear previous setup data
    localStorage.removeItem("onboarding-complete");
    localStorage.removeItem("agency-settings");
  };

  const handleEditProfile = (profileId: string, providerType: string) => {
    setEditingProfileId(profileId);
    setIsRetake(false);
    localStorage.setItem("selected-provider-type", providerType);
    setShowWizard(true);
    speakText("Editing your agency profile. Your existing answers will be loaded so you can make changes.");
  };

  const handleDeleteProfile = async (profileId: string) => {
    const success = await deleteProfile(profileId);
    if (success) {
      toast.success("Profile deleted");
      // If no profiles left, show wizard
      if (profiles.length <= 1) {
        localStorage.removeItem("onboarding-complete");
        setShowWizard(true);
      }
    }
  };

  const handleGoToDashboard = () => {
    navigate("/command-center");
  };

  // Show loading state
  if (isLoading) {
    return <AuthLoadingState variant="minimal" />;
  }

  // Show wizard if needed
  if (showWizard) {
    return (
      <>
        <PageSEOConfig page="welcome" />
        <OnboardingWizard 
          onComplete={handleComplete} 
          isRetake={isRetake} 
          editingProfileId={editingProfileId}
        />
      </>
    );
  }

  // Show completed state with profile management
  return (
    <>
      <PageSEOConfig page="welcome" />
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5 py-8 px-4">
        <div className="max-w-4xl mx-auto space-y-8">
          {/* Header */}
          <div className="text-center space-y-4">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-500/10 text-green-500 mb-4">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h1 className="text-3xl font-bold">Agency Setup Complete</h1>
            <p className="text-lg font-medium text-primary/80">Who are you? — Define your agency identity</p>
            <p className="text-muted-foreground max-w-lg mx-auto">
              Your agency profiles are configured. You can manage existing profiles, add new ones for different businesses, or retake the setup.
            </p>
            
            {/* TTS hint */}
            <button
              onClick={() => speakText("Your agency setup is complete. From here you can manage your existing profiles, add a new agency profile for a different business, or retake the setup to start over. If you run multiple businesses like an Adult Day Service, Home Health, and Money Manager, add a profile for each one.")}
              className="inline-flex items-center gap-2 text-sm text-foreground hover:text-primary transition-colors"
            >
              <Volume2 className="w-4 h-4" />
              <span>Listen to options</span>
            </button>
          </div>

          {/* Customize Your Workspace */}
          <Card className="border-primary/30 bg-gradient-to-br from-primary/5 to-accent/5">
            <CardHeader className="pb-3">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-primary/10">
                  <Settings2 className="w-5 h-5 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <CardTitle className="text-lg flex items-center gap-2 flex-wrap">
                    Customize Your Workspace
                    {workspaceConfigured && (
                      <Badge variant="secondary" className="gap-1">
                        <CheckCircle2 className="w-3 h-3" /> Configured
                      </Badge>
                    )}
                  </CardTitle>
                  <CardDescription>
                    Pick your role to show only the tools you need. You can change this anytime in Profile → Features.
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Button onClick={() => setWorkspaceDialogOpen(true)} className="gap-2">
                <Sparkles className="w-4 h-4" />
                {workspaceConfigured ? "Update preferences" : "Choose your role"}
              </Button>
            </CardContent>
          </Card>

          {/* Profile Cards */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <Building2 className="w-5 h-5 text-primary" />
                Your Agency Profiles ({profiles.length})
              </h2>
              {profiles.length > 1 && (
                <AgencyProfileSwitcher showTTSHint className="min-w-[200px]" />
              )}
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {profiles.map((profile) => {
                const config = PROVIDER_TYPE_CONFIG[profile.provider_type];
                const isActive = activeProfile?.id === profile.id;

                return (
                  <Card 
                    key={profile.id} 
                    className={`relative transition-all ${isActive ? 'ring-2 ring-primary shadow-lg' : 'hover:shadow-md'}`}
                  >
                    {isActive && (
                      <Badge className="absolute -top-2 -right-2 bg-primary">
                        Active
                      </Badge>
                    )}
                    <CardHeader className="pb-2">
                      <div className="flex items-start gap-3">
                        {config && (
                          <div className={`p-2 rounded-lg bg-muted ${config.color}`}>
                            <config.icon className="w-5 h-5" />
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <CardTitle className="text-lg truncate">
                            {profile.profile_name}
                          </CardTitle>
                          <CardDescription className="flex items-center gap-2">
                            {config?.shortLabel || profile.provider_type}
                            {profile.is_primary && (
                              <Badge variant="secondary" className="text-[10px]">
                                Primary
                              </Badge>
                            )}
                          </CardDescription>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="pt-2">
                      <div className="flex items-center gap-2 mt-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEditProfile(profile.id, profile.provider_type)}
                          className="flex-1"
                        >
                          <Edit className="w-3 h-3 mr-1" />
                          Edit
                        </Button>
                        
                        {profiles.length > 1 && (
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive">
                                <Trash2 className="w-3 h-3" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Delete Profile?</AlertDialogTitle>
                                <AlertDialogDescription>
                                  This will permanently delete "{profile.profile_name}" and all its settings. This action cannot be undone.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => handleDeleteProfile(profile.id)}
                                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                >
                                  Delete
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>

          {/* Role Walkthroughs Featured Banner */}
          <Card
            className="cursor-pointer hover:shadow-xl transition-all bg-gradient-to-br from-violet-500/10 via-fuchsia-500/5 to-orange-500/10 border-violet-500/30 group overflow-hidden"
            onClick={() => navigate("/walkthroughs")}
          >
            <CardContent className="py-6 px-6 flex items-center gap-5">
              <div className="p-4 rounded-2xl bg-gradient-to-br from-violet-500 to-fuchsia-600 text-white shadow-lg group-hover:scale-110 transition-transform shrink-0">
                <PlayCircle className="w-7 h-7" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <h3 className="font-bold text-lg">Try a Role Walkthrough First</h3>
                  <Badge className="bg-violet-500/20 text-violet-700 border-violet-500/30 hover:bg-violet-500/30">
                    Recommended
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground">
                  See FocusOS through the eyes of an Owner, QA Lead, DSP, NMT Driver, Voc Hab Coach, or Day Services Lead — narrated tours with sandbox tasks. No setup required.
                </p>
              </div>
              <ArrowRight className="w-5 h-5 text-violet-500 opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
            </CardContent>
          </Card>

          {/* Action Cards */}
          <div className="grid gap-4 md:grid-cols-3">
            {/* Add New Profile */}
            <Card 
              className="cursor-pointer hover:shadow-lg transition-all border-dashed border-2 hover:border-primary group"
              onClick={handleStartNew}
            >
              <CardContent className="flex flex-col items-center justify-center py-8 text-center">
                <div className="p-3 rounded-full bg-primary/10 text-primary mb-4 group-hover:scale-110 transition-transform">
                  <Plus className="w-6 h-6" />
                </div>
                <h3 className="font-semibold mb-1">Add Another Agency</h3>
                <p className="text-sm text-foreground">
                  Only if you operate multiple businesses
                </p>
              </CardContent>
            </Card>

            {/* Add Another Agency Confirmation Dialog */}
            <AlertDialog open={showAddConfirm} onOpenChange={setShowAddConfirm}>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Add Another Agency Profile?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This is only needed if you operate a <span className="font-semibold text-foreground">separate business</span> (e.g., a Group Home AND a Home Health agency). 
                    If you just want to update your current profile, use the "Edit" button instead.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={proceedWithNewProfile}>
                    Yes, Add New Agency
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>

            {/* Retake Setup */}
            <Card 
              className="cursor-pointer hover:shadow-lg transition-all group"
              onClick={handleRetake}
            >
              <CardContent className="flex flex-col items-center justify-center py-8 text-center">
                <div className="p-3 rounded-full bg-amber-500/10 text-amber-500 mb-4 group-hover:scale-110 transition-transform">
                  <RefreshCw className="w-6 h-6" />
                </div>
                <h3 className="font-semibold mb-1">Retake Setup</h3>
                <p className="text-sm text-foreground">
                  Start fresh with new answers
                </p>
              </CardContent>
            </Card>

            {/* Go to Command Center */}
            <Card 
              className="cursor-pointer hover:shadow-lg transition-all bg-gradient-to-br from-primary/5 to-primary/10 group"
              onClick={handleGoToDashboard}
            >
              <CardContent className="flex flex-col items-center justify-center py-8 text-center">
                <div className="p-3 rounded-full bg-primary/20 text-primary mb-4 group-hover:scale-110 transition-transform">
                  <Sparkles className="w-6 h-6" />
                </div>
                <h3 className="font-semibold mb-1">Go to Command Center</h3>
                <p className="text-sm text-foreground">
                  View your command center
                </p>
                <ArrowRight className="w-4 h-4 mt-2 text-primary opacity-0 group-hover:opacity-100 transition-opacity" />
              </CardContent>
            </Card>
          </div>

          {/* Multi-Business Info */}
          <Card className="bg-blue-500/5 border-blue-500/20">
            <CardContent className="py-4">
              <div className="flex items-start gap-4">
                <div className="p-2 rounded-lg bg-blue-500/10 text-blue-500 flex-shrink-0">
                  <Building2 className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-medium text-sm mb-1">Running Multiple Businesses?</h4>
                  <p className="text-sm text-foreground">
                    If you operate multiple provider types (e.g., Adult Day Services, Home Health, and Money Manager), 
                    create a separate profile for each. Each profile gets its own compliance tracking, staff management, and reporting.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Next Step → FocusOS Snapshot */}
          <Card className="border-emerald-500/30 bg-gradient-to-br from-emerald-500/5 to-sky-500/5">
            <CardContent className="p-6">
              <div className="flex items-center gap-4 flex-wrap">
                <div className="p-3 rounded-lg bg-emerald-500/10">
                  <PlayCircle className="w-6 h-6 text-emerald-500" />
                </div>
                <div className="flex-1 min-w-[220px]">
                  <h3 className="font-semibold text-lg">Next: Take Your FocusOS™ Snapshot</h3>
                  <p className="text-sm text-foreground">
                    5-minute compliance assessment. See where you stand and get a prioritized action list.
                  </p>
                </div>
                <Button onClick={() => navigate("/snapshot")} className="gap-2">
                  Take Snapshot <ArrowRight className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
      <WorkspaceSetupStep
        open={workspaceDialogOpen}
        onOpenChange={setWorkspaceDialogOpen}
        onComplete={() => setWorkspaceConfigured(true)}
      />
    </>
  );
}
