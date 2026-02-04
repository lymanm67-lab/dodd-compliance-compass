# Memory: features/flo-ai-assistant
Updated: 2026-02-04

## Overview
'FLO' (Focused Leadership Outcomes) is the AI coach for the I WILL commitment builder on the Mindset Framework page. It replaces the previous voice input functionality with an AI-powered assistant that helps users craft meaningful leadership commitments.

## Components

### FloAICoach (`src/components/FloAICoach.tsx`)
- Floating chat widget positioned at `bottom-24 right-6`
- Emerald/teal gradient theme to differentiate from main Compass assistant
- Integrates with `compliance-ai` Edge Function with I WILL framework context
- Features quick prompts for Intent, Why, Implementation, and Resources
- Text-to-speech integration for AI responses

### IWillCommitmentTTS (`src/components/IWillCommitmentTTS.tsx`)
- TTS narration component for the I WILL Commitment form
- Explains the five-step framework (Intent, Why, Implement, Learn, Launch)
- Emerald-themed UI with collapsible transcript
- Displays Demo badge when in Demo Mode

## Integration Points

### IWillTracker (`src/components/IWillTracker.tsx`)
- Removed VoiceRecorder component
- Added "Ask FLO" buttons next to each I WILL step field
- Each button opens FLO with a context-specific prompt
- Added IWillCommitmentTTS at top of form

### MindsetFrameworkPage (`src/pages/MindsetFrameworkPage.tsx`)
- FloAICoach component added to provide AI assistance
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
- Positioned as a specialized leadership coach for commitment building
- Distinct from Compass (general compliance assistant)
