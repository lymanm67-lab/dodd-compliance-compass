import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring } from "remotion";
import { COLORS, FONTS } from "../theme";

const budgetItems = [
  { name: "Staff Wages", planned: 12000, actual: 9800, icon: "👥" },
  { name: "Facility", planned: 5000, actual: 4200, icon: "🏠" },
  { name: "Transport", planned: 3000, actual: 3400, icon: "🚐" },
  { name: "Supplies", planned: 2500, actual: 2100, icon: "📦" },
];

export const Scene4Budget: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headerOpacity = interpolate(frame, [0, 20], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Overall budget circle
  const totalPlanned = budgetItems.reduce((s, b) => s + b.planned, 0);
  const totalActual = budgetItems.reduce((s, b) => s + b.actual, 0);
  const overallPct = Math.round((totalActual / totalPlanned) * 100);

  const circleSpring = spring({ frame: frame - 15, fps, config: { damping: 20, stiffness: 60 } });
  const circleProgress = interpolate(circleSpring, [0, 1], [0, overallPct]);
  const circumference = 2 * Math.PI * 90;
  const dashOffset = circumference - (circleProgress / 100) * circumference;

  return (
    <AbsoluteFill style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 120, padding: 100 }}>
      {/* Left: Budget circle */}
      <div style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div style={{ position: "absolute", top: -80, left: -20 }}>
          <div style={{ fontFamily: FONTS.body, fontSize: 18, fontWeight: 600, color: COLORS.purple, textTransform: "uppercase", letterSpacing: 3, opacity: headerOpacity }}>Step 3</div>
          <h2 style={{ fontFamily: FONTS.display, fontSize: 48, fontWeight: 700, color: COLORS.white, margin: "8px 0 0", opacity: headerOpacity }}>Budget Builder</h2>
        </div>

        <svg width={240} height={240} style={{ transform: "rotate(-90deg)", marginTop: 40 }}>
          <circle cx={120} cy={120} r={90} fill="none" stroke={`${COLORS.white}10`} strokeWidth={16} />
          <circle
            cx={120} cy={120} r={90}
            fill="none"
            stroke={COLORS.emerald}
            strokeWidth={16}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
          />
        </svg>
        <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -30%)", textAlign: "center", marginTop: 20 }}>
          <div style={{ fontFamily: FONTS.display, fontSize: 52, fontWeight: 700, color: COLORS.white }}>
            {Math.round(circleProgress)}%
          </div>
          <div style={{ fontFamily: FONTS.body, fontSize: 16, color: COLORS.muted }}>Budget Used</div>
        </div>
      </div>

      {/* Right: Budget items */}
      <div style={{ display: "flex", flexDirection: "column", gap: 20, width: 500 }}>
        {budgetItems.map((item, i) => {
          const delay = i * 12 + 25;
          const itemSpring = spring({ frame: frame - delay, fps, config: { damping: 15 } });
          const pct = Math.round((item.actual / item.planned) * 100);
          const isOver = pct > 100;
          const isWarning = pct >= 80 && pct <= 100;
          const barColor = isOver ? COLORS.rose : isWarning ? COLORS.amber : COLORS.emerald;

          return (
            <div
              key={item.name}
              style={{
                opacity: itemSpring,
                transform: `translateY(${interpolate(itemSpring, [0, 1], [20, 0])}px)`,
                background: `${COLORS.white}06`,
                borderRadius: 14,
                padding: "16px 20px",
                border: `1px solid ${isOver ? COLORS.rose + "40" : COLORS.white + "08"}`,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span style={{ fontSize: 22 }}>{item.icon}</span>
                  <span style={{ fontFamily: FONTS.body, fontSize: 17, color: COLORS.white, fontWeight: 600 }}>{item.name}</span>
                </div>
                <span style={{ fontFamily: FONTS.display, fontSize: 18, color: barColor, fontWeight: 700 }}>
                  {Math.round(interpolate(itemSpring, [0, 1], [0, pct]))}%
                </span>
              </div>
              <div style={{ height: 8, borderRadius: 4, background: `${COLORS.white}10`, overflow: "hidden" }}>
                <div
                  style={{
                    width: `${Math.min(interpolate(itemSpring, [0, 1], [0, pct]), 100)}%`,
                    height: "100%",
                    borderRadius: 4,
                    background: barColor,
                  }}
                />
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6 }}>
                <span style={{ fontFamily: FONTS.body, fontSize: 13, color: COLORS.muted }}>
                  ${item.actual.toLocaleString()} / ${item.planned.toLocaleString()}
                </span>
                {isOver && <span style={{ fontFamily: FONTS.body, fontSize: 13, color: COLORS.rose, fontWeight: 600 }}>⚠ Over budget</span>}
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
