import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring } from "remotion";
import { COLORS, FONTS } from "../theme";

const mockReceipt = {
  vendor: "Office Depot",
  amount: "$247.89",
  date: "Mar 28, 2026",
  category: "Office Supplies",
};

export const Scene2Receipt: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Phone mockup slides in from left
  const phoneX = interpolate(
    spring({ frame, fps, config: { damping: 18, stiffness: 100 } }),
    [0, 1], [-400, 0]
  );

  // Receipt "scan" effect - a light sweep
  const scanY = interpolate(frame, [30, 70], [-100, 500], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const scanOpacity = frame >= 30 && frame <= 70 ? 0.6 : 0;

  // Extracted data appears with stagger
  const field1 = spring({ frame: frame - 75, fps, config: { damping: 15 } });
  const field2 = spring({ frame: frame - 85, fps, config: { damping: 15 } });
  const field3 = spring({ frame: frame - 95, fps, config: { damping: 15 } });
  const field4 = spring({ frame: frame - 105, fps, config: { damping: 15 } });

  const checkmark = spring({ frame: frame - 120, fps, config: { damping: 8 } });

  // Label on left side
  const labelOpacity = interpolate(frame, [5, 25], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 100 }}>
      {/* Left: Phone with receipt */}
      <div style={{ transform: `translateX(${phoneX}px)`, position: "relative" }}>
        {/* Section label */}
        <div
          style={{
            position: "absolute",
            top: -60,
            left: 0,
            fontFamily: FONTS.body,
            fontSize: 18,
            fontWeight: 600,
            color: COLORS.emerald,
            textTransform: "uppercase",
            letterSpacing: 3,
            opacity: labelOpacity,
          }}
        >
          Step 1
        </div>
        <h2
          style={{
            position: "absolute",
            top: -105,
            left: 0,
            fontFamily: FONTS.display,
            fontSize: 48,
            fontWeight: 700,
            color: COLORS.white,
            margin: 0,
            opacity: labelOpacity,
          }}
        >
          Scan Receipts
        </h2>

        {/* Phone frame */}
        <div
          style={{
            width: 320,
            height: 560,
            borderRadius: 36,
            border: `3px solid ${COLORS.white}20`,
            background: COLORS.bgLight,
            overflow: "hidden",
            position: "relative",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {/* Receipt image placeholder */}
          <div
            style={{
              width: 240,
              height: 380,
              background: `linear-gradient(180deg, ${COLORS.white}08, ${COLORS.white}04)`,
              borderRadius: 12,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 10,
              border: `1px dashed ${COLORS.white}15`,
            }}
          >
            <span style={{ fontSize: 60 }}>🧾</span>
            <span style={{ fontFamily: FONTS.body, fontSize: 14, color: COLORS.muted }}>
              Receipt Image
            </span>
          </div>

          {/* Scan line */}
          <div
            style={{
              position: "absolute",
              left: 20,
              right: 20,
              top: scanY,
              height: 3,
              background: `linear-gradient(90deg, transparent, ${COLORS.emerald}, transparent)`,
              opacity: scanOpacity,
              boxShadow: `0 0 20px ${COLORS.emerald}60`,
            }}
          />
        </div>
      </div>

      {/* Right: Extracted data */}
      <div style={{ display: "flex", flexDirection: "column", gap: 20, width: 450 }}>
        {[
          { label: "Vendor", value: mockReceipt.vendor, spring: field1, icon: "🏪" },
          { label: "Amount", value: mockReceipt.amount, spring: field2, icon: "💰" },
          { label: "Date", value: mockReceipt.date, spring: field3, icon: "📅" },
          { label: "Category", value: mockReceipt.category, spring: field4, icon: "📂" },
        ].map((field) => (
          <div
            key={field.label}
            style={{
              transform: `translateX(${interpolate(field.spring, [0, 1], [60, 0])}px)`,
              opacity: field.spring,
              background: `${COLORS.white}08`,
              borderRadius: 16,
              padding: "18px 24px",
              display: "flex",
              alignItems: "center",
              gap: 16,
              border: `1px solid ${COLORS.white}10`,
            }}
          >
            <span style={{ fontSize: 28 }}>{field.icon}</span>
            <div>
              <div
                style={{
                  fontFamily: FONTS.body,
                  fontSize: 14,
                  color: COLORS.muted,
                  fontWeight: 400,
                }}
              >
                {field.label}
              </div>
              <div
                style={{
                  fontFamily: FONTS.display,
                  fontSize: 26,
                  color: COLORS.white,
                  fontWeight: 700,
                }}
              >
                {field.value}
              </div>
            </div>
          </div>
        ))}

        {/* Checkmark success */}
        <div
          style={{
            transform: `scale(${checkmark})`,
            display: "flex",
            alignItems: "center",
            gap: 12,
            marginTop: 10,
            justifyContent: "center",
          }}
        >
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: "50%",
              background: COLORS.emerald,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 22,
            }}
          >
            ✓
          </div>
          <span
            style={{
              fontFamily: FONTS.body,
              fontSize: 18,
              color: COLORS.emerald,
              fontWeight: 600,
            }}
          >
            Auto-extracted by AI
          </span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
