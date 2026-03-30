import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring } from "remotion";
import { COLORS, FONTS } from "../theme";

export const Scene1Intro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const logoScale = spring({ frame, fps, config: { damping: 12, stiffness: 100 } });
  const logoRotate = interpolate(logoScale, [0, 1], [-15, 0]);

  const titleSpring = spring({ frame: frame - 8, fps, config: { damping: 15, stiffness: 120 } });
  const titleY = interpolate(titleSpring, [0, 1], [60, 0]);

  const subOpacity = interpolate(frame, [25, 50], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const subY = interpolate(frame, [25, 50], [25, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const badgeScale = spring({ frame: frame - 40, fps, config: { damping: 10 } });

  const pillars = ["Compliance", "Operations", "Growth", "Training"];
  const pulse = Math.sin(frame * 0.06) * 4;

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      {/* Shield icon */}
      <div
        style={{
          transform: `scale(${logoScale}) rotate(${logoRotate}deg) translateY(${pulse}px)`,
          marginBottom: 24,
          fontSize: 100,
          lineHeight: 1,
        }}
      >
        🛡️
      </div>

      <h1
        style={{
          fontFamily: FONTS.display,
          fontSize: 92,
          fontWeight: 800,
          color: COLORS.white,
          textAlign: "center",
          transform: `translateY(${titleY}px) scale(${titleSpring})`,
          lineHeight: 1.05,
          margin: 0,
          letterSpacing: -2,
        }}
      >
        Focus<span style={{ color: COLORS.primary }}>OS</span>
      </h1>

      <p
        style={{
          fontFamily: FONTS.body,
          fontSize: 34,
          color: COLORS.muted,
          textAlign: "center",
          opacity: subOpacity,
          transform: `translateY(${subY}px)`,
          marginTop: 16,
          fontWeight: 400,
        }}
      >
        Your DODD Compliance Command Center
      </p>

      {/* Feature pillars */}
      <div style={{ display: "flex", gap: 16, marginTop: 40 }}>
        {pillars.map((label, i) => {
          const s = spring({ frame: frame - 50 - i * 8, fps, config: { damping: 14 } });
          const colors = [COLORS.primary, COLORS.accent, COLORS.purple, COLORS.amber];
          return (
            <div
              key={label}
              style={{
                transform: `scale(${s})`,
                background: `${colors[i]}20`,
                border: `1px solid ${colors[i]}40`,
                borderRadius: 20,
                padding: "8px 22px",
                fontFamily: FONTS.body,
                fontSize: 18,
                fontWeight: 600,
                color: colors[i],
              }}
            >
              {label}
            </div>
          );
        })}
      </div>

      {/* Badge */}
      <div
        style={{
          marginTop: 36,
          transform: `scale(${badgeScale})`,
          background: `linear-gradient(135deg, ${COLORS.primary}, ${COLORS.primaryGlow})`,
          borderRadius: 30,
          padding: "10px 28px",
          display: "flex",
          alignItems: "center",
          gap: 10,
        }}
      >
        <span style={{ fontSize: 18 }}>⚡</span>
        <span style={{ fontFamily: FONTS.body, fontSize: 18, fontWeight: 600, color: COLORS.white }}>
          Built for Ohio HCBS Providers
        </span>
      </div>
    </AbsoluteFill>
  );
};
