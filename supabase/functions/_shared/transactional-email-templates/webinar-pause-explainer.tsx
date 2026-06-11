/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'
import {
  Body, Container, Head, Heading, Html, Preview, Text, Button, Hr, Section,
} from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

const SITE_NAME = "FocusOS™"
const REG_URL = 'https://focusosapp.com/webinars/dodd-pause-readiness'

interface Props {
  firstName?: string
  registrationUrl?: string
}

const Email = ({ firstName, registrationUrl }: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>What Ohio's Medicaid / DODD provider pause actually means — and what to do before June 23.</Preview>
    <Body style={main}>
      <Container style={container}>
        <Section style={headerSection}>
          <Heading style={logo}>{SITE_NAME}</Heading>
          <Text style={tagline}>The Compliance Operating System for Ohio HCBS Providers</Text>
        </Section>

        <Hr style={divider} />

        <Heading style={h1}>
          {firstName ? `${firstName}, here's what the Medicaid pause actually means.` : `Here's what the Medicaid pause actually means.`}
        </Heading>

        <Text style={text}>
          Thanks for registering for the DODD Pause Readiness webinar. I wanted to send you
          a quick personal note because you said your biggest concern is simply
          <strong> understanding the pause</strong> — and you're not alone.
        </Text>

        <Heading style={h2}>What "the pause" actually is</Heading>
        <Text style={text}>
          The Ohio Department of Developmental Disabilities (DODD), working with the Ohio
          Department of Medicaid (ODM), has <strong>temporarily stopped accepting new
          provider applications</strong> for most waiver services (Independent Providers
          and many agency service categories). Existing certified providers like you can
          continue serving individuals — but the on-ramp for new providers is closed
          while DODD and the legislature redesign how providers are credentialed, monitored,
          and paid.
        </Text>

        <Heading style={h2}>Why this matters even though you're already certified</Heading>
        <Text style={bullet}>• <strong>Recertification rules are changing.</strong> The pause is being used to rewrite OAC chapters that govern your certification, your documentation, and what triggers a site visit.</Text>
        <Text style={bullet}>• <strong>Rate &amp; billing structures are on the table.</strong> Proposed legislation could shift fee schedules, MCO contracting, and EVV enforcement.</Text>
        <Text style={bullet}>• <strong>Referral pipelines are tightening.</strong> With fewer new providers entering, SSAs and county boards are scrutinizing existing providers more closely — the agencies with clean files keep the referrals.</Text>
        <Text style={bullet}>• <strong>Audits are accelerating.</strong> DODD is using the pause window to clear backlogged compliance reviews. "We've never been audited" is no longer a strategy.</Text>

        <Heading style={h2}>Why the June 23 webinar is essential for you</Heading>
        <Text style={text}>
          In 90 minutes I'll walk you through:
        </Text>
        <Text style={bullet}>✅ A plain-English breakdown of every change announced so far (and what's still proposed)</Text>
        <Text style={bullet}>✅ The <strong>Prepare → Protect → Position</strong> framework so you know exactly what to lock down <em>before</em> the rules change</Text>
        <Text style={bullet}>✅ A 90-Day Game Plan worksheet — the same one we use with agencies in Cuyahoga, Franklin, and Hamilton counties</Text>
        <Text style={bullet}>✅ Live Q&amp;A where you can ask your specific questions about the pause</Text>

        <Section style={detailsCard}>
          <Text style={detailLabel}>📅 DATE</Text>
          <Text style={detailValue}>Tuesday, June 23, 2026</Text>
          <Text style={detailLabel}>🕚 TIME</Text>
          <Text style={detailValue}>11:00 AM EST</Text>
          <Text style={detailLabel}>📍 WHERE</Text>
          <Text style={detailValue}>Live on Zoom (link sent 24 hours before)</Text>
        </Section>

        <Text style={text}>
          You're already registered, so you're set — but if you can't make it live,
          <strong> register a backup attendee from your team</strong> using the link below.
          Everyone who registers gets the replay plus the 90-Day Game Plan worksheet.
        </Text>

        <Section style={buttonSection}>
          <Button href={registrationUrl || REG_URL} style={button}>
            Share Registration Link →
          </Button>
        </Section>

        <Text style={text}>
          And if you'd like a 1:1 readiness call to talk specifically about First Alliance HC
          and what Cuyahoga County is signaling, just reply to this email and we'll get you
          on the calendar before the webinar.
        </Text>

        <Hr style={divider} />

        <Text style={footer}>
          — Dr. Lyman Montgomery<br />
          Founder, {SITE_NAME} | Focused Driven Compliance Advisors, LLC<br />
          📧 info@focuseddriven.com
        </Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: Email,
  subject: "What the Ohio DODD / Medicaid pause actually means for your agency",
  displayName: 'Webinar — Personal pause explainer (registrants)',
  previewData: { firstName: 'David', registrationUrl: REG_URL },
} satisfies TemplateEntry

const primaryColor = '#1e56c1'
const main = { backgroundColor: '#ffffff', fontFamily: "'Inter', Arial, sans-serif" }
const container = { padding: '32px 24px', maxWidth: '560px', margin: '0 auto' }
const headerSection = { textAlign: 'center' as const, marginBottom: '8px' }
const logo = { fontSize: '28px', fontWeight: '800' as const, color: primaryColor, margin: '0', fontFamily: "'Montserrat', Arial, sans-serif" }
const tagline = { fontSize: '12px', color: '#6b7280', margin: '4px 0 0', letterSpacing: '0.5px' }
const divider = { borderColor: '#e5e7eb', margin: '24px 0' }
const h1 = { fontSize: '23px', fontWeight: '700' as const, color: '#1a1a1a', margin: '0 0 16px', fontFamily: "'Montserrat', Arial, sans-serif", lineHeight: '1.3' }
const h2 = { fontSize: '17px', fontWeight: '700' as const, color: '#1a1a1a', margin: '24px 0 10px' }
const text = { fontSize: '15px', color: '#374151', lineHeight: '1.6', margin: '0 0 14px' }
const bullet = { fontSize: '14px', color: '#374151', lineHeight: '1.55', margin: '0 0 8px' }
const detailsCard = { backgroundColor: '#f0f5ff', borderRadius: '12px', padding: '20px', margin: '20px 0', borderLeft: `4px solid ${primaryColor}` }
const detailLabel = { fontSize: '11px', fontWeight: '700' as const, color: '#6b7280', margin: '8px 0 2px', letterSpacing: '0.5px' }
const detailValue = { fontSize: '15px', fontWeight: '600' as const, color: '#1a1a1a', margin: '0 0 4px' }
const buttonSection = { textAlign: 'center' as const, margin: '20px 0 12px' }
const button = { backgroundColor: primaryColor, color: '#ffffff', padding: '14px 32px', borderRadius: '12px', fontSize: '16px', fontWeight: '600' as const, textDecoration: 'none' }
const footer = { fontSize: '12px', color: '#9ca3af', margin: '0 0 6px', lineHeight: '1.5' }
