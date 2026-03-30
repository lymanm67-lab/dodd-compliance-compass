import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring } from "remotion";
import { COLORS, FONTS } from "../theme";

export const Scene3Compliance: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headerSpring = spring({ frame, fps, config: { damping: 18 } });

  const features = [
    { icon: "📅", title: "Compliance Calendar", desc: "Track deadlines, renewals, and audit dates", color: COLORS.primary },
    { icon: "📋", title: "Staff Certifications", desc: "Monitor CPR, first aid, and DODD training", color: COLORS.accent },
    { icon: "🔍", title: "Audit Readiness", desc: "Pre-audit checklists and gap analysis", color: COLORS.amber },
    { icon: "📄", title: "Document Vault", desc: "Organized, searchable policy storage", color: COLORS.purple },
  ];

  return (
    <AbsoluteFill style={{ padding: "80px 120px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14, opacity: headerSpring, marginBottom: 12 }}>
        <div style={{ width: 40, height: 40, borderRadius: 10, background: `${COLORS.accent}20`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>
          ✅
        </div>
        <span style={{ fontFamily: FONTS.body, fontSize: 18, fontWeight: 600, color: COLORS.accent, textTransform: "uppercase", letterSpacing: 2 }}>
          Compliance Suite
        </span>
      </div>

      <h2 style={{ fontFamily: FONTS.display, fontSize: 60, fontWeight: 800, color: COLORS.white, margin: "0 0 10px", opacity: headerSpring, letterSpacing: -1 }}>
        Never Miss a Deadline
      </h2>
      <p style={{ fontFamily: FONTS.body, fontSize: 24, color: COLORS.muted, margin: "0 0 50px", opacity: interpolate(frame, [8, 25], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>
        Automated compliance tracking for Ohio DODD providers
      </p>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
        {features.map((f, i) => {
          const s = spring({ frame: frame - 12 - i * 10, fps, config: { damping: 16 } });
          const y = interpolate(s, [0, 1], [40, 0]);
          return (
            <div
              key={f.title}
              style={{
                transform: `translateY(${y}px) scale(${s})`,
                background: COLORS.bgCard,
                border: `1px solid ${f.color}25`,
                borderRadius: 16,
                padding: "30px 32px",
                display: "flex",
                gap: 20,
                alignItems: "flex-start",
              }}
            >
              <div style={{ fontSize: 36, lineHeight: 1, marginTop: 2 }}>{f.icon}</div>
              <div>
                <p style={{ fontFamily: FONTS.display, fontSize: 26, fontWeight: 700, color: COLORS.white, margin: 0 }}>{f.title}</p>
                <p style={{ fontFamily: FONTS.body, fontSize: 18, color: COLORS.muted, margin: "6px 0 0", fontWeight: 400 }}>{f.desc}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Animated progress bar */}
      <div style={{ marginTop: 40, display: "flex", alignItems: "center", gap: 20 }}>
        <span style={{ fontFamily: FONTS.body, fontSize: 18, color: COLORS.muted, fontWeight: 500 }}>Audit Readiness</span>
        <div style={{ flex: 1, height: 12, background: `${COLORS.white}10`, borderRadius: 6, overflow: "hidden" }}>
          <div
            style={{
              width: `${interpolate(frame, [60, 120], [0, 94], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}%`,
              height: "100%",
              background: `linear-gradient(90deg, ${COLORS.accent}, ${COLORS.primary})`,
              borderRadius: 6,
            }}
          />
        </div>
        <span style={{ fontFamily: FONTS.display, fontSize: 22, color: COLORS.accent, fontWeight: 700 }}>
          {Math.round(interpolate(frame, [60, 120], [0, 94], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }))}%
        </span>
      </div>
    </AbsoluteFill>
  );
};
