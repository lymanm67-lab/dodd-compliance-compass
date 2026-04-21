/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'
import {
  Body, Container, Head, Heading, Html, Preview, Text, Button, Hr, Section, Link,
} from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

const SITE_NAME = "FocusOS™"

interface CoachingZoomLinkProps {
  name?: string
  zoomUrl?: string
  sessionTitle?: string
  sessionNumber?: number
  sessionTimeCst?: string
  sessionTimeEst?: string
  isReminder?: boolean
}

const CoachingZoomLinkEmail = ({
  name,
  zoomUrl,
  sessionTitle,
  sessionNumber,
  sessionTimeCst,
  sessionTimeEst,
  isReminder,
}: CoachingZoomLinkProps) => {
  const displayName = name || 'there'
  const displayTitle = sessionTitle || 'Coaching Session'
  const displayNum = sessionNumber || 1
  const heading = isReminder
    ? `Reminder: Coaching Session #${displayNum} Today`
    : `Your Zoom Link for Session #${displayNum}`

  return (
    <Html lang="en" dir="ltr">
      <Head />
      <Preview>{heading} — {displayTitle}</Preview>
      <Body style={main}>
        <Container style={container}>
          <Section style={headerSection}>
            <Heading style={logo}>{SITE_NAME}</Heading>
            <Text style={tagline}>Agency Launch Accelerator</Text>
          </Section>

          <Hr style={divider} />

          <Heading style={h1}>{heading}</Heading>

          <Text style={text}>Hi {displayName},</Text>
          <Text style={text}>
            {isReminder
              ? `This is a friendly reminder that your coaching session "${displayTitle}" is today.`
              : `Here's your Zoom link for "${displayTitle}".`}
          </Text>

          <Section style={card}>
            <Text style={cardLabel}>Your Time (CST)</Text>
            <Text style={cardValue}>{sessionTimeCst || 'TBD'}</Text>
            <Hr style={cardDivider} />
            <Text style={cardLabel}>Coach Time (EST)</Text>
            <Text style={cardValueAlt}>{sessionTimeEst || 'TBD'}</Text>
          </Section>

          {zoomUrl ? (
            <Section style={{ textAlign: 'center', margin: '28px 0' }}>
              <Button href={zoomUrl} style={button}>Join Zoom Meeting</Button>
              <Text style={smallMuted}>
                Or copy this link:&nbsp;
                <Link href={zoomUrl} style={linkStyle}>{zoomUrl}</Link>
              </Text>
            </Section>
          ) : null}

          <Hr style={divider} />

          <Heading style={h2}>You can also join through {SITE_NAME}</Heading>
          <Text style={text}>
            1. Log in at <Link href="https://focusosapp.com" style={linkStyle}>focusosapp.com</Link><br />
            2. Click "Learn & Grow" in the left sidebar<br />
            3. Select "Coaching Portal"<br />
            4. Find Session {displayNum} and click "Enter Coaching Room"
          </Text>

          <Text style={footer}>
            FocusOS™ by Focused & Driven Compliance Advisors · Agency Launch Accelerator
          </Text>
        </Container>
      </Body>
    </Html>
  )
}

export const template = {
  component: CoachingZoomLinkEmail,
  subject: (data: Record<string, any>) => {
    const num = data?.sessionNumber || 1
    return data?.isReminder
      ? `Reminder: Coaching Session #${num} Today — FocusOS™`
      : `Your Zoom Link — Coaching Session #${num} | FocusOS™`
  },
  displayName: 'Coaching Zoom Link',
  previewData: {
    name: 'Donika',
    zoomUrl: 'https://us06web.zoom.us/j/example',
    sessionTitle: 'Platform Orientation & Agency Setup',
    sessionNumber: 2,
    sessionTimeCst: '10:00 AM CST',
    sessionTimeEst: '11:00 AM EST',
    isReminder: false,
  },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: 'Inter, Arial, sans-serif', margin: 0, padding: 0 }
const container = { padding: '24px', maxWidth: '600px', margin: '0 auto' }
const headerSection = { textAlign: 'center' as const, padding: '8px 0 16px' }
const logo = { fontSize: '28px', fontWeight: 700, color: '#1e56c1', margin: 0, fontFamily: 'Montserrat, Arial, sans-serif' }
const tagline = { fontSize: '13px', color: '#64748b', margin: '4px 0 0' }
const divider = { borderColor: '#e2e8f0', margin: '20px 0' }
const h1 = { fontSize: '22px', fontWeight: 700, color: '#0f172a', margin: '0 0 16px', fontFamily: 'Montserrat, Arial, sans-serif' }
const h2 = { fontSize: '16px', fontWeight: 600, color: '#0f172a', margin: '16px 0 8px', fontFamily: 'Montserrat, Arial, sans-serif' }
const text = { fontSize: '14px', color: '#334155', lineHeight: '1.6', margin: '0 0 12px' }
const card = { backgroundColor: '#f1f5f9', borderRadius: '8px', padding: '16px', margin: '20px 0', textAlign: 'center' as const }
const cardLabel = { fontSize: '11px', color: '#64748b', textTransform: 'uppercase' as const, letterSpacing: '0.05em', margin: '0 0 4px' }
const cardValue = { fontSize: '20px', fontWeight: 700, color: '#b45309', margin: '0 0 4px' }
const cardValueAlt = { fontSize: '20px', fontWeight: 700, color: '#1e56c1', margin: 0 }
const cardDivider = { borderColor: '#e2e8f0', margin: '12px 0' }
const button = { backgroundColor: '#1e56c1', color: '#ffffff', padding: '14px 32px', borderRadius: '8px', fontWeight: 700, fontSize: '16px', textDecoration: 'none', display: 'inline-block' }
const linkStyle = { color: '#1e56c1', textDecoration: 'underline' }
const smallMuted = { fontSize: '12px', color: '#64748b', margin: '12px 0 0', wordBreak: 'break-all' as const }
const footer = { fontSize: '12px', color: '#94a3b8', textAlign: 'center' as const, margin: '24px 0 0' }
