import { useCallback, useEffect, useState } from "react";
import { useLocalStorage } from "./useLocalStorage";

export interface DemoAnalyticsEvent {
  event: string;
  feature?: string;
  timestamp: string;
  metadata?: Record<string, unknown>;
}

export interface DemoAnalyticsSummary {
  totalEvents: number;
  featuresVisited: string[];
  timeSpentSeconds: number;
  completedTour: boolean;
  feedbackSubmitted: boolean;
  scenariosExplored: string[];
  sessionStartTime: string | null;
}

const ANALYTICS_KEY = "demo-analytics";
const SESSION_KEY = "demo-session-start";

export function useDemoAnalytics() {
  const [events, setEvents] = useLocalStorage<DemoAnalyticsEvent[]>(ANALYTICS_KEY, []);
  const [sessionStart, setSessionStart] = useLocalStorage<string | null>(SESSION_KEY, null);
  const [summary, setSummary] = useState<DemoAnalyticsSummary | null>(null);

  // Start session when demo mode is enabled
  const startSession = useCallback(() => {
    if (!sessionStart) {
      setSessionStart(new Date().toISOString());
    }
  }, [sessionStart, setSessionStart]);

  // Track an event
  const trackEvent = useCallback((
    event: string,
    feature?: string,
    metadata?: Record<string, unknown>
  ) => {
    const newEvent: DemoAnalyticsEvent = {
      event,
      feature,
      timestamp: new Date().toISOString(),
      metadata,
    };
    setEvents((prev) => [...prev, newEvent]);
  }, [setEvents]);

  // Track feature visit
  const trackFeatureVisit = useCallback((feature: string) => {
    trackEvent("feature_visit", feature);
  }, [trackEvent]);

  // Track scenario change
  const trackScenarioChange = useCallback((scenario: string) => {
    trackEvent("scenario_change", undefined, { scenario });
  }, [trackEvent]);

  // Track tour completion
  const trackTourCompletion = useCallback(() => {
    trackEvent("tour_completed");
  }, [trackEvent]);

  // Track feedback submission
  const trackFeedbackSubmission = useCallback((rating: number, feedback?: string) => {
    trackEvent("feedback_submitted", undefined, { rating, feedback });
  }, [trackEvent]);

  // Calculate summary
  useEffect(() => {
    const featuresVisited = [...new Set(
      events
        .filter((e) => e.event === "feature_visit" && e.feature)
        .map((e) => e.feature as string)
    )];

    const scenariosExplored = [...new Set(
      events
        .filter((e) => e.event === "scenario_change" && e.metadata?.scenario)
        .map((e) => e.metadata?.scenario as string)
    )];

    const completedTour = events.some((e) => e.event === "tour_completed");
    const feedbackSubmitted = events.some((e) => e.event === "feedback_submitted");

    let timeSpentSeconds = 0;
    if (sessionStart) {
      timeSpentSeconds = Math.floor(
        (Date.now() - new Date(sessionStart).getTime()) / 1000
      );
    }

    setSummary({
      totalEvents: events.length,
      featuresVisited,
      timeSpentSeconds,
      completedTour,
      feedbackSubmitted,
      scenariosExplored,
      sessionStartTime: sessionStart,
    });
  }, [events, sessionStart]);

  // Reset analytics
  const resetAnalytics = useCallback(() => {
    setEvents([]);
    setSessionStart(null);
  }, [setEvents, setSessionStart]);

  // Export analytics data
  const exportAnalytics = useCallback(() => {
    return {
      events,
      summary,
      exportedAt: new Date().toISOString(),
    };
  }, [events, summary]);

  return {
    events,
    summary,
    startSession,
    trackEvent,
    trackFeatureVisit,
    trackScenarioChange,
    trackTourCompletion,
    trackFeedbackSubmission,
    resetAnalytics,
    exportAnalytics,
  };
}
