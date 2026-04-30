/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'
import {
  Body, Container, Head, Heading, Html, Preview, Text, Hr, Section,
} from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

const SITE_NAME = "FocusOS™"

interface BaaSignedConfirmationProps {
  signerName?: string
  signerEmail?: string
  agencyName?: string
  agreementId?: string
  signedAt?: string
  countersignedAt?: string
  countersignedBy?: string
}

const BaaSignedConfirmationEmail = ({
  signerName,
  signerEmail,
  agencyName,
  agreementId,
  signedAt,
  countersignedAt,
  countersignedBy,
}: BaaSignedConfirmationProps) => {
  const fmt = (iso?: string) =>
    iso
      ? new Date(iso).toLocaleString('en-US', {
          dateStyle: 'long',
          timeStyle: 'short',
          timeZoneName: 'short',
        })
      : 'Today'

  const formattedDate = fmt(signedAt)
  // BAA is auto-countersigned by FocusOS at the moment of signing.
  const countersignIso = countersignedAt ?? signedAt
  const formattedCountersignDate = fmt(countersignIso)
  const countersigner = countersignedBy ?? 'FocusOS — Focused Driven Compliance Advisors, LLC'

  return (
    <Html lang="en" dir="ltr">
      <Head />
      <Preview>Your Business Associate Agreement with {SITE_NAME} has been signed</Preview>
      <Body style={main}>
        <Container style={container}>
          <Section style={headerSection}>
            <Heading style={logo}>{SITE_NAME}</Heading>
            <Text style={tagline}>The Compliance Operating System for Ohio HCBS Providers</Text>
          </Section>

          <Hr style={divider} />

          <Heading style={h1}>
            ✅ {signerName ? `Thank you, ${signerName}!` : 'BAA Signed Successfully'}
          </Heading>

          <Text style={text}>
            We've received your signed <strong>Business Associate Agreement (BAA)</strong>
            {agencyName ? <> on behalf of <strong>{agencyName}</strong></> : ''}.
            Your agency is now legally cleared to use {SITE_NAME} with Protected Health Information (PHI) under HIPAA.
          </Text>

          <Section style={highlightSection}>
            <Heading style={h2}>📄 Agreement Details</Heading>
            {agreementId && <Text style={highlightText}><strong>Agreement ID:</strong> <span style={monoText}>{agreementId}</span></Text>}
            {agencyName && <Text style={highlightText}><strong>Covered Entity:</strong> {agencyName}</Text>}
            {signerName && <Text style={highlightText}><strong>Authorized Signer:</strong> {signerName}</Text>}
            {signerEmail && <Text style={highlightText}><strong>Signer Email:</strong> {signerEmail}</Text>}
            <Text style={highlightText}><strong>Signed:</strong> {formattedDate}</Text>
            <Text style={highlightText}><strong>Business Associate:</strong> FocusOS (Focused Driven LLC)</Text>
            <Text style={highlightText}><strong>Countersigned by:</strong> {countersigner}</Text>
            <Text style={highlightText}><strong>Countersigned at:</strong> {formattedCountersignDate}</Text>
          </Section>

          <Section style={countersignBanner}>
            <Text style={countersignBadge}>✅ COUNTERSIGNED</Text>
            <Text style={countersignDetail}>
              FocusOS executed its counter-signature on <strong>{formattedCountersignDate}</strong>.
              The agreement is fully executed and in force as of this timestamp.
            </Text>
          </Section>

          <Section style={stepSection}>
            <Heading style={h2}>🔐 What This Covers</Heading>
            <Text style={stepText}>✓ All PHI you enter, store, or process in {SITE_NAME}</Text>
            <Text style={stepText}>✓ Caregiver/DSP records, client data, service notes, MUI reports</Text>
            <Text style={stepText}>✓ Billing data tied to Medicaid IDs and waiver claims</Text>
            <Text style={stepText}>✓ AI-assisted features (PHI is stripped before model calls)</Text>
            <Text style={stepText}>✓ Backups, replicas, and disaster-recovery copies</Text>
          </Section>

          <Section style={stepSection}>
            <Heading style={h2}>📥 Where to Find Your Signed BAA</Heading>
            <Text style={stepText}>
              A PDF copy is securely stored in your account. You can download it any time from
              <strong> Security &amp; Compliance → Business Associate Agreement → Your Signed BAAs</strong>.
            </Text>
            <Text style={stepText}>
              Keep this email as your record of the executed agreement.
            </Text>
          </Section>

          <Section style={complianceNotice}>
            <Text style={complianceText}>
              <strong>Subprocessors covered:</strong> This BAA extends to all FocusOS infrastructure providers
              — Supabase/AWS (database &amp; storage), Resend (email), Stripe (billing), and Google Cloud AI
              with PHI redaction. Each is bound by an equivalent BAA with us.
            </Text>
          </Section>

          <Hr style={divider} />

          <Text style={footer}>
            Questions about HIPAA compliance? Email compliance@focusosapp.com or reach our team at info@focuseddriven.com
          </Text>
          <Text style={footer}>
            — The {SITE_NAME} Compliance Team | Focused Driven Compliance Advisors, LLC
          </Text>
        </Container>
      </Body>
    </Html>
  )
}

export const template = {
  component: BaaSignedConfirmationEmail,
  subject: (data: Record<string, any>) =>
    data?.agencyName
      ? `BAA Signed — ${data.agencyName} & FocusOS`
      : 'Your FocusOS Business Associate Agreement is signed',
  displayName: 'BAA signed confirmation',
  previewData: {
    signerName: 'Jane Doe',
    signerEmail: 'jane.doe@acmehcbs.com',
    agencyName: 'Acme HCBS Services LLC',
    agreementId: 'baa_01HXYZ1234567890ABCDEF',
    signedAt: new Date().toISOString(),
    countersignedAt: new Date().toISOString(),
    countersignedBy: 'FocusOS — Focused Driven Compliance Advisors, LLC',
  },
} satisfies TemplateEntry

const primaryColor = '#1e56c1'

const main = { backgroundColor: '#ffffff', fontFamily: "'Inter', Arial, sans-serif" }
const container = { padding: '32px 24px', maxWidth: '560px', margin: '0 auto' }
const headerSection = { textAlign: 'center' as const, marginBottom: '8px' }
const logo = { fontSize: '28px', fontWeight: '800' as const, color: primaryColor, margin: '0', fontFamily: "'Montserrat', Arial, sans-serif" }
const tagline = { fontSize: '12px', color: '#6b7280', margin: '4px 0 0', letterSpacing: '0.5px' }
const divider = { borderColor: '#e5e7eb', margin: '24px 0' }
const h1 = { fontSize: '24px', fontWeight: '700' as const, color: '#1a1a1a', margin: '0 0 16px', fontFamily: "'Montserrat', Arial, sans-serif" }
const h2 = { fontSize: '16px', fontWeight: '600' as const, color: '#1a1a1a', margin: '0 0 12px' }
const text = { fontSize: '15px', color: '#374151', lineHeight: '1.6', margin: '0 0 20px' }
const highlightSection = { backgroundColor: '#f0f5ff', borderRadius: '12px', padding: '20px', margin: '0 0 24px', borderLeft: `4px solid ${primaryColor}` }
const highlightText = { fontSize: '14px', color: '#374151', lineHeight: '1.6', margin: '0 0 6px' }
const stepSection = { backgroundColor: '#f9fafb', borderRadius: '12px', padding: '20px', margin: '0 0 24px' }
const stepText = { fontSize: '14px', color: '#374151', lineHeight: '1.6', margin: '0 0 8px' }
const complianceNotice = { backgroundColor: '#fffbeb', borderRadius: '8px', padding: '14px 16px', margin: '0 0 20px', borderLeft: '4px solid #f59e0b' }
const complianceText = { fontSize: '12px', color: '#78350f', lineHeight: '1.5', margin: '0' }
const footer = { fontSize: '12px', color: '#9ca3af', margin: '0 0 4px' }
const countersignBanner = { backgroundColor: '#ecfdf5', borderRadius: '12px', padding: '16px 20px', margin: '0 0 24px', borderLeft: '4px solid #10b981', textAlign: 'center' as const }
const countersignBadge = { fontSize: '13px', fontWeight: '800' as const, color: '#065f46', letterSpacing: '1.5px', margin: '0 0 6px' }
const countersignDetail = { fontSize: '13px', color: '#065f46', lineHeight: '1.5', margin: '0' }
const monoText = { fontFamily: "'SF Mono', Menlo, Consolas, monospace", fontSize: '13px', color: '#1e3a8a', backgroundColor: '#e0e7ff', padding: '1px 6px', borderRadius: '4px' }
