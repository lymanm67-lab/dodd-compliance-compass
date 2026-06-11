/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'
import {
  Body, Container, Head, Heading, Html, Preview, Text, Button, Hr, Section,
} from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

const SITE_NAME = "FocusOS™"
const REG_URL = 'https://focusosapp.com/webinars/dodd-pause-readiness'

interface Props {
  name?: string
  registrationUrl?: string
  headline?: string
  urgencyLine?: string
}

const Email = ({ name, registrationUrl, headline, urgencyLine }: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>{urgencyLine || "Last chance — DODD Pause Readiness webinar, June 23 at 11am EST."}</Preview>
    <Body style={main}>
      <Container style={container}>
        <Section style={headerSection}>
          <Heading style={logo}>{SITE_NAME}</Heading>
        </Section>

        <Section style={urgentBanner}>
          <Text style={urgentText}>⏰ {urgencyLine || "Last chance to register"}</Text>
        </Section>

        <Heading style={h1}>
          {headline || (name ? `${name}, your seat is still open.` : `Your seat is still open.`)}
        </Heading>

        <Text style={text}>
          The DODD Provider Pause is in effect. On <strong>Tuesday, June 23 at 11:00 AM EST</strong>, I'm
          walking through exactly what's changing and the 90-day Prepare → Protect → Position plan to keep
          your agency moving while others wait.
        </Text>

        <Text style={text}>
          It's free, 90 minutes, and registrants get the replay plus the 90-Day Game Plan worksheet —
          even if you can't make it live.
        </Text>

        <Section style={buttonSection}>
          <Button href={registrationUrl || REG_URL} style={button}>
            Save My Seat →
          </Button>
        </Section>

        <Hr style={divider} />

        <Text style={footer}>
          — Dr. Lyman Montgomery<br />
          Founder, {SITE_NAME} | Focused Driven Compliance Advisors, LLC
        </Text>
        <Text style={footer}>
          Not interested? Just ignore this email and you won't hear from us about the webinar again.
        </Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: Email,
  subject: (data: Record<string, any>) => data?.subject || "⏰ Last chance — free DODD Pause Readiness training, June 23",
  displayName: 'Webinar — Short reminder nudge',
  previewData: { name: 'Donika', registrationUrl: REG_URL },
} satisfies TemplateEntry

const primaryColor = '#1e56c1'
const urgentColor = '#b91c1c'
const main = { backgroundColor: '#ffffff', fontFamily: "'Inter', Arial, sans-serif" }
const container = { padding: '32px 24px', maxWidth: '560px', margin: '0 auto' }
const headerSection = { textAlign: 'center' as const, marginBottom: '16px' }
const logo = { fontSize: '24px', fontWeight: '800' as const, color: primaryColor, margin: '0', fontFamily: "'Montserrat', Arial, sans-serif" }
const divider = { borderColor: '#e5e7eb', margin: '24px 0' }
const urgentBanner = { backgroundColor: '#fef2f2', borderLeft: `4px solid ${urgentColor}`, padding: '10px 14px', borderRadius: '6px', margin: '0 0 16px' }
const urgentText = { fontSize: '13px', fontWeight: '700' as const, color: urgentColor, margin: '0', letterSpacing: '0.3px' }
const h1 = { fontSize: '22px', fontWeight: '700' as const, color: '#1a1a1a', margin: '0 0 16px', fontFamily: "'Montserrat', Arial, sans-serif", lineHeight: '1.3' }
const text = { fontSize: '15px', color: '#374151', lineHeight: '1.6', margin: '0 0 16px' }
const buttonSection = { textAlign: 'center' as const, margin: '24px 0 8px' }
const button = { backgroundColor: primaryColor, color: '#ffffff', padding: '14px 32px', borderRadius: '12px', fontSize: '16px', fontWeight: '600' as const, textDecoration: 'none' }
const footer = { fontSize: '12px', color: '#9ca3af', margin: '0 0 6px', lineHeight: '1.5' }
