import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring } from "remotion";
import { COLORS, FONTS } from "../theme";

export const Scene6Operations: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headerSpring = spring({ frame, fps, config: { damping: 18 } });

  const modules = [
    { icon: "📍", title: "EVV Tracking", desc: "GPS-verified visit logging", color: COLORS.primary, stat: "Real-time" },
    { icon: "💰", title: "Billing & Claims", desc: "Medicaid claim management", color: COLORS.accent, stat: "$284K/mo" },
    { icon: "👥", title: "Staff Management", desc: "Credentials, scheduling, payroll", color: COLORS.amber, stat: "48 staff" },
    { icon: "📁", title: "Document Hub", desc: "Secure cloud storage with OCR", color: COLORS.cyan, stat: "1,240 docs" },
    { icon: "💳", title: "Business Credit", desc: "Credit building & monitoring", color: COLORS.gold, stat: "720 score" },
    { icon: "📊", title: "Custom Reports", desc: "Exportable analytics & charts", color: COLORS.purple, stat: "15 reports" },
  ];

  return (
    <AbsoluteFill style={{ padding: "80px 120px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14, opacity: headerSpring, marginBottom: 12 }}>
        <div style={{ width: 40, height: 40, borderRadius: 10, background: `${COLORS.amber}20`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>
          ⚙️
        </div>
        <span style={{ fontFamily: FONTS.body, fontSize: 18, fontWeight: 600, color: COLORS.amber, textTransform: "uppercase", letterSpacing: 2 }}>
          Operations Hub
        </span>
      </div>

      <h2 style={{ fontFamily: FONTS.display, fontSize: 60, fontWeight: 800, color: COLORS.white, margin: "0 0 10px", opacity: headerSpring, letterSpacing: -1 }}>
        Everything in One Place
      </h2>
      <p style={{ fontFamily: FONTS.body, fontSize: 24, color: COLORS.muted, margin: "0 0 44px", opacity: interpolate(frame, [8, 25], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>
        Streamline daily operations with integrated tools
      </p>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 20 }}>
        {modules.map((mod, i) => {
          const s = spring({ frame: frame - 12 - i * 7, fps, config: { damping: 16 } });
          const y = interpolate(s, [0, 1], [35, 0]);
          return (
            <div
              key={mod.title}
              style={{
                transform: `translateY(${y}px) scale(${s})`,
                background: COLORS.bgCard,
                border: `1px solid ${mod.color}20`,
                borderRadius: 16,
                padding: "26px 28px",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
                <span style={{ fontSize: 32, lineHeight: 1 }}>{mod.icon}</span>
                <span style={{ fontFamily: FONTS.body, fontSize: 13, fontWeight: 600, color: mod.color, background: `${mod.color}15`, padding: "4px 12px", borderRadius: 8 }}>
                  {mod.stat}
                </span>
              </div>
              <p style={{ fontFamily: FONTS.display, fontSize: 22, fontWeight: 700, color: COLORS.white, margin: 0 }}>{mod.title}</p>
              <p style={{ fontFamily: FONTS.body, fontSize: 15, color: COLORS.muted, margin: "6px 0 0", fontWeight: 400 }}>{mod.desc}</p>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
