import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring } from "remotion";
import { COLORS, FONTS } from "../theme";

export const Scene7CTA: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const logoScale = spring({ frame, fps, config: { damping: 10, stiffness: 80 } });
  const titleSpring = spring({ frame: frame - 10, fps, config: { damping: 14 } });
  const titleY = interpolate(titleSpring, [0, 1], [50, 0]);

  const ctaScale = spring({ frame: frame - 40, fps, config: { damping: 12 } });
  const urlOpacity = interpolate(frame, [55, 75], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const pulse = Math.sin(frame * 0.08) * 3;

  const stats = [
    { label: "Pages & Tools", value: "150+" },
    { label: "AI Models", value: "12" },
    { label: "Compliance Modules", value: "25+" },
  ];

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      {/* Radial glow behind CTA */}
      <div
        style={{
          position: "absolute",
          width: 800,
          height: 800,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${COLORS.primary}15 0%, transparent 60%)`,
          filter: "blur(60px)",
        }}
      />

      <div style={{ transform: `scale(${logoScale}) translateY(${pulse}px)`, fontSize: 80, lineHeight: 1, marginBottom: 20 }}>
        🛡️
      </div>

      <h2
        style={{
          fontFamily: FONTS.display,
          fontSize: 76,
          fontWeight: 800,
          color: COLORS.white,
          textAlign: "center",
          transform: `translateY(${titleY}px)`,
          opacity: titleSpring,
          margin: 0,
          letterSpacing: -2,
          lineHeight: 1.1,
        }}
      >
        Start Your <span style={{ color: COLORS.primary }}>Compliance</span>
        <br />
        Journey Today
      </h2>

      {/* Stats row */}
      <div style={{ display: "flex", gap: 40, marginTop: 36 }}>
        {stats.map((stat, i) => {
          const s = spring({ frame: frame - 25 - i * 8, fps, config: { damping: 14 } });
          return (
            <div key={stat.label} style={{ textAlign: "center", opacity: s, transform: `scale(${s})` }}>
              <p style={{ fontFamily: FONTS.display, fontSize: 38, fontWeight: 800, color: COLORS.primary, margin: 0 }}>{stat.value}</p>
              <p style={{ fontFamily: FONTS.body, fontSize: 16, color: COLORS.muted, margin: "4px 0 0", fontWeight: 500 }}>{stat.label}</p>
            </div>
          );
        })}
      </div>

      {/* CTA button */}
      <div
        style={{
          marginTop: 40,
          transform: `scale(${ctaScale}) translateY(${pulse}px)`,
          background: `linear-gradient(135deg, ${COLORS.primary}, ${COLORS.purple})`,
          borderRadius: 16,
          padding: "18px 48px",
          boxShadow: `0 8px 32px ${COLORS.primary}40`,
        }}
      >
        <span style={{ fontFamily: FONTS.display, fontSize: 24, fontWeight: 700, color: COLORS.white }}>
          Get Started Free →
        </span>
      </div>

      {/* URL */}
      <p
        style={{
          fontFamily: FONTS.body,
          fontSize: 20,
          color: COLORS.muted,
          marginTop: 24,
          opacity: urlOpacity,
          fontWeight: 500,
        }}
      >
        dodd-compliance-compass.lovable.app
      </p>
    </AbsoluteFill>
  );
};
