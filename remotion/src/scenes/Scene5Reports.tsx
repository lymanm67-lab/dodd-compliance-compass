import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring } from "remotion";
import { COLORS, FONTS } from "../theme";

const reportCards = [
  { title: "P&L Statement", icon: "📊", value: "$42,300", label: "Net Income", color: COLORS.emerald },
  { title: "Cash Flow", icon: "💧", value: "$18,500", label: "Available", color: "#3b82f6" },
  { title: "Expense Trend", icon: "📈", value: "-12%", label: "vs Last Month", color: COLORS.amber },
];

export const Scene5Reports: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headerOpacity = interpolate(frame, [0, 20], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // FocusOS logo / CTA
  const ctaSpring = spring({ frame: frame - 100, fps, config: { damping: 12 } });
  const ctaOpacity = interpolate(frame, [95, 115], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // "Real-time" pulse
  const pulse = Math.sin(frame * 0.15) * 0.15 + 1;

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: 100 }}>
      {/* Header */}
      <div style={{ position: "absolute", top: 120, textAlign: "center", opacity: headerOpacity }}>
        <div style={{ fontFamily: FONTS.body, fontSize: 18, fontWeight: 600, color: "#3b82f6", textTransform: "uppercase", letterSpacing: 3 }}>Step 4</div>
        <h2 style={{ fontFamily: FONTS.display, fontSize: 52, fontWeight: 700, color: COLORS.white, margin: "8px 0 0" }}>
          Live Financial Reports
        </h2>
        <p style={{ fontFamily: FONTS.body, fontSize: 22, color: COLORS.muted, marginTop: 8 }}>
          Auto-refresh when new receipts are scanned
        </p>
      </div>

      {/* Report cards */}
      <div style={{ display: "flex", gap: 40, marginTop: 40 }}>
        {reportCards.map((card, i) => {
          const delay = i * 15 + 30;
          const cardSpring = spring({ frame: frame - delay, fps, config: { damping: 14 } });
          const cardScale = interpolate(cardSpring, [0, 1], [0.7, 1]);
          const cardY = interpolate(cardSpring, [0, 1], [40, 0]);

          return (
            <div
              key={card.title}
              style={{
                width: 340,
                background: `${COLORS.white}08`,
                borderRadius: 24,
                padding: "40px 36px",
                border: `1px solid ${card.color}30`,
                transform: `translateY(${cardY}px) scale(${cardScale})`,
                opacity: cardSpring,
                textAlign: "center",
                position: "relative",
              }}
            >
              {/* Real-time indicator */}
              <div
                style={{
                  position: "absolute",
                  top: 16,
                  right: 16,
                  width: 10,
                  height: 10,
                  borderRadius: "50%",
                  background: COLORS.emerald,
                  transform: `scale(${pulse})`,
                  boxShadow: `0 0 10px ${COLORS.emerald}60`,
                }}
              />

              <span style={{ fontSize: 48 }}>{card.icon}</span>
              <h3 style={{ fontFamily: FONTS.body, fontSize: 18, color: COLORS.muted, fontWeight: 600, marginTop: 16 }}>
                {card.title}
              </h3>
              <div style={{ fontFamily: FONTS.display, fontSize: 48, fontWeight: 700, color: card.color, marginTop: 12 }}>
                {card.value}
              </div>
              <div style={{ fontFamily: FONTS.body, fontSize: 16, color: COLORS.muted, marginTop: 4 }}>
                {card.label}
              </div>
            </div>
          );
        })}
      </div>

      {/* CTA */}
      <div
        style={{
          position: "absolute",
          bottom: 100,
          transform: `scale(${ctaSpring})`,
          opacity: ctaOpacity,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 12,
        }}
      >
        <div
          style={{
            background: `linear-gradient(135deg, ${COLORS.emerald}, ${COLORS.emerald}dd)`,
            borderRadius: 16,
            padding: "16px 48px",
            boxShadow: `0 8px 30px ${COLORS.emerald}40`,
          }}
        >
          <span style={{ fontFamily: FONTS.display, fontSize: 28, fontWeight: 700, color: COLORS.white }}>
            FocusOS™ Expense Tracker
          </span>
        </div>
        <span style={{ fontFamily: FONTS.body, fontSize: 16, color: COLORS.muted }}>
          Scan → Categorize → Budget → Report — All Automatic
        </span>
      </div>
    </AbsoluteFill>
  );
};
