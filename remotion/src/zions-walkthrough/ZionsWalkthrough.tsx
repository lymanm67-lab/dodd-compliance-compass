import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig, interpolate, spring } from "remotion";
import { COLORS, FONTS } from "../theme";

// 8 scenes × 225 frames @ 30fps = 60s
const SCENE = 225;

const Brand = () => (
  <div style={{
    position: "absolute", top: 40, left: 60, color: COLORS.white,
    fontFamily: FONTS.display, fontWeight: 800, fontSize: 26, letterSpacing: 0.5,
  }}>
    Zion's Caregivers <span style={{ color: COLORS.cyan, fontSize: 18, fontWeight: 600 }}>· Provider #7720020</span>
  </div>
);

const Footer = ({ text }: { text: string }) => (
  <div style={{
    position: "absolute", bottom: 40, left: 60, right: 60, color: COLORS.muted,
    fontFamily: FONTS.body, fontSize: 22,
  }}>{text}</div>
);

const Laptop = ({ children }: { children: React.ReactNode }) => (
  <div style={{
    position: "absolute", left: 80, top: 140, width: 880, height: 600,
    borderRadius: 24, background: COLORS.bgCard, border: `2px solid ${COLORS.primary}33`,
    boxShadow: "0 30px 80px rgba(0,0,0,0.5)", overflow: "hidden",
  }}>
    <div style={{ height: 32, background: "#1f2742", display: "flex", alignItems: "center", paddingLeft: 14, gap: 6 }}>
      {["#ef4444", "#fbbf24", "#22c55e"].map(c => <div key={c} style={{ width: 10, height: 10, borderRadius: 5, background: c }} />)}
      <div style={{ color: COLORS.muted, fontFamily: FONTS.body, fontSize: 13, marginLeft: 14 }}>focusosapp.com — Owner Dashboard</div>
    </div>
    <div style={{ padding: 28 }}>{children}</div>
  </div>
);

const Phone = ({ children }: { children: React.ReactNode }) => (
  <div style={{
    position: "absolute", right: 140, top: 110, width: 380, height: 740,
    borderRadius: 48, background: "#0b0f1c", border: `6px solid #1a2238`,
    boxShadow: "0 30px 80px rgba(0,0,0,0.6)", overflow: "hidden",
  }}>
    <div style={{ height: 36, background: "#0b0f1c", display: "flex", justifyContent: "center", alignItems: "center" }}>
      <div style={{ width: 100, height: 18, borderRadius: 9, background: "#000" }} />
    </div>
    <div style={{ background: COLORS.primary, color: "white", textAlign: "center", padding: 10, fontFamily: FONTS.body, fontWeight: 600, fontSize: 16 }}>
      Zion's Caregivers
    </div>
    <div style={{ padding: 18, color: COLORS.white, fontFamily: FONTS.body, height: "100%", background: "white" }}>{children}</div>
  </div>
);

const SceneShell = ({ title, sub, laptop, phone }: { title: string; sub: string; laptop: React.ReactNode; phone: React.ReactNode }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const titleY = spring({ frame, fps, config: { damping: 18 } });
  return (
    <AbsoluteFill style={{ background: `linear-gradient(135deg, ${COLORS.bg} 0%, #0f1430 100%)` }}>
      <Brand />
      <div style={{
        position: "absolute", top: 100, left: 0, right: 0, textAlign: "center",
        color: COLORS.white, fontFamily: FONTS.display, fontWeight: 800, fontSize: 44,
        transform: `translateY(${interpolate(titleY, [0, 1], [-30, 0])}px)`,
        opacity: titleY,
      }}>{title}</div>
      <Laptop>{laptop}</Laptop>
      <Phone>{phone}</Phone>
      <Footer text={sub} />
    </AbsoluteFill>
  );
};

const Pulse = ({ delay = 0, color = COLORS.cyan }: { delay?: number; color?: string }) => {
  const frame = useCurrentFrame();
  const t = interpolate(frame - delay, [0, 60], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{
      position: "absolute", top: 440, left: `${20 + t * 60}%`, width: 14, height: 14,
      borderRadius: 7, background: color, boxShadow: `0 0 30px ${color}`, opacity: t > 0 && t < 1 ? 1 : 0,
    }} />
  );
};

const Scene1 = () => (
  <SceneShell title="1. Invite + Install" sub="Owner emails invite · staff adds to Home Screen · magic-link sign in"
    laptop={
      <div style={{ color: COLORS.white, fontFamily: FONTS.body }}>
        <div style={{ fontSize: 18, opacity: 0.7, marginBottom: 8 }}>Team Page</div>
        <div style={{ background: COLORS.primary, color: "white", borderRadius: 12, padding: 20, marginBottom: 14 }}>
          ✉️ Invite sent to: caregiver@zions.com
        </div>
        <div style={{ background: "#1a2238", borderRadius: 12, padding: 20, color: COLORS.cyan }}>
          📱 Install link: focusosapp.com/install
        </div>
      </div>
    }
    phone={
      <div style={{ color: COLORS.bg }}>
        <div style={{ fontSize: 14, marginBottom: 12 }}>You're invited to</div>
        <div style={{ fontWeight: 800, fontSize: 22, marginBottom: 18 }}>Zion's Caregivers</div>
        <div style={{ background: COLORS.primary, color: "white", borderRadius: 10, padding: 14, textAlign: "center", fontWeight: 600 }}>
          + Add to Home Screen
        </div>
        <div style={{ marginTop: 18, fontSize: 12, color: "#64748b" }}>One tap → signed in for 30 days.</div>
      </div>
    } />
);

const Scene2 = () => (
  <SceneShell title="2. Clock In" sub="EVV geo-pin + selfie verify, scoped to John Garretson II"
    laptop={
      <div style={{ color: COLORS.white, fontFamily: FONTS.body }}>
        <div style={{ fontSize: 18, opacity: 0.7, marginBottom: 12 }}>Live Schedule</div>
        <div style={{ background: "#16a34a22", border: `1px solid ${COLORS.accent}`, borderRadius: 12, padding: 16 }}>
          <div style={{ fontSize: 20, fontWeight: 700 }}>● John Garretson II — HPC</div>
          <div style={{ color: COLORS.accent, marginTop: 6 }}>Clocked in 9:02 AM · 50 Cotter Ave</div>
        </div>
      </div>
    }
    phone={
      <div style={{ color: COLORS.bg, textAlign: "center" }}>
        <div style={{ fontSize: 36, margin: "20px 0" }}>📍</div>
        <div style={{ fontWeight: 700, fontSize: 16 }}>Location verified</div>
        <div style={{ color: "#64748b", fontSize: 12, marginTop: 4 }}>50 Cotter Ave matched</div>
        <div style={{ marginTop: 28, background: COLORS.accent, color: "white", borderRadius: 12, padding: 18, fontWeight: 700, fontSize: 18 }}>
          CLOCK IN
        </div>
      </div>
    } />
);

const Scene3 = () => (
  <SceneShell title="3. Daily Tasks" sub="ISP goals tick off live on the owner's dashboard"
    laptop={
      <div style={{ color: COLORS.white, fontFamily: FONTS.body }}>
        <div style={{ fontSize: 18, opacity: 0.7, marginBottom: 12 }}>ISP Goals — John</div>
        {["Hygiene routine", "Meal prep w/ choice", "Community outing — bank", "Medication reminder"].map((t, i) => (
          <div key={t} style={{ background: "#16a34a22", borderRadius: 8, padding: 12, marginBottom: 8, fontSize: 16 }}>
            ✅ {t}
          </div>
        ))}
      </div>
    }
    phone={
      <div style={{ color: COLORS.bg }}>
        <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 12 }}>Today's tasks</div>
        {["☑ Hygiene", "☑ Meal prep", "☐ Bank trip", "☐ Meds"].map((t, i) => (
          <div key={t} style={{ background: i < 2 ? "#dcfce7" : "#f1f5f9", padding: 12, borderRadius: 8, marginBottom: 6 }}>{t}</div>
        ))}
      </div>
    } />
);

const Scene4 = () => (
  <SceneShell title="4. Shift Notes" sub="Voice-to-text → appears in owner feed instantly"
    laptop={
      <div style={{ color: COLORS.white, fontFamily: FONTS.body }}>
        <div style={{ fontSize: 18, opacity: 0.7, marginBottom: 12 }}>Activity Feed</div>
        <div style={{ background: "#1a2238", borderRadius: 12, padding: 16, fontSize: 15, lineHeight: 1.5 }}>
          <b style={{ color: COLORS.cyan }}>9:47 AM — DSP note</b><br />
          "John ate full breakfast, ready for community outing. Mood good."
        </div>
      </div>
    }
    phone={
      <div style={{ color: COLORS.bg }}>
        <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 10 }}>🎙 Tap to dictate</div>
        <div style={{ background: "#f1f5f9", padding: 16, borderRadius: 10, fontSize: 14, color: "#334155" }}>
          "John ate full breakfast, ready for community outing. Mood good."
        </div>
      </div>
    } />
);

const Scene5 = () => (
  <SceneShell title="5. Mileage — every role" sub="DSP · QIDP · NMT all log trips with auto-distance"
    laptop={
      <div style={{ color: COLORS.white, fontFamily: FONTS.body, fontSize: 15 }}>
        <div style={{ fontSize: 18, opacity: 0.7, marginBottom: 10 }}>Mileage Log — this week</div>
        {[
          ["DSP — Maria", "12.4 mi"],
          ["QIDP — Tony", "8.1 mi"],
          ["NMT — Devaner", "27.6 mi"],
        ].map(([r, m]) => (
          <div key={r} style={{ display: "flex", justifyContent: "space-between", background: "#1a2238", borderRadius: 8, padding: 12, marginBottom: 6 }}>
            <span>{r}</span><span style={{ color: COLORS.cyan }}>{m}</span>
          </div>
        ))}
      </div>
    }
    phone={
      <div style={{ color: COLORS.bg }}>
        <div style={{ fontWeight: 700, fontSize: 16 }}>New trip</div>
        <div style={{ marginTop: 10, background: "#f1f5f9", padding: 12, borderRadius: 8, fontSize: 13 }}>
          From: 50 Cotter Ave<br />To: Summit County Bank<br /><b style={{ color: COLORS.primary }}>Auto: 4.2 mi</b>
        </div>
      </div>
    } />
);

const Scene6 = () => (
  <SceneShell title="6. MAR / TAR" sub="Scheduled dose · witness · refusal — all on phone"
    laptop={
      <div style={{ color: COLORS.white, fontFamily: FONTS.body }}>
        <div style={{ fontSize: 18, opacity: 0.7, marginBottom: 12 }}>MAR Compliance</div>
        <div style={{ background: "#16a34a22", borderRadius: 8, padding: 14, marginBottom: 6 }}>
          ✅ Metformin 500mg — 8:00 AM — DH
        </div>
        <div style={{ background: "#fbbf2422", borderRadius: 8, padding: 14 }}>
          ⚠ Lisinopril — 9:00 AM — REFUSED (logged)
        </div>
      </div>
    }
    phone={
      <div style={{ color: COLORS.bg }}>
        <div style={{ fontWeight: 700 }}>Scheduled now</div>
        <div style={{ background: "#fee2e2", padding: 14, borderRadius: 8, marginTop: 8 }}>
          <b>Metformin 500mg</b><br /><span style={{ fontSize: 12 }}>With breakfast</span>
        </div>
        <div style={{ marginTop: 14, background: COLORS.accent, color: "white", padding: 14, borderRadius: 10, textAlign: "center", fontWeight: 700 }}>
          ✓ Administered
        </div>
      </div>
    } />
);

const Scene7 = () => {
  const frame = useCurrentFrame();
  return (
    <>
      <SceneShell title="7. Paper → Digital" sub="Snap HPC log · Transportation log · MAR sheet — auto-parsed"
        laptop={
          <div style={{ color: COLORS.white, fontFamily: FONTS.body }}>
            <div style={{ fontSize: 18, opacity: 0.7, marginBottom: 12 }}>Inbox — new uploads</div>
            {[
              [COLORS.accent, "HPC daily log", 0],
              [COLORS.cyan, "Transportation log", 40],
              [COLORS.rose, "MAR sheet — March", 80],
            ].map(([color, label, d]) => {
              const v = interpolate(frame - (d as number), [0, 20], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
              return (
                <div key={label as string} style={{
                  background: "#1a2238", borderRadius: 8, padding: 12, marginBottom: 8,
                  display: "flex", alignItems: "center", gap: 12,
                  opacity: v, transform: `translateX(${(1 - v) * 30}px)`,
                }}>
                  <div style={{ width: 10, height: 10, borderRadius: 5, background: color as string }} />
                  ✅ {label}
                </div>
              );
            })}
          </div>
        }
        phone={
          <div style={{ color: COLORS.bg, textAlign: "center" }}>
            <div style={{ fontSize: 36, margin: "16px 0" }}>📷</div>
            <div style={{ fontWeight: 700 }}>Snap paper form</div>
            <div style={{ fontSize: 12, color: "#64748b" }}>HPC · Transport · MAR</div>
            <div style={{ marginTop: 18, background: "#dcfce7", color: "#166534", borderRadius: 10, padding: 14, fontSize: 13 }}>
              AI reads it → review → save
            </div>
          </div>
        } />
      <Pulse delay={10} color={COLORS.accent} />
      <Pulse delay={50} color={COLORS.cyan} />
      <Pulse delay={90} color={COLORS.rose} />
    </>
  );
};

const Outro = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame, fps, config: { damping: 14 } });
  return (
    <AbsoluteFill style={{
      background: `linear-gradient(135deg, ${COLORS.bg} 0%, ${COLORS.primary} 100%)`,
      justifyContent: "center", alignItems: "center", flexDirection: "column", gap: 30,
    }}>
      <div style={{
        fontFamily: FONTS.display, fontWeight: 800, fontSize: 80, color: COLORS.white,
        transform: `scale(${interpolate(s, [0, 1], [0.85, 1])})`,
      }}>Zion's Caregivers</div>
      <div style={{ fontFamily: FONTS.body, fontSize: 30, color: COLORS.cyan }}>Paperless in one afternoon.</div>
      <div style={{ fontFamily: FONTS.body, fontSize: 22, color: COLORS.muted, marginTop: 20 }}>focusosapp.com/agency/zions-caregivers</div>
    </AbsoluteFill>
  );
};

export const ZionsWalkthrough = () => (
  <>
    <Audio src={staticFile("audio/zions-narration.mp3")} />
    <Sequence from={0} durationInFrames={SCENE}><Scene1 /></Sequence>
    <Sequence from={SCENE} durationInFrames={SCENE}><Scene2 /></Sequence>
    <Sequence from={SCENE * 2} durationInFrames={SCENE}><Scene3 /></Sequence>
    <Sequence from={SCENE * 3} durationInFrames={SCENE}><Scene4 /></Sequence>
    <Sequence from={SCENE * 4} durationInFrames={SCENE}><Scene5 /></Sequence>
    <Sequence from={SCENE * 5} durationInFrames={SCENE}><Scene6 /></Sequence>
    <Sequence from={SCENE * 6} durationInFrames={SCENE}><Scene7 /></Sequence>
    <Sequence from={SCENE * 7} durationInFrames={SCENE}><Outro /></Sequence>
  </>
);
