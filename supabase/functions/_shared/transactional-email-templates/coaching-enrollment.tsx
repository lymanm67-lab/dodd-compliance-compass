/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'
import {
  Body, Container, Head, Heading, Html, Preview, Text, Button, Hr, Section,
} from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

const SITE_NAME = "FocusOS™"

interface CoachingEnrollmentProps {
  name?: string
  signupUrl?: string
}

const CoachingEnrollmentEmail = ({ name, signupUrl }: CoachingEnrollmentProps) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>You're enrolled in the Agency Launch Accelerator — Create your {SITE_NAME} account!</Preview>
    <Body style={main}>
      <Container style={container}>
        <Section style={headerSection}>
          <Heading style={logo}>{SITE_NAME}</Heading>
          <Text style={tagline}>The Compliance Operating System for Ohio HCBS Providers</Text>
        </Section>

        <Hr style={divider} />

        <Heading style={h1}>
          {name ? `Congratulations, ${name}!` : 'Congratulations!'}
        </Heading>

        <Text style={text}>
          You've been enrolled in the <strong>Agency Launch Accelerator</strong> — a 30-day coaching program with <strong>Dr. Lyman Montgomery</strong> designed to fast-track your agency launch.
        </Text>

        <Section style={highlightSection}>
          <Heading style={h2}>🎯 What's Included:</Heading>
          <Text style={highlightText}>✅ 8 live coaching sessions with Dr. Montgomery</Text>
          <Text style={highlightText}>✅ Downloadable training handouts for each session</Text>
          <Text style={highlightText}>✅ Step-by-step DODD certification guidance</Text>
          <Text style={highlightText}>✅ Full access to the {SITE_NAME} compliance platform</Text>
          <Text style={highlightText}>✅ AI-powered compliance assistant (FLO)</Text>
        </Section>

        <Section style={stepSection}>
          <Heading style={h2}>📋 Get Started in 3 Steps:</Heading>
          <Text style={stepText}>
            <strong>Step 1:</strong> Click the button below to create your account
          </Text>
          <Text style={stepText}>
            <strong>Step 2:</strong> Sign up using this email address and choose a password
          </Text>
          <Text style={stepText}>
            <strong>Step 3:</strong> Your Coaching Portal will be activated automatically
          </Text>
        </Section>

        <Section style={buttonSection}>
          <Button
            href={signupUrl || 'https://dodd-compliance-compass.lovable.app/auth'}
            style={button}
          >
            Create Your Account & Access Coaching →
          </Button>
        </Section>

        <Text style={text}>
          Once you create your account, you'll have immediate access to your Coaching Portal where you can view your session schedule, download training handouts, and track your progress.
        </Text>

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
  component: CoachingEnrollmentEmail,
  subject: "You're Enrolled! Access Your Coaching Portal",
  displayName: 'Coaching enrollment invitation',
  previewData: { name: 'Donika', signupUrl: 'https://dodd-compliance-compass.lovable.app/auth' },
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
const stepSection = { backgroundColor: '#f9fafb', borderRadius: '12px', padding: '20px', margin: '0 0 24px' }
const stepText = { fontSize: '14px', color: '#374151', lineHeight: '1.5', margin: '0 0 8px' }
const buttonSection = { textAlign: 'center' as const, margin: '0 0 28px' }
const button = { backgroundColor: primaryColor, color: primaryForeground, padding: '14px 32px', borderRadius: '12px', fontSize: '16px', fontWeight: '600' as const, textDecoration: 'none' }
const footer = { fontSize: '12px', color: '#9ca3af', margin: '0 0 4px' }
