/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'
import {
  Body, Container, Head, Heading, Html, Preview, Text, Button, Hr, Section, Img, Link,
} from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

const SITE_NAME = "FocusOS™"
const ASSET_BASE = 'https://wsnrbiavnlmjxadarsbd.supabase.co/storage/v1/object/public/email-assets/trial-onboarding'
const VIDEO_URL = `${ASSET_BASE}/hero-video.mp4`

interface TrialOnboardingProps {
  full_name?: string
  agency_name?: string
  magic_link?: string
  sign_in_url?: string
  trial_end_date?: string
}

interface DayBlock {
  range: string
  title: string
  img: string
  steps: string[]
}

const DAY_BLOCKS: DayBlock[] = [
  {
    range: 'Days 1–2',
    title: 'Foundation — Start Here: Your Pathway to Success',
    img: `${ASSET_BASE}/foundation.jpg`,
    steps: [
      'Sign in with the magic link below',
      'Complete the HIPAA acknowledgment gate',
      'Run your Compliance Snapshot at /get-started — sets your 15-day baseline',
      'Finish your Agency Profile setup',
    ],
  },
  {
    range: 'Days 3–4',
    title: 'Learn the Platform',
    img: `${ASSET_BASE}/learn.jpg`,
    steps: [
      'Learn → Cinematic Demos — watch the platform tour',
      'Learn → Onboarding — guided in-app walkthrough',
      'Learn → Walkthroughs — pick your role track (Owner, QA, DSP)',
      'Learn → Knowledge → Waiver Levels Guide',
    ],
  },
  {
    range: 'Days 5–7',
    title: 'Team & Hiring',
    img: `${ASSET_BASE}/team.jpg`,
    steps: [
      'Team page → invite unlimited employees (free during trial)',
      'HR Hub → Employee Records — add staff, credentials, training matrix',
      'Run hiring pipeline + e-sign offer in HR Hub',
      'Assign roles: owner, qa_lead, dsp, admin',
    ],
  },
  {
    range: 'Days 8–10',
    title: 'Compliance & Reporting Cadence',
    img: `${ASSET_BASE}/compliance.jpg`,
    steps: [
      'Reporting Calendar — see what is due this month, set reminders',
      'Run a Mock Audit + export your branded Compliance PDF',
      'Complete a form from the Forms Library',
    ],
  },
  {
    range: 'Days 11–13',
    title: 'Daily Operations & Logs',
    img: `${ASSET_BASE}/logs.jpg`,
    steps: [
      'Employee Portal → Time Clock — clock in/out from the mobile bottom tab',
      'EVV — capture electronic visit verification at point of service',
      'HPC log — Homemaker Personal Care daily notes',
      'NMT log — Non-Medical Transportation trips (mileage, pickup/drop)',
      'MUI/UI Incident Reporting — file an incident, route for QA review',
    ],
  },
  {
    range: 'Days 14–15',
    title: 'Billing & Conversion',
    img: `${ASSET_BASE}/billing.jpg`,
    steps: [
      '837P Billing + Waiver Billing review',
      'Review denial-prevention alerts',
      'Convert to paid Enterprise from the Team page (unlocks the live kickoff call + admin tools)',
    ],
  },
]

const TrialOnboardingEmail = ({
  full_name,
  agency_name,
  magic_link,
  sign_in_url,
  trial_end_date,
}: TrialOnboardingProps) => {
  const signIn = magic_link || sign_in_url || 'https://focusosapp.com/auth'
  const first = full_name?.split(' ')[0]

  return (
    <Html lang="en" dir="ltr">
      <Head />
      <Preview>Your 15-day {SITE_NAME} trial — your Pathway to Success, day by day</Preview>
      <Body style={main}>
        <Container style={container}>
          {/* Header */}
          <Section style={headerSection}>
            <Heading style={logo}>{SITE_NAME}</Heading>
            <Text style={tagline}>The Compliance Operating System for HCBS Providers</Text>
          </Section>

          <Hr style={divider} />

          {/* Hero */}
          <Heading style={h1}>
            {first ? `Welcome, ${first} — your trial starts now.` : 'Welcome — your trial starts now.'}
          </Heading>
          <Text style={text}>
            {agency_name
              ? `${agency_name}'s 15-day Enterprise trial is live. You and your whole team have full access — unlimited seats, no credit card.`
              : `Your 15-day Enterprise trial is live. You and your whole team have full access — unlimited seats, no credit card.`}
          </Text>

          <Img src={`${ASSET_BASE}/hero.jpg`} width="552" height="276" alt="FocusOS dashboard overview" style={heroImg} />

          <Section style={buttonSection}>
            <Button href={signIn} style={button}>Sign in to FocusOS →</Button>
          </Section>

          {/* Video thumbnail */}
          <Section style={videoSection}>
            <Link href={VIDEO_URL}>
              <Img src={`${ASSET_BASE}/video-poster.jpg`} width="552" height="310" alt="Watch the 60-second dashboard tour" style={videoThumb} />
            </Link>
            <Text style={videoCaption}>▶ Watch the 60-second platform tour</Text>
          </Section>

          <Hr style={divider} />

          {/* Start Here checklist */}
          <Section style={highlightSection}>
            <Heading style={h2}>🚀 Start Here: Your Pathway to Success</Heading>
            <Text style={highlightText}>1. Sign in via the magic link above</Text>
            <Text style={highlightText}>2. Complete the HIPAA acknowledgment gate</Text>
            <Text style={highlightText}>3. <strong>Run the Compliance Snapshot</strong> — sets the baseline for your 15 days</Text>
            <Text style={highlightText}>4. Finish Agency Profile setup</Text>
            <Text style={highlightText}>5. Invite your team from the Team page</Text>
          </Section>

          <Heading style={h2Big}>📅 Your 15-Day Game Plan</Heading>
          <Text style={text}>
            Each block below points you straight into the screens you need. The plan is your kickoff — no live call required for trial users.
          </Text>

          {/* Day blocks */}
          {DAY_BLOCKS.map((b, i) => (
            <Section key={i} style={dayBlock}>
              <Text style={dayRange}>{b.range}</Text>
              <Heading style={h3}>{b.title}</Heading>
              <Img src={b.img} width="552" height="368" alt={b.title} style={dayImg} />
              {b.steps.map((s, j) => (
                <Text key={j} style={dayStep}>• {s}</Text>
              ))}
            </Section>
          ))}

          <Hr style={divider} />

          {/* Self-serve help */}
          <Section style={helpSection}>
            <Heading style={h2}>Need help while you explore?</Heading>
            <Text style={text}>
              Ask <strong>FLO</strong>, your in-app AI assistant — open it from any page. Browse the Help Center and Community Forum any time.
            </Text>
            <Text style={smallText}>
              Live onboarding kickoff calls are included with paid Enterprise plans.
            </Text>
          </Section>

          {/* Footer CTA */}
          <Section style={buttonSection}>
            <Button href={signIn} style={button}>Open your workspace →</Button>
          </Section>

          {trial_end_date && (
            <Text style={footerNote}>Your trial ends on {trial_end_date}. Upgrade anytime from the Team page.</Text>
          )}

          <Hr style={divider} />
          <Text style={footer}>
            Questions? Reply to this email or reach us at info@focuseddriven.com
          </Text>
          <Text style={footer}>
            — The {SITE_NAME} Team · Focused Driven Compliance Advisors, LLC
          </Text>
        </Container>
      </Body>
    </Html>
  )
}

export const template = {
  component: TrialOnboardingEmail,
  subject: (d: Record<string, any>) =>
    d?.agency_name
      ? `Your 15-day FocusOS™ trial — ${d.agency_name}'s Pathway to Success`
      : `Your 15-day FocusOS™ trial — your Pathway to Success`,
  displayName: '15-day Enterprise trial onboarding',
  previewData: {
    full_name: 'Sarah Johnson',
    agency_name: 'Comfort Care LLC',
    magic_link: 'https://focusosapp.com/auth?token=preview',
    sign_in_url: 'https://focusosapp.com/auth',
    trial_end_date: 'June 4, 2026',
  },
} satisfies TemplateEntry

const primaryColor = '#0f766e'
const accentColor = '#1e56c1'

const main = { backgroundColor: '#ffffff', fontFamily: "'Inter', Arial, sans-serif" }
const container = { padding: '32px 24px', maxWidth: '600px', margin: '0 auto' }
const headerSection = { textAlign: 'center' as const, marginBottom: '8px' }
const logo = { fontSize: '28px', fontWeight: '800' as const, color: accentColor, margin: '0' }
const tagline = { fontSize: '12px', color: '#6b7280', margin: '4px 0 0', letterSpacing: '0.5px' }
const divider = { borderColor: '#e5e7eb', margin: '24px 0' }
const h1 = { fontSize: '26px', fontWeight: '700' as const, color: '#0f172a', margin: '0 0 12px' }
const h2 = { fontSize: '18px', fontWeight: '700' as const, color: '#0f172a', margin: '0 0 12px' }
const h2Big = { fontSize: '22px', fontWeight: '700' as const, color: '#0f172a', margin: '24px 0 8px' }
const h3 = { fontSize: '17px', fontWeight: '700' as const, color: '#0f172a', margin: '4px 0 10px' }
const text = { fontSize: '15px', color: '#334155', lineHeight: '1.6', margin: '0 0 18px' }
const smallText = { fontSize: '13px', color: '#64748b', lineHeight: '1.5', margin: '8px 0 0', fontStyle: 'italic' as const }
const heroImg = { borderRadius: '12px', width: '100%', height: 'auto', margin: '8px 0 20px' }
const videoSection = { textAlign: 'center' as const, margin: '8px 0 24px' }
const videoThumb = { borderRadius: '12px', width: '100%', height: 'auto', border: `2px solid ${primaryColor}` }
const videoCaption = { fontSize: '13px', color: primaryColor, margin: '6px 0 0', fontWeight: '600' as const }
const buttonSection = { textAlign: 'center' as const, margin: '8px 0 24px' }
const button = { backgroundColor: primaryColor, color: '#ffffff', padding: '14px 32px', borderRadius: '12px', fontSize: '16px', fontWeight: '600' as const, textDecoration: 'none' }
const highlightSection = { backgroundColor: '#f0fdfa', borderRadius: '12px', padding: '20px', margin: '0 0 24px', borderLeft: `4px solid ${primaryColor}` }
const highlightText = { fontSize: '14px', color: '#0f172a', lineHeight: '1.6', margin: '0 0 6px' }
const dayBlock = { backgroundColor: '#f8fafc', borderRadius: '12px', padding: '20px', margin: '0 0 18px', border: '1px solid #e2e8f0' }
const dayRange = { fontSize: '12px', fontWeight: '700' as const, color: accentColor, margin: '0 0 4px', letterSpacing: '0.8px', textTransform: 'uppercase' as const }
const dayImg = { borderRadius: '8px', width: '100%', height: 'auto', margin: '0 0 12px' }
const dayStep = { fontSize: '14px', color: '#334155', lineHeight: '1.55', margin: '0 0 4px' }
const helpSection = { margin: '0 0 16px' }
const footerNote = { fontSize: '13px', color: '#64748b', textAlign: 'center' as const, margin: '8px 0 16px' }
const footer = { fontSize: '12px', color: '#9ca3af', margin: '0 0 4px' }
