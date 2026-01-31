# Memory: features/compass-ai-assistant
Updated: 2026-01-31

## Overview
'Compass' is the application's 24/7 AI compliance coach, providing specialized guidance across all modules. It is integrated as a global assistant and specifically supports the 'Idea Checker', 'Mock Audit', and 'POC Generator' with context-aware analysis and professional drafting based on Ohio-specific regulatory frameworks.

## Components

### CompassAICoach (`src/components/CompassAICoach.tsx`)
- Floating chat widget with animated open/close states
- Positioned at `bottom-24 right-6` to avoid overlapping with other UI elements
- Features suggested questions for quick compliance queries
- Integrates with `compliance-ai` Edge Function for AI responses

### AIAssistant (`src/components/AIAssistant.tsx`)
- Full-featured compliance assistant panel with tabs: Chat, Insights, Report
- Context-aware prompts based on current page route (billing, site prep, training, etc.)
- Text-to-speech integration with "Listen" button at the start of each response
- AI response formatting with proper paragraph spacing for readability
- Text-only input (voice input removed for streamlined experience)
- Generates recommendations and compliance reports

## Recent Changes (v1.4.2)
- Removed voice input functionality for text-only interaction
- Added paragraph spacing to AI responses for better readability
- Fixed floating button positioning to prevent UI overlap
- Moved read aloud icon to start of responses with "Listen" label
