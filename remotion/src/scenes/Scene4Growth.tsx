import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring } from "remotion";
import { COLORS, FONTS } from "../theme";

export const Scene4Growth: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headerSpring = spring({ frame, fps, config: { damping: 18 } });

  // Funnel visualization
  const funnelStages = [
    { label: "Landing Page Visitors", value: "2,450", width: 100, color: COLORS.primary },
    { label: "Lead Captures", value: "680", width: 78, color: COLORS.primaryGlow },
    { label: "Consultations Booked", value: "245", width: 55, color: COLORS.purple },
    { label: "Converted Clients", value: "127", width: 35, color: COLORS.accent },
  ];

  return (
    <AbsoluteFill style={{ padding: "80px 120px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14, opacity: headerSpring, marginBottom: 12 }}>
        <div style={{ width: 40, height: 40, borderRadius: 10, background: `${COLORS.purple}20`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>
          🚀
        </div>
        <span style={{ fontFamily: FONTS.body, fontSize: 18, fontWeight: 600, color: COLORS.purple, textTransform: "uppercase", letterSpacing: 2 }}>
          Growth Engine
        </span>
      </div>

      <h2 style={{ fontFamily: FONTS.display, fontSize: 60, fontWeight: 800, color: COLORS.white, margin: "0 0 10px", opacity: headerSpring, letterSpacing: -1 }}>
        Landing Pages & Sales Funnel
      </h2>
      <p style={{ fontFamily: FONTS.body, fontSize: 24, color: COLORS.muted, margin: "0 0 44px", opacity: interpolate(frame, [8, 25], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>
        Attract leads, nurture prospects, and convert clients — all built in
      </p>

      <div style={{ display: "flex", gap: 60, alignItems: "flex-start" }}>
        {/* Funnel visualization */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
          {funnelStages.map((stage, i) => {
            const s = spring({ frame: frame - 15 - i * 12, fps, config: { damping: 18 } });
            const barWidth = interpolate(s, [0, 1], [0, stage.width]);
            return (
              <div key={stage.label} style={{ width: "100%", display: "flex", alignItems: "center", gap: 20, opacity: s }}>
                <div
                  style={{
                    width: `${barWidth}%`,
                    height: 56,
                    background: `linear-gradient(90deg, ${stage.color}40, ${stage.color}20)`,
                    border: `1px solid ${stage.color}40`,
                    borderRadius: 12,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 12,
                    minWidth: 200,
                  }}
                >
                  <span style={{ fontFamily: FONTS.display, fontSize: 22, fontWeight: 700, color: stage.color }}>{stage.value}</span>
                </div>
                <span style={{ fontFamily: FONTS.body, fontSize: 16, color: COLORS.muted, fontWeight: 500, whiteSpace: "nowrap" }}>{stage.label}</span>
              </div>
            );
          })}
        </div>

        {/* Features list */}
        <div style={{ width: 380 }}>
          {[
            { icon: "🎨", text: "5 Conversion-Optimized Landing Pages" },
            { icon: "📧", text: "Automated Email Follow-Up Sequences" },
            { icon: "📊", text: "A/B Testing & Analytics" },
            { icon: "🤝", text: "Consultation Booking System" },
            { icon: "💼", text: "Outreach Pipeline Management" },
          ].map((item, i) => {
            const s = spring({ frame: frame - 30 - i * 8, fps, config: { damping: 16 } });
            return (
              <div
                key={item.text}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 14,
                  padding: "12px 0",
                  opacity: s,
                  transform: `translateX(${interpolate(s, [0, 1], [30, 0])}px)`,
                  borderBottom: i < 4 ? `1px solid ${COLORS.white}08` : "none",
                }}
              >
                <span style={{ fontSize: 22 }}>{item.icon}</span>
                <span style={{ fontFamily: FONTS.body, fontSize: 17, color: COLORS.white, fontWeight: 500 }}>{item.text}</span>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};
