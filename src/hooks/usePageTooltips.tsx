import { useState, useEffect, useCallback } from "react";
import { useLocalStorage } from "@/hooks/useLocalStorage";

export interface TooltipTarget {
  id: string;
  selector: string;
  title: string;
  description: string;
  position?: "top" | "bottom" | "left" | "right";
}

export interface PageTooltipsConfig {
  pageId: string;
  tooltips: TooltipTarget[];
}

// Page-specific tooltip configurations
export const pageTooltipsConfig: Record<string, PageTooltipsConfig> = {
  dashboard: {
    pageId: "dashboard",
    tooltips: [
      {
        id: "snapshot-card",
        selector: "[data-demo='snapshot-card']",
        title: "Compliance Snapshot",
        description: "Take a quick self-assessment to see your current compliance status across all domains.",
        position: "bottom",
      },
      {
        id: "site-prep-card",
        selector: "[data-demo='site-prep-card']",
        title: "Site Prep Progress",
        description: "Track your preparation progress for upcoming DODD site visits.",
        position: "bottom",
      },
      {
        id: "quick-actions",
        selector: "[data-demo='quick-actions-section']",
        title: "Quick Actions",
        description: "Access your most-used tools and features with one click.",
        position: "top",
      },
    ],
  },
  snapshot: {
    pageId: "snapshot",
    tooltips: [
      {
        id: "start-snapshot",
        selector: "[data-demo='start-snapshot']",
        title: "Start Assessment",
        description: "Begin your compliance snapshot by answering questions about each domain.",
        position: "bottom",
      },
      {
        id: "domain-tabs",
        selector: "[data-demo='domain-tab']",
        title: "Domain Categories",
        description: "Navigate between different compliance domains to see your status in each area.",
        position: "bottom",
      },
      {
        id: "traffic-light",
        selector: "[data-demo='traffic-light']",
        title: "Status Indicators",
        description: "Green = compliant, Yellow = needs attention, Red = urgent action required.",
        position: "left",
      },
    ],
  },
  "site-prep": {
    pageId: "site-prep",
    tooltips: [
      {
        id: "checklist-item",
        selector: "[data-demo='checklist-item']",
        title: "Checklist Items",
        description: "Mark items complete as you prepare for your site visit.",
        position: "right",
      },
      {
        id: "filter-domain",
        selector: "[data-demo='filter-domain']",
        title: "Filter by Domain",
        description: "Focus on specific compliance areas by filtering the checklist.",
        position: "bottom",
      },
      {
        id: "export-pdf",
        selector: "[data-demo='export-pdf']",
        title: "Export Report",
        description: "Generate a PDF report of your site preparation progress.",
        position: "left",
      },
    ],
  },
  calendar: {
    pageId: "calendar",
    tooltips: [
      {
        id: "add-event",
        selector: "[data-demo='add-event']",
        title: "Add Event",
        description: "Schedule compliance deadlines, training sessions, and site visits.",
        position: "bottom",
      },
      {
        id: "calendar-event",
        selector: "[data-demo='calendar-event']",
        title: "Compliance Events",
        description: "View and manage your upcoming compliance events and deadlines.",
        position: "right",
      },
      {
        id: "filter-type",
        selector: "[data-demo='filter-type']",
        title: "Event Filters",
        description: "Filter events by type to focus on specific categories.",
        position: "bottom",
      },
    ],
  },
  certifications: {
    pageId: "certifications",
    tooltips: [
      {
        id: "staff-list",
        selector: "[data-demo='staff-list']",
        title: "Staff Directory",
        description: "View all staff members and their certification status at a glance.",
        position: "bottom",
      },
      {
        id: "add-staff",
        selector: "[data-demo='add-staff']",
        title: "Add Staff Member",
        description: "Add new team members and track their certifications.",
        position: "left",
      },
      {
        id: "cert-alerts",
        selector: "[data-demo='cert-alerts']",
        title: "Expiration Alerts",
        description: "Get notified when certifications are expiring soon.",
        position: "bottom",
      },
    ],
  },
  training: {
    pageId: "training",
    tooltips: [
      {
        id: "training-grid",
        selector: "[data-demo='training-grid']",
        title: "Training Matrix",
        description: "View all required training and completion status for each staff member.",
        position: "bottom",
      },
      {
        id: "add-training",
        selector: "[data-demo='add-training']",
        title: "Record Training",
        description: "Log completed training sessions for staff members.",
        position: "left",
      },
    ],
  },
  "leader-clarity": {
    pageId: "leader-clarity",
    tooltips: [
      {
        id: "icant-tool",
        selector: "[data-demo='icant-tool']",
        title: "I CAN'T Framework",
        description: "Identify and overcome leadership obstacles with this structured approach.",
        position: "bottom",
      },
      {
        id: "commitment-tracker",
        selector: "[data-demo='commitment-tracker']",
        title: "I WILL™ Tracker",
        description: "Set and track your leadership commitments and goals.",
        position: "bottom",
      },
    ],
  },
};

interface PageTooltipsState {
  visitedPages: string[];
  completedTooltips: Record<string, string[]>;
}

export function usePageTooltips(pageId: string) {
  const [state, setState] = useLocalStorage<PageTooltipsState>("page-tooltips-state", {
    visitedPages: [],
    completedTooltips: {},
  });
  
  const [currentTooltipIndex, setCurrentTooltipIndex] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [highlightedElement, setHighlightedElement] = useState<Element | null>(null);

  const config = pageTooltipsConfig[pageId];
  const isFirstVisit = !state.visitedPages.includes(pageId);
  const completedForPage = state.completedTooltips[pageId] || [];
  const remainingTooltips = config?.tooltips.filter(t => !completedForPage.includes(t.id)) || [];

  // Start tooltips on first visit
  useEffect(() => {
    if (isFirstVisit && config && remainingTooltips.length > 0) {
      const timer = setTimeout(() => {
        setIsActive(true);
        setCurrentTooltipIndex(0);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [isFirstVisit, config, remainingTooltips.length]);

  // Highlight current element
  useEffect(() => {
    if (!isActive || !remainingTooltips[currentTooltipIndex]) {
      setHighlightedElement(null);
      return;
    }

    const tooltip = remainingTooltips[currentTooltipIndex];
    const element = document.querySelector(tooltip.selector);
    
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "center" });
      element.classList.add("tooltip-highlight");
      setHighlightedElement(element);
    }

    return () => {
      if (element) {
        element.classList.remove("tooltip-highlight");
      }
    };
  }, [isActive, currentTooltipIndex, remainingTooltips]);

  const currentTooltip = remainingTooltips[currentTooltipIndex] || null;

  const nextTooltip = useCallback(() => {
    if (!currentTooltip) return;

    // Mark current tooltip as completed
    setState(prev => ({
      ...prev,
      completedTooltips: {
        ...prev.completedTooltips,
        [pageId]: [...(prev.completedTooltips[pageId] || []), currentTooltip.id],
      },
    }));

    if (currentTooltipIndex < remainingTooltips.length - 1) {
      setCurrentTooltipIndex(prev => prev + 1);
    } else {
      completePageTooltips();
    }
  }, [currentTooltip, currentTooltipIndex, remainingTooltips.length, pageId, setState]);

  const skipTooltip = useCallback(() => {
    if (currentTooltipIndex < remainingTooltips.length - 1) {
      setCurrentTooltipIndex(prev => prev + 1);
    } else {
      completePageTooltips();
    }
  }, [currentTooltipIndex, remainingTooltips.length]);

  const completePageTooltips = useCallback(() => {
    setState(prev => ({
      ...prev,
      visitedPages: [...new Set([...prev.visitedPages, pageId])],
    }));
    setIsActive(false);
    setCurrentTooltipIndex(0);
    if (highlightedElement) {
      highlightedElement.classList.remove("tooltip-highlight");
    }
  }, [pageId, setState, highlightedElement]);

  const skipAll = useCallback(() => {
    completePageTooltips();
  }, [completePageTooltips]);

  const restartTooltips = useCallback(() => {
    setState(prev => ({
      visitedPages: prev.visitedPages.filter(p => p !== pageId),
      completedTooltips: {
        ...prev.completedTooltips,
        [pageId]: [],
      },
    }));
    setCurrentTooltipIndex(0);
    setIsActive(true);
  }, [pageId, setState]);

  return {
    isActive,
    currentTooltip,
    currentIndex: currentTooltipIndex,
    totalTooltips: remainingTooltips.length,
    isFirstVisit,
    nextTooltip,
    skipTooltip,
    skipAll,
    restartTooltips,
    highlightedElement,
  };
}

// Reset all page tooltips
export function resetAllPageTooltips() {
  localStorage.removeItem("page-tooltips-state");
}
