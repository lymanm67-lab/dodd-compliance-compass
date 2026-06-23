/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'
import {
  Body, Container, Head, Heading, Html, Preview, Text, Button, Hr, Section,
} from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

const SITE_NAME = "FocusOS™"
const DEFAULT_JOIN_URL = 'https://us06web.zoom.us/j/83488017356?pwd=EebjGwExdCvdA35ARX4QKR0C2NDhpS.1'

interface Props {
  name?: string
  joinUrl?: string
  subject?: string
  urgencyLine?: string
  headline?: string
  bodyLine?: string
}

const Email = ({ name, joinUrl, urgencyLine, headline, bodyLine }: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>{urgencyLine || "You're registered — DODD Pause Readiness webinar details inside."}</Preview>
    <Body style={main}>
      <Container style={container}>
        <Section style={headerSection}>
          <Heading style={logo}>{SITE_NAME}</Heading>
        </Section>

        <Section style={urgentBanner}>
          <Text style={urgentText}>✅ {urgencyLine || "You're registered"}</Text>
        </Section>

        <Heading style={h1}>
          {headline || (name ? `${name}, see you tomorrow at 11 AM EST.` : `See you tomorrow at 11 AM EST.`)}
        </Heading>

        <Text style={text}>
          {bodyLine || `Thanks for registering for the DODD Provider Pause Readiness webinar. Click below when it's time to join — we go live Tuesday, June 23 at 11:00 AM EST.`}
        </Text>

        <Section style={buttonSection}>
          <Button href={joinUrl || DEFAULT_JOIN_URL} style={button}>
            Join the Webinar →
          </Button>
        </Section>

        <Text style={smallText}>
          Can't make it live? No problem — the replay + the 90-Day Game Plan worksheet will be sent to
          every registrant within 24 hours.
        </Text>

        <Hr style={divider} />

        <Text style={footer}>
          — Dr. Lyman Montgomery<br />
          Founder, {SITE_NAME} | Focused Driven Compliance Advisors, LLC
        </Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: Email,
  subject: (data: Record<string, any>) =>
    data?.subject || "Reminder — DODD Pause Readiness webinar, Tue June 23 at 11 AM EST",
  displayName: 'Webinar — Attendee reminder (registered)',
  previewData: { name: 'Donika', joinUrl: DEFAULT_JOIN_URL },
} satisfies TemplateEntry

const primaryColor = '#1e56c1'
const accentColor = '#047857'
const main = { backgroundColor: '#ffffff', fontFamily: "'Inter', Arial, sans-serif" }
const container = { padding: '32px 24px', maxWidth: '560px', margin: '0 auto' }
const headerSection = { textAlign: 'center' as const, marginBottom: '16px' }
const logo = { fontSize: '24px', fontWeight: '800' as const, color: primaryColor, margin: '0', fontFamily: "'Montserrat', Arial, sans-serif" }
const divider = { borderColor: '#e5e7eb', margin: '24px 0' }
const urgentBanner = { backgroundColor: '#ecfdf5', borderLeft: `4px solid ${accentColor}`, padding: '10px 14px', borderRadius: '6px', margin: '0 0 16px' }
const urgentText = { fontSize: '13px', fontWeight: '700' as const, color: accentColor, margin: '0', letterSpacing: '0.3px' }
const h1 = { fontSize: '22px', fontWeight: '700' as const, color: '#1a1a1a', margin: '0 0 16px', fontFamily: "'Montserrat', Arial, sans-serif", lineHeight: '1.3' }
const text = { fontSize: '15px', color: '#374151', lineHeight: '1.6', margin: '0 0 16px' }
const smallText = { fontSize: '13px', color: '#6b7280', lineHeight: '1.6', margin: '12px 0 0' }
const buttonSection = { textAlign: 'center' as const, margin: '24px 0 8px' }
const button = { backgroundColor: primaryColor, color: '#ffffff', padding: '14px 32px', borderRadius: '12px', fontSize: '16px', fontWeight: '600' as const, textDecoration: 'none' }
const footer = { fontSize: '12px', color: '#9ca3af', margin: '0 0 6px', lineHeight: '1.5' }
