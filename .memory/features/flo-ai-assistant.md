# Memory: features/flo-ai-assistant
Updated: 2026-02-04

## Overview
'FLO' (Focused Leadership Outcomes) is the application's 24/7 AI compliance coach, providing specialized guidance across all modules. It replaces the previous 'Compass' branding. FLO is integrated as a global assistant and specifically supports the 'Idea Checker', 'Mock Audit', 'POC Generator', and 'Mindset Framework' with context-aware analysis and professional drafting based on Ohio-specific regulatory frameworks.

## Components

### FloGlobalCoach (`src/components/FloGlobalCoach.tsx`)
- Floating chat widget with animated open/close states
- Positioned at `bottom-24 right-6` to avoid overlapping with other UI elements
- Features suggested questions for quick compliance queries
- Integrates with `compliance-ai` Edge Function for AI responses
- Branded as "Ask FLO - Focused Leadership Outcomes"

### FloAICoach (`src/components/FloAICoach.tsx`)
- Specialized FLO instance for the Mindset Framework page
- Emerald/teal gradient theme to differentiate within the leadership section
- Features quick prompts for I WILL commitment building

### IWillCommitmentTTS (`src/components/IWillCommitmentTTS.tsx`)
- TTS narration component for the I WILL Commitment form
- Explains the five-step framework (Intent, Why, Implement, Learn, Launch)
- Emerald-themed UI with collapsible transcript
- Displays Demo badge when in Demo Mode

### ICantCycleTTS (`src/components/ICantCycleTTS.tsx`)
- TTS narration for the I CAN'T Cycle section
- Explains each letter: Inaction, Cost Focus, Authority Seeking, Not Needed, Trust Issues
- Destructive (red) themed UI matching the section design
- Collapsible transcript with mobile-responsive controls

### IWillFrameworkTTS (`src/components/IWillFrameworkTTS.tsx`)
- TTS narration for the I WILL Framework section
- Explains each letter: Intention, Worthiness, Integrity, Learning, Leverage
- Green themed UI matching the section design
- Collapsible transcript with mobile-responsive controls

## Integration Points

### IWillTracker (`src/components/IWillTracker.tsx`)
- "Ask FLO" buttons next to each I WILL step field
- Each button opens FLO with a context-specific prompt
- IWillCommitmentTTS at top of form

### MindsetFrameworkPage (`src/pages/MindsetFrameworkPage.tsx`)
- FloAICoach component for AI assistance
- MindsetFrameworkTTS for overview narration
- ICantCycleTTS in the I CAN'T Cycle card
- IWillFrameworkTTS in the I WILL Framework card
- SelfAssessmentTTS for self-reflection section
- Custom event `open-flo-assistant` with optional `{ prompt }` detail

## Event System
- `open-flo-assistant`: Opens FLO coach, optionally pre-fills prompt
  ```typescript
  window.dispatchEvent(new CustomEvent('open-flo-assistant', { 
    detail: { prompt: 'Help me...' } 
  }));
  ```

## Naming Convention
- FLO = Focused Leadership Outcomes
- All "Ask FocusOS" and "Compass" references updated to "Ask FLO"
- Tagline: "Focused Leadership Outcomes"
- Positioned as a specialized leadership coach for commitment building
- Distinct branding with emerald/teal theme for leadership sections
