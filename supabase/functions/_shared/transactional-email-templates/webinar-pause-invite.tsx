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
}

const Email = ({ name, registrationUrl }: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>The DODD pause is here — don't get caught flat-footed. Free 90-min training, June 23.</Preview>
    <Body style={main}>
      <Container style={container}>
        <Section style={headerSection}>
          <Heading style={logo}>{SITE_NAME}</Heading>
          <Text style={tagline}>The Compliance Operating System for Ohio HCBS Providers</Text>
        </Section>

        <Hr style={divider} />

        <Section style={urgentBanner}>
          <Text style={urgentText}>⚠️ URGENT — DODD Provider Pause is in effect</Text>
        </Section>

        <Heading style={h1}>
          {name ? `${name}, don't get caught flat-footed.` : `Don't get caught flat-footed.`}
        </Heading>

        <Text style={text}>
          Ohio's DODD provider pause and the proposed legislation have changed the rules overnight.
          Independent providers, family caregivers, and small agencies are being told to wait — but
          the providers who <strong>prepare during the pause</strong> are the ones who'll still be
          standing when the window reopens.
        </Text>

        <Text style={text}>
          I'm hosting a free <strong>90-minute live training</strong> to walk you through exactly
          what's changing, what's proposed, and the steps you should take right now to protect your
          business and position for what's next.
        </Text>

        <Section style={detailsCard}>
          <Text style={detailLabel}>📅 DATE</Text>
          <Text style={detailValue}>Tuesday, June 23, 2026</Text>
          <Text style={detailLabel}>🕚 TIME</Text>
          <Text style={detailValue}>11:00 AM EST</Text>
          <Text style={detailLabel}>📍 WHERE</Text>
          <Text style={detailValue}>Live on Zoom (link sent after you register)</Text>
          <Text style={detailLabel}>💰 COST</Text>
          <Text style={detailValue}>Free — and you'll get a 15-day FocusOS trial just for showing up</Text>
        </Section>

        <Heading style={h2}>What you'll walk away with:</Heading>
        <Text style={bullet}>✅ A clear read on what the pause means for current and future providers</Text>
        <Text style={bullet}>✅ The 3-part Prepare → Protect → Position framework</Text>
        <Text style={bullet}>✅ A 90-day action plan you can start the same day</Text>
        <Text style={bullet}>✅ Live Q&A with Dr. Lyman Montgomery</Text>

        <Section style={buttonSection}>
          <Button href={registrationUrl || REG_URL} style={button}>
            Save My Seat →
          </Button>
        </Section>

        <Text style={smallText}>
          Seats are limited. If you can't make it live, register anyway — registrants get the
          replay and the 90-Day Game Plan worksheet.
        </Text>

        <Hr style={divider} />

        <Text style={footer}>
          — Dr. Lyman Montgomery<br />
          Founder, {SITE_NAME} | Focused Driven Compliance Advisors, LLC
        </Text>
        <Text style={footer}>
          Questions? Reply to this email or reach us at info@focuseddriven.com
        </Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: Email,
  subject: "⚠️ Ohio DODD pause is here — free training June 23 (don't get caught flat-footed)",
  displayName: 'Webinar — DODD Pause Readiness invite',
  previewData: { name: 'Donika', registrationUrl: REG_URL },
} satisfies TemplateEntry

const primaryColor = '#1e56c1'
const urgentColor = '#b91c1c'
const main = { backgroundColor: '#ffffff', fontFamily: "'Inter', Arial, sans-serif" }
const container = { padding: '32px 24px', maxWidth: '560px', margin: '0 auto' }
const headerSection = { textAlign: 'center' as const, marginBottom: '8px' }
const logo = { fontSize: '28px', fontWeight: '800' as const, color: primaryColor, margin: '0', fontFamily: "'Montserrat', Arial, sans-serif" }
const tagline = { fontSize: '12px', color: '#6b7280', margin: '4px 0 0', letterSpacing: '0.5px' }
const divider = { borderColor: '#e5e7eb', margin: '24px 0' }
const urgentBanner = { backgroundColor: '#fef2f2', borderLeft: `4px solid ${urgentColor}`, padding: '10px 14px', borderRadius: '6px', margin: '0 0 16px' }
const urgentText = { fontSize: '13px', fontWeight: '700' as const, color: urgentColor, margin: '0', letterSpacing: '0.3px' }
const h1 = { fontSize: '24px', fontWeight: '700' as const, color: '#1a1a1a', margin: '0 0 16px', fontFamily: "'Montserrat', Arial, sans-serif", lineHeight: '1.3' }
const h2 = { fontSize: '17px', fontWeight: '600' as const, color: '#1a1a1a', margin: '24px 0 12px' }
const text = { fontSize: '15px', color: '#374151', lineHeight: '1.6', margin: '0 0 16px' }
const bullet = { fontSize: '14px', color: '#374151', lineHeight: '1.5', margin: '0 0 8px' }
const smallText = { fontSize: '13px', color: '#6b7280', lineHeight: '1.5', margin: '0 0 16px', fontStyle: 'italic' as const }
const detailsCard = { backgroundColor: '#f0f5ff', borderRadius: '12px', padding: '20px', margin: '20px 0', borderLeft: `4px solid ${primaryColor}` }
const detailLabel = { fontSize: '11px', fontWeight: '700' as const, color: '#6b7280', margin: '8px 0 2px', letterSpacing: '0.5px' }
const detailValue = { fontSize: '15px', fontWeight: '600' as const, color: '#1a1a1a', margin: '0 0 4px' }
const buttonSection = { textAlign: 'center' as const, margin: '24px 0 16px' }
const button = { backgroundColor: primaryColor, color: '#ffffff', padding: '14px 32px', borderRadius: '12px', fontSize: '16px', fontWeight: '600' as const, textDecoration: 'none' }
const footer = { fontSize: '12px', color: '#9ca3af', margin: '0 0 6px', lineHeight: '1.5' }
