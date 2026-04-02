/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'
import {
  Body, Container, Head, Heading, Html, Preview, Text, Button, Hr, Section,
} from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

const SITE_NAME = "FocusOS™"

interface SignupWelcomeProps {
  firstName?: string
  agencyName?: string
  coachingUrl?: string
}

const SignupWelcomeEmail = ({ firstName, agencyName, coachingUrl }: SignupWelcomeProps) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Welcome to {SITE_NAME} — Let's get your agency launched!</Preview>
    <Body style={main}>
      <Container style={container}>
        <Section style={headerSection}>
          <Heading style={logo}>{SITE_NAME}</Heading>
          <Text style={tagline}>The Compliance Operating System for Ohio HCBS Providers</Text>
        </Section>

        <Hr style={divider} />

        <Heading style={h1}>
          {firstName ? `Welcome aboard, ${firstName}!` : 'Welcome to the Family!'}
        </Heading>

        <Text style={text}>
          {agencyName
            ? `Congratulations on taking the first step for ${agencyName}! Your ${SITE_NAME} account is now active.`
            : `Congratulations! Your ${SITE_NAME} account is now active.`}
        </Text>

        <Text style={text}>
          You now have access to Ohio's most comprehensive DODD compliance platform — built specifically for HCBS providers like you.
        </Text>

        <Section style={highlightSection}>
          <Heading style={h2}>🎯 Your Next Step: Agency Launch Accelerator</Heading>
          <Text style={highlightText}>
            Join <strong>Dr. Lyman Montgomery</strong> for a personalized <strong>30-day coaching program</strong> designed to fast-track your agency launch. You'll get:
          </Text>
          <Text style={highlightText}>✅ 8 live coaching sessions with Dr. Montgomery</Text>
          <Text style={highlightText}>✅ Step-by-step guidance on DODD certification</Text>
          <Text style={highlightText}>✅ Downloadable playbooks & compliance templates</Text>
          <Text style={highlightText}>✅ Direct access to your coaching portal</Text>
        </Section>

        <Section style={buttonSection}>
          <Button
            href={coachingUrl || 'https://dodd-compliance-compass.lovable.app/group-coaching'}
            style={button}
          >
            Sign Up for Coaching →
          </Button>
        </Section>

        <Section style={featureSection}>
          <Heading style={h2}>What You Can Do Right Now:</Heading>
          <Text style={featureText}>📋 Complete your Agency Setup Wizard</Text>
          <Text style={featureText}>🎓 Start the guided onboarding walkthrough</Text>
          <Text style={featureText}>📊 Run your first Compliance Snapshot</Text>
          <Text style={featureText}>💬 Ask FLO, your AI compliance assistant</Text>
        </Section>

        <Hr style={divider} />

        <Text style={footer}>
          Questions? Reply to this email or reach us at info@focuseddriven.com
        </Text>
        <Text style={footer}>
          — Dr. Lyman Montgomery & The {SITE_NAME} Team | Focused Driven Compliance Advisors, LLC
        </Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: SignupWelcomeEmail,
  subject: 'Welcome to FocusOS™ — Your Agency Launch Starts Now',
  displayName: 'New signup welcome + coaching invite',
  previewData: {
    firstName: 'Sarah',
    agencyName: 'Comfort Care LLC',
    coachingUrl: 'https://dodd-compliance-compass.lovable.app/group-coaching',
  },
} satisfies TemplateEntry

const primaryColor = '#1e56c1'
const primaryForeground = '#ffffff'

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
const highlightText = { fontSize: '14px', color: '#374151', lineHeight: '1.5', margin: '0 0 8px' }
const buttonSection = { textAlign: 'center' as const, margin: '0 0 28px' }
const button = { backgroundColor: primaryColor, color: primaryForeground, padding: '14px 32px', borderRadius: '12px', fontSize: '16px', fontWeight: '600' as const, textDecoration: 'none' }
const featureSection = { margin: '0 0 24px' }
const featureText = { fontSize: '14px', color: '#374151', lineHeight: '1.5', margin: '0 0 6px' }
const footer = { fontSize: '12px', color: '#9ca3af', margin: '0 0 4px' }
