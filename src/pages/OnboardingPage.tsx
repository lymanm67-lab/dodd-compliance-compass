import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { OnboardingWizard } from "@/components/OnboardingWizard";

export default function OnboardingPage() {
  const navigate = useNavigate();
  const [showWizard, setShowWizard] = useState(true);

  useEffect(() => {
    // Check if onboarding is already complete
    const onboardingComplete = localStorage.getItem("onboarding-complete");
    if (onboardingComplete === "true") {
      navigate("/");
    }
  }, [navigate]);

  const handleComplete = () => {
    setShowWizard(false);
    navigate("/");
  };

  if (!showWizard) return null;

  return <OnboardingWizard onComplete={handleComplete} />;
}
