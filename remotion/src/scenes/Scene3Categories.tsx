import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring } from "remotion";
import { COLORS, FONTS } from "../theme";

const categories = [
  { name: "Staff Wages", percent: 45, color: COLORS.emerald, icon: "👥" },
  { name: "Facility Costs", percent: 20, color: COLORS.amber, icon: "🏠" },
  { name: "Transportation", percent: 12, color: COLORS.purple, icon: "🚐" },
  { name: "Supplies", percent: 10, color: COLORS.rose, icon: "📦" },
  { name: "Insurance", percent: 8, color: "#3b82f6", icon: "🛡️" },
  { name: "Training", percent: 5, color: "#ec4899", icon: "📚" },
];

export const Scene3Categories: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const labelOpacity = interpolate(frame, [0, 20], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: 120 }}>
      {/* Header */}
      <div style={{ position: "absolute", top: 120, left: 140 }}>
        <div
          style={{
            fontFamily: FONTS.body,
            fontSize: 18,
            fontWeight: 600,
            color: COLORS.amber,
            textTransform: "uppercase",
            letterSpacing: 3,
            opacity: labelOpacity,
          }}
        >
          Step 2
        </div>
        <h2
          style={{
            fontFamily: FONTS.display,
            fontSize: 52,
            fontWeight: 700,
            color: COLORS.white,
            margin: "8px 0 0",
            opacity: labelOpacity,
          }}
        >
          Smart Categories
        </h2>
        <p
          style={{
            fontFamily: FONTS.body,
            fontSize: 22,
            color: COLORS.muted,
            marginTop: 8,
            opacity: labelOpacity,
          }}
        >
          Provider-specific expense buckets with tax guidance
        </p>
      </div>

      {/* Category bars */}
      <div style={{ display: "flex", flexDirection: "column", gap: 22, width: "100%", maxWidth: 1200, marginTop: 100 }}>
        {categories.map((cat, i) => {
          const delay = i * 10 + 20;
          const barSpring = spring({ frame: frame - delay, fps, config: { damping: 20, stiffness: 80 } });
          const barWidth = interpolate(barSpring, [0, 1], [0, cat.percent]);

          return (
            <div key={cat.name} style={{ display: "flex", alignItems: "center", gap: 20 }}>
              {/* Icon + Name */}
              <div
                style={{
                  width: 200,
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  opacity: barSpring,
                  transform: `translateX(${interpolate(barSpring, [0, 1], [-30, 0])}px)`,
                }}
              >
                <span style={{ fontSize: 28 }}>{cat.icon}</span>
                <span
                  style={{
                    fontFamily: FONTS.body,
                    fontSize: 18,
                    color: COLORS.white,
                    fontWeight: 600,
                    whiteSpace: "nowrap",
                  }}
                >
                  {cat.name}
                </span>
              </div>

              {/* Bar */}
              <div
                style={{
                  flex: 1,
                  height: 38,
                  borderRadius: 10,
                  background: `${COLORS.white}08`,
                  overflow: "hidden",
                  position: "relative",
                }}
              >
                <div
                  style={{
                    width: `${barWidth}%`,
                    height: "100%",
                    borderRadius: 10,
                    background: `linear-gradient(90deg, ${cat.color}cc, ${cat.color})`,
                    boxShadow: `0 0 20px ${cat.color}30`,
                  }}
                />
              </div>

              {/* Percent */}
              <div
                style={{
                  width: 60,
                  fontFamily: FONTS.display,
                  fontSize: 22,
                  color: cat.color,
                  fontWeight: 700,
                  textAlign: "right",
                  opacity: barSpring,
                }}
              >
                {Math.round(interpolate(barSpring, [0, 1], [0, cat.percent]))}%
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
