# Memory: features/focusos-connect-professional-networking
Updated: 2026-02-03

## Overview
'FocusOS Connect' is the branded professional networking feature (formerly 'Card Swap' / 'NetLink') enabling Ohio DD providers to exchange digital business cards via QR codes at conferences, training events, and industry meetings.

## Tier Gating
- **Free tier**: QR code scanning only (can capture contacts)
- **Growth+ tier**: Full access including card creation, contact management, and member network

## Components

### CardSwapPage (`src/pages/CardSwapPage.tsx`)
- Main interface with 4 tabs: Scan, My Card, Contacts, Network
- TTS integration with FocusOS Connect overview narration
- Tier-gated tabs show lock icons for non-Growth users
- `UpgradePrompt` component for upselling Growth plan

### FocusOSConnectLandingPage (`src/pages/NetLinkLandingPage.tsx`)
- Dedicated SEO landing page at `/netlink` (route kept for backward compatibility)
- TTS "Listen to Overview" button
- Problem/solution structure highlighting conference networking pain points
- CTA driving users to `/card-swap`

### Core Components (in `src/components/card-swap/`)
- `BusinessCardForm`: Create/edit digital business card
- `BusinessCardQR`: Display QR code for sharing
- `QRScanner`: Scan vCard QR codes using html5-qrcode
- `ReciprocateModal`: Prompt to share card back after scanning
- `ScannedContactsList`: Manage captured contacts
- `MemberNetwork`: Connect with other Compass users

## TTS Integration
Both CardSwapPage and landing page include TTS narration using `src/lib/speechUtils.ts`:
- **CardSwapPage TTS**: Explains why FocusOS Connect matters (conference efficiency, reciprocal networking, member directory) with usage instructions
- **Landing Page TTS**: Overview of the value proposition

## Navigation
- Added to sidebar under "Track" category as "FocusOS Connect" with pink icon
- Route: `/card-swap` (main app), `/netlink` (landing page, backward compatible)

## Sales Deck
Two slides in `SalesDeckSlides.ts`:
1. **FocusOS Connect: Conference Networking** - Feature introduction with stats
2. **Member Network** - Addresses isolation pain point

## Database Tables
- `business_cards`: User profile storage
- `scanned_contacts`: Captured contact data
- `member_connections`: Connection requests between users
