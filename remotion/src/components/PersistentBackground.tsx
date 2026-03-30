import { AbsoluteFill, useCurrentFrame, interpolate } from "remotion";
import { COLORS } from "../theme";

export const PersistentBackground: React.FC = () => {
  const frame = useCurrentFrame();
  const hue = interpolate(frame, [0, 750], [210, 240]);
  const drift = interpolate(frame, [0, 750], [0, 60]);

  return (
    <AbsoluteFill style={{ background: COLORS.bg }}>
      {/* Subtle gradient orbs */}
      <div
        style={{
          position: "absolute",
          width: 800,
          height: 800,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${COLORS.emerald}15 0%, transparent 70%)`,
          top: -200 + Math.sin(frame * 0.02) * 30,
          right: -200 + drift,
          filter: "blur(80px)",
        }}
      />
      <div
        style={{
          position: "absolute",
          width: 600,
          height: 600,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${COLORS.amber}10 0%, transparent 70%)`,
          bottom: -100 + Math.cos(frame * 0.015) * 20,
          left: -100 - drift * 0.5,
          filter: "blur(60px)",
        }}
      />
      {/* Grid pattern */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: `linear-gradient(${COLORS.white}05 1px, transparent 1px), linear-gradient(90deg, ${COLORS.white}05 1px, transparent 1px)`,
          backgroundSize: "80px 80px",
          opacity: interpolate(frame, [0, 60], [0, 0.4], { extrapolateRight: "clamp" }),
        }}
      />
    </AbsoluteFill>
  );
};
