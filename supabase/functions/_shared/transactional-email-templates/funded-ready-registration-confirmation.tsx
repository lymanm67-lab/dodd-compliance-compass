/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'
import {
  Body, Container, Head, Heading, Html, Preview, Section, Text, Hr, Button,
} from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

interface SessionInfo { date: string; time: string; title: string; focus?: string | null }
interface Props {
  firstName?: string
  registrationType?: 'single' | 'full_series'
  sessions?: SessionInfo[]
}

const Email = ({ firstName, registrationType, sessions = [] }: Props) => (
  <Html lang="en">
    <Head />
    <Preview>You're registered for Funded and Ready</Preview>
    <Body style={main}>
      <Container style={container}>
        <Section style={hero}>
          <Heading style={h1}>You're registered.</Heading>
          <Text style={heroSub}>Funded and Ready: The DODD Provider Pause Financing Series</Text>
        </Section>
        <Section style={body}>
          <Text style={p}>Hi {firstName ?? 'there'},</Text>
          <Text style={p}>
            Thank you for registering. You'll receive a Zoom link by email before each session.
            {registrationType === 'full_series'
              ? ' You are signed up for the full series.'
              : ' You are signed up for the sessions below.'}
          </Text>
          <Hr style={hr} />
          <Heading as="h2" style={h2}>Your sessions</Heading>
          {sessions.length === 0 ? (
            <Text style={p}>The full schedule will appear in your reminder emails.</Text>
          ) : (
            sessions.map((s, i) => (
              <Section key={i} style={sessionCard}>
                <Text style={sessionDate}>{s.date} • {s.time}</Text>
                <Text style={sessionTitle}>{s.title}</Text>
                {s.focus && <Text style={sessionFocus}>Focus: {s.focus}</Text>}
              </Section>
            ))
          )}
          <Hr style={hr} />
          <Text style={p}>
            <strong>Bonus:</strong> As an attendee, you'll get a 15-day free trial of the FocusOS
            Compliance App so you can start organizing documents, tracking compliance, and preparing
            for audits during the pause.
          </Text>
          <Button href="https://focusosapp.com/auth?mode=signup&trial=funded-ready" style={cta}>
            Start your 15-day free trial
          </Button>
          <Hr style={hr} />
          <Text style={small}>
            This webinar series is for educational purposes only and does not guarantee funding,
            loan approval, grant approval, certification approval, or business results.
          </Text>
        </Section>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: Email,
  subject: "You're registered: Funded and Ready financing series",
  displayName: 'Funded and Ready — Registration Confirmation',
  previewData: {
    firstName: 'Jane',
    registrationType: 'full_series',
    sessions: [
      { date: 'Tuesday, July 14, 2026', time: '7:00 PM EDT', title: 'How to Fund Your DODD Provider Business During the Pause', focus: 'Series kickoff and funding overview' },
    ],
  },
} satisfies TemplateEntry

const NAVY = '#0c2340'
const TEAL = '#2d8a9e'
const GOLD = '#c9a84c'
const main = { backgroundColor: '#ffffff', fontFamily: 'Arial, Helvetica, sans-serif', margin: 0 }
const container = { maxWidth: '600px', margin: '0 auto', padding: '0' }
const hero = { backgroundColor: NAVY, padding: '32px 24px', textAlign: 'center' as const }
const h1 = { color: '#ffffff', fontSize: '28px', margin: '0 0 8px', fontWeight: 800 }
const heroSub = { color: GOLD, fontSize: '14px', margin: 0, fontWeight: 600 }
const body = { padding: '24px' }
const p = { color: '#1f2937', fontSize: '15px', lineHeight: '1.6', margin: '0 0 12px' }
const h2 = { color: NAVY, fontSize: '18px', margin: '12px 0' }
const hr = { borderColor: '#e5e7eb', margin: '20px 0' }
const sessionCard = { borderLeft: `3px solid ${TEAL}`, padding: '8px 12px', margin: '8px 0', backgroundColor: '#f8fafc' }
const sessionDate = { fontSize: '12px', color: TEAL, fontWeight: 700, margin: 0 }
const sessionTitle = { fontSize: '15px', color: NAVY, fontWeight: 700, margin: '4px 0' }
const sessionFocus = { fontSize: '13px', color: '#475569', margin: 0 }
const cta = { backgroundColor: GOLD, color: NAVY, padding: '12px 24px', borderRadius: '8px', textDecoration: 'none', fontWeight: 700, display: 'inline-block', margin: '8px 0' }
const small = { fontSize: '11px', color: '#6b7280', lineHeight: '1.5', margin: '12px 0 0' }
