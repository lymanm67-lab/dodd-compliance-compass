import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

export interface ABTestConfig {
  experimentName: string;
  variants: readonly string[] | string[];
  weights?: readonly number[] | number[]; // Optional weights for each variant (must sum to 1)
}

export interface ABTestResult {
  variant: string;
  experimentId: string | null;
  trackConversion: (conversionType: string) => Promise<void>;
}

// Generate or retrieve anonymous ID for pre-auth tracking
function getAnonymousId(): string {
  const storageKey = "ab_anonymous_id";
  let anonId = localStorage.getItem(storageKey);
  
  if (!anonId) {
    anonId = `anon_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
    localStorage.setItem(storageKey, anonId);
  }
  
  return anonId;
}

// Get stored variant for consistency across sessions
function getStoredVariant(experimentName: string): string | null {
  const storageKey = `ab_variant_${experimentName}`;
  return localStorage.getItem(storageKey);
}

// Store variant assignment
function storeVariant(experimentName: string, variant: string): void {
  const storageKey = `ab_variant_${experimentName}`;
  localStorage.setItem(storageKey, variant);
}

// Select variant based on weights (or equal distribution)
function selectVariant(variants: readonly string[] | string[], weights?: readonly number[] | number[]): string {
  if (!weights || weights.length !== variants.length) {
    // Equal distribution
    const randomIndex = Math.floor(Math.random() * variants.length);
    return variants[randomIndex];
  }
  
  // Weighted distribution
  const random = Math.random();
  let cumulative = 0;
  
  for (let i = 0; i < variants.length; i++) {
    cumulative += weights[i];
    if (random <= cumulative) {
      return variants[i];
    }
  }
  
  return variants[variants.length - 1];
}

export function useABTest(config: ABTestConfig): ABTestResult {
  const { experimentName, variants, weights } = config;
  const { user } = useAuth();
  const [variant, setVariant] = useState<string>(() => {
    // Check for stored variant first for consistency
    const stored = getStoredVariant(experimentName);
    if (stored && variants.includes(stored)) {
      return stored;
    }
    return variants[0]; // Default fallback
  });
  const [experimentId, setExperimentId] = useState<string | null>(null);

  useEffect(() => {
    const initializeExperiment = async () => {
      const anonymousId = getAnonymousId();
      const storedVariant = getStoredVariant(experimentName);
      
      // Use stored variant or select new one
      const selectedVariant = storedVariant && variants.includes(storedVariant) 
        ? storedVariant 
        : selectVariant(variants, weights);
      
      setVariant(selectedVariant);
      storeVariant(experimentName, selectedVariant);
      
      // Get UTM params from session storage
      let utmParams = { source: null, medium: null, campaign: null };
      try {
        const stored = sessionStorage.getItem("utm_params");
        if (stored) {
          utmParams = JSON.parse(stored);
        }
      } catch {
        // Ignore parse errors
      }
      
      // Record experiment participation (only if not already recorded in this session)
      const sessionKey = `ab_recorded_${experimentName}`;
      const existingId = sessionStorage.getItem(sessionKey);
      
      if (existingId) {
        setExperimentId(existingId);
        return;
      }
      
      // Mark as attempted immediately to prevent retry loops
      sessionStorage.setItem(sessionKey, 'pending');
      
      try {
        const { data, error } = await supabase
          .from("ab_experiments")
          .insert({
            experiment_name: experimentName,
            variant: selectedVariant,
            user_id: user?.id || null,
            anonymous_id: anonymousId,
            utm_source: utmParams.source,
            utm_medium: utmParams.medium,
            utm_campaign: utmParams.campaign,
          })
          .select("id")
          .single();
        
        if (!error && data) {
          setExperimentId(data.id);
          sessionStorage.setItem(sessionKey, data.id);
        }
      } catch (err) {
        // Silently fail - A/B tracking is non-critical
        console.warn("A/B experiment tracking unavailable");
      }
    };
    
    initializeExperiment();
  }, [experimentName, variants, weights, user?.id]);

  const trackConversion = useCallback(async (conversionType: string) => {
    const anonymousId = getAnonymousId();
    
    try {
      // Update all matching experiments for this user/anonymous session
      await supabase
        .from("ab_experiments")
        .update({
          converted: true,
          conversion_type: conversionType,
          converted_at: new Date().toISOString(),
          user_id: user?.id || null, // Link to user if now logged in
        })
        .or(`anonymous_id.eq.${anonymousId}${user?.id ? `,user_id.eq.${user.id}` : ""}`)
        .eq("experiment_name", experimentName);
    } catch (err) {
      console.error("Failed to track conversion:", err);
    }
  }, [experimentName, user?.id]);

  return {
    variant,
    experimentId,
    trackConversion,
  };
}

// Pre-defined experiments
export const EXPERIMENTS = {
  HERO_COPY: {
    experimentName: "hero_copy_v1",
    variants: ["control", "urgency", "benefit"],
    weights: [0.34, 0.33, 0.33],
  },
} as const;
