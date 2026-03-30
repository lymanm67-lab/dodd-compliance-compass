import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring } from "remotion";
import { COLORS, FONTS } from "../theme";

export const Scene1Intro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const titleScale = spring({ frame, fps, config: { damping: 15, stiffness: 120 } });
  const titleY = interpolate(titleScale, [0, 1], [80, 0]);

  const subtitleOpacity = interpolate(frame, [20, 45], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const subtitleY = interpolate(frame, [20, 45], [30, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const badgeScale = spring({ frame: frame - 35, fps, config: { damping: 12 } });

  const iconSpring = spring({ frame: frame - 10, fps, config: { damping: 10, stiffness: 80 } });
  const iconRotate = interpolate(iconSpring, [0, 1], [-90, 0]);
  const iconScale = interpolate(iconSpring, [0, 1], [0, 1]);

  // Floating receipt icon
  const receiptY = Math.sin(frame * 0.08) * 8;

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      {/* Animated receipt icon */}
      <div
        style={{
          transform: `scale(${iconScale}) rotate(${iconRotate}deg) translateY(${receiptY}px)`,
          marginBottom: 30,
          fontSize: 90,
          lineHeight: 1,
        }}
      >
        🧾
      </div>

      {/* Title */}
      <h1
        style={{
          fontFamily: FONTS.display,
          fontSize: 82,
          fontWeight: 700,
          color: COLORS.white,
          textAlign: "center",
          transform: `translateY(${titleY}px) scale(${titleScale})`,
          lineHeight: 1.1,
          margin: 0,
        }}
      >
        Smart Expense
        <br />
        <span style={{ color: COLORS.emerald }}>Tracker</span>
      </h1>

      {/* Subtitle */}
      <p
        style={{
          fontFamily: FONTS.body,
          fontSize: 32,
          color: COLORS.muted,
          textAlign: "center",
          opacity: subtitleOpacity,
          transform: `translateY(${subtitleY}px)`,
          marginTop: 20,
          fontWeight: 400,
        }}
      >
        AI-powered financial intelligence for HCBS providers
      </p>

      {/* Badge */}
      <div
        style={{
          marginTop: 30,
          transform: `scale(${badgeScale})`,
          background: `linear-gradient(135deg, ${COLORS.emerald}, ${COLORS.emerald}cc)`,
          borderRadius: 30,
          padding: "10px 28px",
          display: "flex",
          alignItems: "center",
          gap: 10,
        }}
      >
        <span style={{ fontSize: 20 }}>✨</span>
        <span
          style={{
            fontFamily: FONTS.body,
            fontSize: 20,
            fontWeight: 600,
            color: COLORS.white,
          }}
        >
          4 Features • 1 Workflow
        </span>
      </div>
    </AbsoluteFill>
  );
};
