/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'
import {
  Body, Container, Head, Heading, Html, Preview, Text, Hr, Section,
} from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

interface Props {
  firstName?: string
  lastName?: string
  email?: string
  phone?: string
  providerType?: string
  currentStatus?: string
  county?: string
  currentlyCertified?: string
  biggestConcern?: string
  wantsReadinessCall?: boolean
  totalRegistrations?: number
}

const Email = (p: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>New webinar registration — {p.firstName} {p.lastName}</Preview>
    <Body style={main}>
      <Container style={container}>
        <Heading style={h1}>🎉 New webinar registration</Heading>
        <Text style={text}>
          Someone just registered for the DODD Pause Readiness webinar (June 23).
        </Text>

        <Section style={card}>
          <Row label="Name" value={`${p.firstName ?? ''} ${p.lastName ?? ''}`.trim() || '—'} />
          <Row label="Email" value={p.email || '—'} />
          <Row label="Phone" value={p.phone || '—'} />
          <Row label="Provider type" value={p.providerType || '—'} />
          <Row label="Current status" value={p.currentStatus || '—'} />
          <Row label="County" value={p.county || '—'} />
          <Row label="Currently certified" value={p.currentlyCertified || '—'} />
          <Row label="Biggest concern" value={p.biggestConcern || '—'} />
          <Row label="Wants readiness call" value={p.wantsReadinessCall ? 'YES 🔥' : 'No'} />
        </Section>

        {typeof p.totalRegistrations === 'number' && (
          <Text style={muted}>Total registrations to date: <strong>{p.totalRegistrations}</strong></Text>
        )}

        <Hr style={divider} />
        <Text style={muted}>
          View all registrations: <a href="https://focusosapp.com/admin/webinar-insights" style={{ color: '#1e56c1' }}>Admin → Webinar Insights</a>
        </Text>
      </Container>
    </Body>
  </Html>
)

const Row = ({ label, value }: { label: string; value: string }) => (
  <Section style={{ margin: '0 0 8px' }}>
    <Text style={rowLabel}>{label}</Text>
    <Text style={rowValue}>{value}</Text>
  </Section>
)

export const template = {
  component: Email,
  subject: (data: Record<string, any>) =>
    `🎉 New webinar registration — ${data?.firstName ?? ''} ${data?.lastName ?? ''}`.trim(),
  displayName: 'Webinar — New registration (admin notify)',
  previewData: {
    firstName: 'David', lastName: 'Alexander', email: 'dalexander@example.com',
    phone: '(202) 450-0351', providerType: 'Agency Owner', currentStatus: 'Existing provider',
    county: 'Cuyahoga', currentlyCertified: 'Yes', biggestConcern: 'Understanding the pause',
    wantsReadinessCall: true, totalRegistrations: 12,
  },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: "'Inter', Arial, sans-serif" }
const container = { padding: '32px 24px', maxWidth: '560px', margin: '0 auto' }
const h1 = { fontSize: '22px', fontWeight: '700' as const, color: '#1a1a1a', margin: '0 0 12px' }
const text = { fontSize: '15px', color: '#374151', lineHeight: '1.6', margin: '0 0 16px' }
const card = { backgroundColor: '#f0f5ff', borderRadius: '12px', padding: '20px', margin: '16px 0', borderLeft: '4px solid #1e56c1' }
const rowLabel = { fontSize: '11px', fontWeight: '700' as const, color: '#6b7280', margin: '0 0 2px', letterSpacing: '0.5px', textTransform: 'uppercase' as const }
const rowValue = { fontSize: '14px', fontWeight: '600' as const, color: '#1a1a1a', margin: '0' }
const divider = { borderColor: '#e5e7eb', margin: '20px 0' }
const muted = { fontSize: '12px', color: '#6b7280', margin: '0 0 6px' }
