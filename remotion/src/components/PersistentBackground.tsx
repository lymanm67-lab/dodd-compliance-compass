import { AbsoluteFill, useCurrentFrame, interpolate } from "remotion";
import { COLORS } from "../theme";

export const PersistentBackground: React.FC = () => {
  const frame = useCurrentFrame();
  const drift = interpolate(frame, [0, 1200], [0, 80]);

  return (
    <AbsoluteFill style={{ background: `linear-gradient(135deg, ${COLORS.bg} 0%, #0d1225 50%, #0f1630 100%)` }}>
      {/* Blue orb */}
      <div
        style={{
          position: "absolute",
          width: 900,
          height: 900,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${COLORS.primary}18 0%, transparent 70%)`,
          top: -300 + Math.sin(frame * 0.015) * 40,
          right: -200 + drift * 0.6,
          filter: "blur(100px)",
        }}
      />
      {/* Green orb */}
      <div
        style={{
          position: "absolute",
          width: 600,
          height: 600,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${COLORS.accent}12 0%, transparent 70%)`,
          bottom: -150 + Math.cos(frame * 0.012) * 25,
          left: -100 - drift * 0.4,
          filter: "blur(80px)",
        }}
      />
      {/* Purple orb */}
      <div
        style={{
          position: "absolute",
          width: 500,
          height: 500,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${COLORS.purple}0a 0%, transparent 70%)`,
          top: 300 + Math.sin(frame * 0.01 + 2) * 20,
          left: 400 + drift * 0.3,
          filter: "blur(90px)",
        }}
      />
      {/* Subtle grid */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: `linear-gradient(${COLORS.white}04 1px, transparent 1px), linear-gradient(90deg, ${COLORS.white}04 1px, transparent 1px)`,
          backgroundSize: "60px 60px",
          opacity: interpolate(frame, [0, 40], [0, 0.5], { extrapolateRight: "clamp" }),
        }}
      />
    </AbsoluteFill>
  );
};
