/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'
import {
  Body, Container, Head, Heading, Html, Preview, Text, Button, Hr, Section,
} from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

const SITE_NAME = 'FocusOS™'

interface TrialAccessProps {
  full_name?: string
  agency_name?: string
  magic_link?: string
  sign_in_url?: string
  trial_end_date?: string
}

const TrialAccessEmail = ({
  full_name,
  agency_name,
  magic_link,
  sign_in_url,
  trial_end_date,
}: TrialAccessProps) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Your FocusOS trial access — sign in + install on your phone</Preview>
    <Body style={main}>
      <Container style={container}>
        <Heading style={h1}>
          {full_name ? `Hi ${full_name},` : 'Welcome,'}
        </Heading>
        <Text style={lead}>
          Here are your access instructions for {agency_name || 'your'} 15-day{' '}
          {SITE_NAME} Enterprise trial{trial_end_date ? ` (ends ${trial_end_date})` : ''}.
        </Text>

        <Hr style={hr} />

        <Heading as="h2" style={h2}>1. Sign in on your computer</Heading>
        <Text style={text}>
          Tap the button below to sign in instantly — no password needed.
        </Text>
        {magic_link && (
          <Section style={{ textAlign: 'center', margin: '20px 0' }}>
            <Button href={magic_link} style={btn}>Sign in to FocusOS</Button>
          </Section>
        )}
        <Text style={small}>
          Or go to <a href={sign_in_url || 'https://focusosapp.com/auth'} style={link}>
            {sign_in_url || 'https://focusosapp.com/auth'}
          </a>{' '}and sign in with this email.
        </Text>

        <Hr style={hr} />

        <Heading as="h2" style={h2}>2. Install the app on your phone</Heading>
        <Text style={text}>
          You and every employee you invite can install FocusOS as an app on iPhone or Android — no app store needed.
        </Text>

        <Text style={stepLabel}>iPhone (Safari)</Text>
        <Text style={text}>
          1. Open <a href="https://focusosapp.com" style={link}>https://focusosapp.com</a> in Safari<br />
          2. Tap the <strong>Share</strong> icon at the bottom<br />
          3. Scroll down and tap <strong>Add to Home Screen</strong><br />
          4. Tap <strong>Add</strong> — FocusOS will appear on your home screen
        </Text>

        <Text style={stepLabel}>Android (Chrome)</Text>
        <Text style={text}>
          1. Open <a href="https://focusosapp.com" style={link}>https://focusosapp.com</a> in Chrome<br />
          2. Tap the <strong>⋮</strong> menu (top right)<br />
          3. Tap <strong>Install app</strong> (or <strong>Add to Home Screen</strong>)<br />
          4. Confirm — FocusOS will appear on your home screen
        </Text>

        <Text style={text}>
          Once installed, open the FocusOS icon and sign in with your invited email.
        </Text>

        <Hr style={hr} />

        <Heading as="h2" style={h2}>3. Invite your employees</Heading>
        <Text style={text}>
          After signing in, go to <strong>Trial Team</strong> (or visit{' '}
          <a href="https://focusosapp.com/trial/team" style={link}>focusosapp.com/trial/team</a>) to:
        </Text>
        <Text style={text}>
          • Email-invite unlimited employees (free during the trial)<br />
          • Use <strong>"Share install link with employees"</strong> to copy a ready-to-send text or email with mobile install steps
        </Text>

        <Hr style={hr} />

        <Text style={footer}>
          Questions? Reply to this email or write{' '}
          <a href="mailto:info@focuseddriven.com" style={link}>info@focuseddriven.com</a>.
        </Text>
        <Text style={footer}>— The {SITE_NAME} Team</Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: TrialAccessEmail,
  subject: 'Your FocusOS trial — sign in + install on your phone',
  displayName: 'Trial access + mobile install instructions',
  previewData: {
    full_name: 'DeVaner Hamler',
    agency_name: "Zion's Caregivers LLC",
    magic_link: 'https://focusosapp.com/auth?token=preview',
    sign_in_url: 'https://focusosapp.com/auth',
    trial_end_date: 'June 11, 2026',
  },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: 'Arial, sans-serif' }
const container = { padding: '24px', maxWidth: '600px', margin: '0 auto' }
const h1 = { fontSize: '24px', fontWeight: 'bold' as const, color: '#0a1628', margin: '0 0 12px' }
const h2 = { fontSize: '18px', fontWeight: 'bold' as const, color: '#0a1628', margin: '24px 0 8px' }
const lead = { fontSize: '15px', color: '#374151', lineHeight: '1.5', margin: '0 0 16px' }
const text = { fontSize: '14px', color: '#374151', lineHeight: '1.6', margin: '0 0 12px' }
const stepLabel = { fontSize: '13px', fontWeight: 'bold' as const, color: '#2563eb', margin: '16px 0 4px', textTransform: 'uppercase' as const, letterSpacing: '0.5px' }
const small = { fontSize: '12px', color: '#6b7280', margin: '8px 0 0' }
const footer = { fontSize: '12px', color: '#6b7280', margin: '12px 0 0' }
const link = { color: '#2563eb', textDecoration: 'underline' }
const hr = { border: 'none', borderTop: '1px solid #e5e7eb', margin: '24px 0' }
const btn = {
  backgroundColor: '#2563eb',
  color: '#ffffff',
  padding: '12px 28px',
  borderRadius: '6px',
  fontWeight: 'bold' as const,
  fontSize: '15px',
  textDecoration: 'none',
}
