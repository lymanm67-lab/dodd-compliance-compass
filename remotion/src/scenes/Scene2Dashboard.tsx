import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring, Sequence } from "remotion";
import { COLORS, FONTS } from "../theme";

const MetricCard: React.FC<{
  label: string;
  value: string;
  color: string;
  delay: number;
}> = ({ label, value, color, delay }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - delay, fps, config: { damping: 16 } });

  return (
    <div
      style={{
        transform: `scale(${s}) translateY(${interpolate(s, [0, 1], [30, 0])}px)`,
        background: COLORS.bgCard,
        border: `1px solid ${color}30`,
        borderRadius: 16,
        padding: "28px 32px",
        width: 260,
        position: "relative",
        overflow: "hidden",
      }}
    >
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: color }} />
      <p style={{ fontFamily: FONTS.body, fontSize: 16, color: COLORS.muted, margin: 0, fontWeight: 500 }}>
        {label}
      </p>
      <p style={{ fontFamily: FONTS.display, fontSize: 42, color: COLORS.white, margin: "8px 0 0", fontWeight: 700 }}>
        {value}
      </p>
    </div>
  );
};

export const Scene2Dashboard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headerSpring = spring({ frame, fps, config: { damping: 18 } });
  const headerX = interpolate(headerSpring, [0, 1], [-60, 0]);

  return (
    <AbsoluteFill style={{ padding: "80px 120px" }}>
      {/* Section label */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 14,
          transform: `translateX(${headerX}px)`,
          opacity: headerSpring,
          marginBottom: 12,
        }}
      >
        <div style={{ width: 40, height: 40, borderRadius: 10, background: `${COLORS.primary}20`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>
          📊
        </div>
        <span style={{ fontFamily: FONTS.body, fontSize: 18, fontWeight: 600, color: COLORS.primary, textTransform: "uppercase", letterSpacing: 2 }}>
          Command Center
        </span>
      </div>

      <h2
        style={{
          fontFamily: FONTS.display,
          fontSize: 64,
          fontWeight: 800,
          color: COLORS.white,
          margin: "0 0 12px",
          transform: `translateX(${headerX}px)`,
          opacity: headerSpring,
          letterSpacing: -1,
        }}
      >
        Real-Time Agency Intelligence
      </h2>
      <p
        style={{
          fontFamily: FONTS.body,
          fontSize: 24,
          color: COLORS.muted,
          margin: "0 0 50px",
          opacity: interpolate(frame, [10, 30], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}
      >
        Track compliance, revenue, staff, and client metrics at a glance
      </p>

      {/* Metrics row */}
      <div style={{ display: "flex", gap: 24, flexWrap: "wrap" }}>
        <MetricCard label="Compliance Score" value="94%" color={COLORS.accent} delay={15} />
        <MetricCard label="Active Clients" value="127" color={COLORS.primary} delay={22} />
        <MetricCard label="Monthly Revenue" value="$284K" color={COLORS.gold} delay={29} />
        <MetricCard label="Staff Certs" value="98%" color={COLORS.purple} delay={36} />
      </div>

      {/* Smart actions preview */}
      <Sequence from={55}>
        <div
          style={{
            marginTop: 40,
            background: COLORS.bgCard,
            border: `1px solid ${COLORS.amber}30`,
            borderRadius: 16,
            padding: "24px 32px",
            opacity: interpolate(frame - 55, [0, 20], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
            transform: `translateY(${interpolate(frame - 55, [0, 20], [20, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}px)`,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
            <span style={{ fontSize: 20 }}>🔔</span>
            <span style={{ fontFamily: FONTS.body, fontSize: 20, fontWeight: 600, color: COLORS.white }}>
              Smart Action Items
            </span>
          </div>
          <div style={{ display: "flex", gap: 16 }}>
            {[
              { text: "3 certifications expiring this week", color: COLORS.rose },
              { text: "EVV submissions due tomorrow", color: COLORS.amber },
              { text: "2 compliance events upcoming", color: COLORS.primary },
            ].map((item, i) => (
              <div
                key={i}
                style={{
                  background: `${item.color}10`,
                  border: `1px solid ${item.color}25`,
                  borderRadius: 10,
                  padding: "10px 18px",
                  fontFamily: FONTS.body,
                  fontSize: 15,
                  color: item.color,
                  fontWeight: 500,
                  flex: 1,
                }}
              >
                {item.text}
              </div>
            ))}
          </div>
        </div>
      </Sequence>
    </AbsoluteFill>
  );
};
