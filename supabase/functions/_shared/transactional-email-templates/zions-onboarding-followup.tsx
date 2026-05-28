/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'
import {
  Body, Container, Head, Heading, Html, Preview, Text, Button, Hr, Section, Img, Link,
} from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

const SITE_NAME = "FocusOS™"
const PDF_URL = 'https://wsnrbiavnlmjxadarsbd.supabase.co/storage/v1/object/public/email-assets/zions/zions-caregivers-onboarding-v1.pdf'
const PORTAL_URL = 'https://focusosapp.com/agency/zions-caregivers/portal?zions=1'

interface ZionsOnboardingFollowupProps {
  full_name?: string
  agency_name?: string
}

const ZionsOnboardingFollowupEmail = ({
  full_name,
  agency_name,
}: ZionsOnboardingFollowupProps) => {
  const first = full_name?.split(' ')[0]
  const agency = agency_name || "Zion's Caregivers LLC"

  return (
    <Html lang="en" dir="ltr">
      <Head />
      <Preview>Your {SITE_NAME} onboarding guide + ADP integration plan</Preview>
      <Body style={main}>
        <Container style={container}>
          <Section style={headerSection}>
            <Heading style={logo}>{SITE_NAME}</Heading>
            <Text style={tagline}>The Compliance Operating System for HCBS Providers</Text>
          </Section>
          <Hr style={divider} />

          <Heading style={h1}>
            {first ? `Hi ${first} —` : 'Hi —'}
          </Heading>
          <Text style={text}>
            Following up on our conversation about getting {agency} live on {SITE_NAME}.
            I put together a short PDF guide that walks your team through the demo
            workspace, agency setup, adding employees, notifications, the mobile
            Employee Portal, and the ADP Workforce Now integration plan.
          </Text>

          <Section style={buttonSection}>
            <Button href={PDF_URL} style={button}>📄 Download the onboarding PDF</Button>
          </Section>

          <Hr style={divider} />

          <Heading style={h2}>What's inside (8 pages)</Heading>
          <Text style={bullet}>1.  Accessing the Zion's demo &amp; Employee Portal (with the <font face='Courier New'>?zions=1</font> override)</Text>
          <Text style={bullet}>2.  Setting up the agency (profile, branding, locations, service lines)</Text>
          <Text style={bullet}>3.  Adding employees &amp; roles (DSP, RN, Manager, QA, Owner)</Text>
          <Text style={bullet}>4.  Notifications — in-app and email triggers</Text>
          <Text style={bullet}>5.  Using the Employee Portal on mobile (PWA install + bottom tab bar)</Text>
          <Text style={bullet}>6.  ADP Workforce Now integration — exact steps for Devaner's ADP admin</Text>

          <Hr style={divider} />

          <Heading style={h2}>ADP — what we need from your team</Heading>
          <Text style={text}>
            The integration uses ADP's standard OAuth 2.0 + mTLS pattern. Your ADP
            admin generates these inside <Link href="https://developers.adp.com" style={link}>developers.adp.com</Link> and shares them with us
            securely (full step-by-step in Section 6 of the PDF):
          </Text>
          <Text style={bullet}>•  <strong>client_id</strong> and <strong>client_secret</strong> (from a Marketplace app)</Text>
          <Text style={bullet}>•  <strong>mTLS certificate</strong> (<font face='Courier New'>.pem</font>) and <strong>private key</strong> (<font face='Courier New'>.key</font>)</Text>
          <Text style={bullet}>•  Requested scopes: worker-demographics.read, time-and-attendance.read/write, payroll.read</Text>
          <Text style={text}>
            The backend sync function is already scaffolded on our side with empty
            secret slots — once your admin sends the 4 values, we paste them into
            the encrypted vault and the first sync runs within 15 minutes. No code
            changes needed.
          </Text>

          <Hr style={divider} />

          <Heading style={h2}>Want to poke around now?</Heading>
          <Text style={text}>
            The demo workspace is live and seeded with sample shifts and clients
            so you can click through every screen before any real staff are added.
          </Text>
          <Section style={buttonSection}>
            <Button href={PORTAL_URL} style={buttonSecondary}>Open Zion's workspace →</Button>
          </Section>

          <Hr style={divider} />
          <Text style={footer}>
            Reply to this email with any questions — or text me directly. Once your
            ADP admin sends the credentials, forward them to me and I'll have the
            sync running same-day.
          </Text>
          <Text style={footer}>
            — Focused Driven Compliance Advisors, LLC · info@focuseddriven.com
          </Text>
        </Container>
      </Body>
    </Html>
  )
}

export const template = {
  component: ZionsOnboardingFollowupEmail,
  subject: (d: Record<string, any>) =>
    d?.agency_name
      ? `${SITE_NAME} onboarding + ADP plan for ${d.agency_name}`
      : `${SITE_NAME} onboarding + ADP integration plan`,
  displayName: "Zion's onboarding follow-up + ADP brief",
  previewData: {
    full_name: 'Devaner Hamler',
    agency_name: "Zion's Caregivers LLC",
  },
} satisfies TemplateEntry

const NAVY = '#0f1b3d'
const SKY = '#3b6fa0'

const main = { backgroundColor: '#ffffff', fontFamily: "'Inter', Arial, sans-serif" }
const container = { padding: '32px 24px', maxWidth: '600px', margin: '0 auto' }
const headerSection = { textAlign: 'center' as const, marginBottom: '8px' }
const logo = { fontSize: '28px', fontWeight: '800' as const, color: NAVY, margin: '0' }
const tagline = { fontSize: '12px', color: '#6b7280', margin: '4px 0 0', letterSpacing: '0.5px' }
const divider = { borderColor: '#e5e7eb', margin: '24px 0' }
const h1 = { fontSize: '24px', fontWeight: '700' as const, color: NAVY, margin: '0 0 12px' }
const h2 = { fontSize: '18px', fontWeight: '700' as const, color: NAVY, margin: '0 0 12px' }
const text = { fontSize: '15px', color: '#334155', lineHeight: '1.6', margin: '0 0 14px' }
const bullet = { fontSize: '14px', color: '#334155', lineHeight: '1.55', margin: '0 0 6px', paddingLeft: '4px' }
const buttonSection = { textAlign: 'center' as const, margin: '12px 0 8px' }
const button = { backgroundColor: NAVY, color: '#ffffff', padding: '14px 30px', borderRadius: '10px', fontSize: '16px', fontWeight: '600' as const, textDecoration: 'none' }
const buttonSecondary = { backgroundColor: SKY, color: '#ffffff', padding: '12px 26px', borderRadius: '10px', fontSize: '15px', fontWeight: '600' as const, textDecoration: 'none' }
const link = { color: SKY, textDecoration: 'underline' }
const footer = { fontSize: '12px', color: '#9ca3af', margin: '0 0 6px' }
