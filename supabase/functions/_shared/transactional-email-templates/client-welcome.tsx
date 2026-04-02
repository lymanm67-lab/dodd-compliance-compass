/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'
import {
  Body, Container, Head, Heading, Html, Preview, Text, Button, Hr, Section,
} from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

const SITE_NAME = "FocusOS"

interface ClientWelcomeProps {
  name?: string
  loginUrl?: string
}

const ClientWelcomeEmail = ({ name, loginUrl }: ClientWelcomeProps) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Welcome to {SITE_NAME} — Your compliance platform is ready</Preview>
    <Body style={main}>
      <Container style={container}>
        <Section style={headerSection}>
          <Heading style={logo}>{SITE_NAME}™</Heading>
          <Text style={tagline}>The Compliance Operating System for Ohio HCBS Providers</Text>
        </Section>

        <Hr style={divider} />

        <Heading style={h1}>
          {name ? `Welcome, ${name}!` : 'Welcome to FocusOS!'}
        </Heading>

        <Text style={text}>
          Your Enterprise account has been set up and your coaching program is ready to go. 
          Everything you need — compliance tools, billing, training, and your coaching portal — 
          is waiting for you inside.
        </Text>

        <Section style={stepSection}>
          <Heading style={h2}>Getting Started:</Heading>
          <Text style={stepText}>
            <strong>Step 1:</strong> Click the button below to create your account
          </Text>
          <Text style={stepText}>
            <strong>Step 2:</strong> Sign up with your email and choose a password
          </Text>
          <Text style={stepText}>
            <strong>Step 3:</strong> Your Enterprise access and Coaching Portal will be activated automatically
          </Text>
        </Section>

        <Section style={buttonSection}>
          <Button
            href={loginUrl || 'https://dodd-compliance-compass.lovable.app/auth'}
            style={button}
          >
            Create Your Account →
          </Button>
        </Section>

        <Section style={featureSection}>
          <Heading style={h2}>What's Included:</Heading>
          <Text style={featureText}>✅ Full Enterprise Platform Access (1 Year)</Text>
          <Text style={featureText}>✅ Agency Launch Accelerator Coaching Program</Text>
          <Text style={featureText}>✅ Compliance Dashboard & Audit Readiness Tools</Text>
          <Text style={featureText}>✅ Billing, EVV & Staff Management</Text>
          <Text style={featureText}>✅ AI-Powered Compliance Assistant (FLO)</Text>
        </Section>

        <Hr style={divider} />

        <Text style={footer}>
          Questions? Reply to this email or reach us at info@focuseddriven.com
        </Text>
        <Text style={footer}>
          — The {SITE_NAME} Team | Focused Driven Compliance Advisors, LLC
        </Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: ClientWelcomeEmail,
  subject: 'Welcome to FocusOS — Your Account is Ready',
  displayName: 'Client welcome & onboarding',
  previewData: { name: 'Donika', loginUrl: 'https://dodd-compliance-compass.lovable.app/auth' },
} satisfies TemplateEntry

// Styles — FocusOS brand: Royal Blue primary (#2563eb mapped from HSL 225 73% 45%)
const primaryColor = '#1e56c1'
const primaryForeground = '#ffffff'

const main = { backgroundColor: '#ffffff', fontFamily: "'Inter', Arial, sans-serif" }
const container = { padding: '32px 24px', maxWidth: '560px', margin: '0 auto' }
const headerSection = { textAlign: 'center' as const, marginBottom: '8px' }
const logo = { fontSize: '28px', fontWeight: '800' as const, color: primaryColor, margin: '0', fontFamily: "'Montserrat', Arial, sans-serif" }
const tagline = { fontSize: '12px', color: '#6b7280', margin: '4px 0 0', letterSpacing: '0.5px' }
const divider = { borderColor: '#e5e7eb', margin: '24px 0' }
const h1 = { fontSize: '24px', fontWeight: '700' as const, color: '#1a1a1a', margin: '0 0 16px' }
const h2 = { fontSize: '16px', fontWeight: '600' as const, color: '#1a1a1a', margin: '0 0 12px' }
const text = { fontSize: '15px', color: '#374151', lineHeight: '1.6', margin: '0 0 20px' }
const stepSection = { backgroundColor: '#f0f5ff', borderRadius: '12px', padding: '20px', margin: '0 0 24px' }
const stepText = { fontSize: '14px', color: '#374151', lineHeight: '1.5', margin: '0 0 8px' }
const buttonSection = { textAlign: 'center' as const, margin: '0 0 28px' }
const button = { backgroundColor: primaryColor, color: primaryForeground, padding: '14px 32px', borderRadius: '12px', fontSize: '16px', fontWeight: '600' as const, textDecoration: 'none' }
const featureSection = { margin: '0 0 24px' }
const featureText = { fontSize: '14px', color: '#374151', lineHeight: '1.5', margin: '0 0 6px' }
const footer = { fontSize: '12px', color: '#9ca3af', margin: '0 0 4px' }
