import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring } from "remotion";
import { COLORS, FONTS } from "../theme";

export const Scene5AI: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headerSpring = spring({ frame, fps, config: { damping: 18 } });

  // Simulated typing effect
  const chatText = "How do I prepare for a DODD compliance audit?";
  const charsVisible = Math.min(chatText.length, Math.floor(interpolate(frame, [40, 90], [0, chatText.length], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })));

  const responseOpacity = interpolate(frame, [95, 115], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const tools = [
    { icon: "🤖", title: "Flo AI Coach", desc: "Context-aware compliance guidance", color: COLORS.purple },
    { icon: "🎬", title: "Studio Agent", desc: "AI-powered training video production", color: COLORS.rose },
    { icon: "📷", title: "OCR Scanner", desc: "Gemini-powered document extraction", color: COLORS.cyan },
  ];

  return (
    <AbsoluteFill style={{ padding: "80px 120px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14, opacity: headerSpring, marginBottom: 12 }}>
        <div style={{ width: 40, height: 40, borderRadius: 10, background: `${COLORS.purple}20`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>
          🧠
        </div>
        <span style={{ fontFamily: FONTS.body, fontSize: 18, fontWeight: 600, color: COLORS.purple, textTransform: "uppercase", letterSpacing: 2 }}>
          AI-Powered
        </span>
      </div>

      <h2 style={{ fontFamily: FONTS.display, fontSize: 60, fontWeight: 800, color: COLORS.white, margin: "0 0 10px", opacity: headerSpring, letterSpacing: -1 }}>
        Intelligence Built In
      </h2>
      <p style={{ fontFamily: FONTS.body, fontSize: 24, color: COLORS.muted, margin: "0 0 44px", opacity: interpolate(frame, [8, 25], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>
        AI tools trained on Ohio DODD regulations and best practices
      </p>

      <div style={{ display: "flex", gap: 40 }}>
        {/* Chat simulation */}
        <div style={{ flex: 1, background: COLORS.bgCard, borderRadius: 20, border: `1px solid ${COLORS.purple}25`, padding: 32, overflow: "hidden" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 24 }}>
            <div style={{ width: 10, height: 10, borderRadius: 5, background: COLORS.accent }} />
            <span style={{ fontFamily: FONTS.body, fontSize: 14, color: COLORS.muted, fontWeight: 500 }}>Flo AI Coach • Online</span>
          </div>

          {/* User message */}
          <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 16 }}>
            <div style={{ background: `${COLORS.primary}25`, borderRadius: "16px 16px 4px 16px", padding: "12px 18px", maxWidth: 400 }}>
              <p style={{ fontFamily: FONTS.body, fontSize: 16, color: COLORS.white, margin: 0, fontWeight: 400 }}>
                {chatText.slice(0, charsVisible)}
                {charsVisible < chatText.length && <span style={{ opacity: Math.sin(frame * 0.3) > 0 ? 1 : 0 }}>|</span>}
              </p>
            </div>
          </div>

          {/* AI response */}
          <div style={{ opacity: responseOpacity, transform: `translateY(${interpolate(responseOpacity, [0, 1], [15, 0])}px)` }}>
            <div style={{ background: `${COLORS.purple}12`, borderRadius: "16px 16px 16px 4px", padding: "16px 20px", maxWidth: 450 }}>
              <p style={{ fontFamily: FONTS.body, fontSize: 15, color: COLORS.white, margin: 0, lineHeight: 1.6, fontWeight: 400 }}>
                Here's your personalized audit prep checklist: ✅ Review all staff certifications for currency ✅ Update incident reports and documentation ✅ Verify ISP implementation records...
              </p>
            </div>
          </div>
        </div>

        {/* AI tools */}
        <div style={{ width: 400, display: "flex", flexDirection: "column", gap: 20 }}>
          {tools.map((tool, i) => {
            const s = spring({ frame: frame - 20 - i * 12, fps, config: { damping: 16 } });
            return (
              <div
                key={tool.title}
                style={{
                  transform: `scale(${s}) translateX(${interpolate(s, [0, 1], [40, 0])}px)`,
                  background: COLORS.bgCard,
                  border: `1px solid ${tool.color}25`,
                  borderRadius: 16,
                  padding: "24px 28px",
                  display: "flex",
                  gap: 16,
                  alignItems: "center",
                }}
              >
                <div style={{ fontSize: 34, lineHeight: 1 }}>{tool.icon}</div>
                <div>
                  <p style={{ fontFamily: FONTS.display, fontSize: 22, fontWeight: 700, color: COLORS.white, margin: 0 }}>{tool.title}</p>
                  <p style={{ fontFamily: FONTS.body, fontSize: 15, color: COLORS.muted, margin: "4px 0 0", fontWeight: 400 }}>{tool.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};
