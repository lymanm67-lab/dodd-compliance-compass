// ── Page Share Demo Data ──────────────────────────────────────────

export const pageShareDemoSession = {
  id: "demo-session-001",
  share_code: "DEMO42",
  presenter_user_id: "demo-user",
  current_path: "/command-center",
  is_active: true,
  created_at: new Date().toISOString(),
  audience_count: 7,
  pages_visited: [
    "/command-center",
    "/training",
    "/evv",
    "/billing",
    "/compliance",
  ],
};

// ── TTS Narration Scripts ──────────────────────────────────────────
export const pageShareTTSScripts = {
  overview: `Welcome to Share App Pages. This feature lets you broadcast your live navigation to an audience in real time. When you start a broadcast, you receive a short 6-character share code. As you navigate through the app — visiting Training, Billing, Compliance, or any other page — your audience sees the exact same view, synced instantly. It's perfect for live demos, onboarding walkthroughs, or team training sessions.`,

  presenter: `As the presenter, here's how it works. Click the Share icon in the Presentation toolbar to open the broadcast dialog. Hit Start Broadcasting, and you'll get a unique share code displayed prominently. Copy the code or the full join link, then share it with your audience via chat, email, or even on screen. Every page you visit updates for all connected viewers in real time. When you're finished, click Stop Broadcasting to end the session.`,

  audience: `For audience members, joining is simple. Navigate to the Join Page Share screen — either by entering the share code manually or clicking the direct link the presenter shared. Once connected, you'll see a Live badge and the presenter's current page displayed in a full-screen embedded view. As the presenter moves between pages, your view updates automatically. No account or login is required to follow along.`,

  tips: `Here are some tips for a great broadcast experience. First, plan your navigation route in advance so your audience follows a logical flow. Second, use the Presentation Mode navigation dropdown to quickly jump between key pages during your session. Third, keep your audience informed — let them know when you're about to switch pages. Finally, remember that share codes expire when the session ends, so each broadcast gets a fresh code.`,
};
