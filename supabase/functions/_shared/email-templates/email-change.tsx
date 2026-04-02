/// <reference types="npm:@types/react@18.3.1" />

import * as React from 'npm:react@18.3.1'

import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Link,
  Preview,
  Section,
  Text,
} from 'npm:@react-email/components@0.0.22'

interface EmailChangeEmailProps {
  siteName: string
  email: string
  newEmail: string
  confirmationUrl: string
}

const SITE = 'FocusOS™'

export const EmailChangeEmail = ({ siteName, email, newEmail, confirmationUrl }: EmailChangeEmailProps) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Confirm your email change for {SITE}</Preview>
    <Body style={main}>
      <Container style={container}>
        <Section style={headerSection}>
          <Heading style={logo}>{SITE}</Heading>
          <Text style={tagline}>The Compliance Operating System for Ohio HCBS Providers</Text>
        </Section>
        <Hr style={divider} />
        <Heading style={h1}>Confirm your email change</Heading>
        <Text style={text}>
          You requested to change your email address for {SITE} from{' '}
          <Link href={`mailto:${email}`} style={link}>{email}</Link> to{' '}
          <Link href={`mailto:${newEmail}`} style={link}>{newEmail}</Link>.
        </Text>
        <Text style={text}>Click the button below to confirm this change:</Text>
        <Section style={buttonSection}>
          <Button style={button} href={confirmationUrl}>Confirm Email Change →</Button>
        </Section>
        <Hr style={divider} />
        <Text style={footer}>If you didn't request this change, please secure your account immediately.</Text>
        <Text style={footer}>— The {SITE} Team | Focused Driven Compliance Advisors, LLC</Text>
      </Container>
    </Body>
  </Html>
)

export default EmailChangeEmail

const primaryColor = '#1e56c1'
const main = { backgroundColor: '#ffffff', fontFamily: "'Inter', Arial, sans-serif" }
const container = { padding: '32px 24px', maxWidth: '560px', margin: '0 auto' }
const headerSection = { textAlign: 'center' as const, marginBottom: '8px' }
const logo = { fontSize: '28px', fontWeight: '800' as const, color: primaryColor, margin: '0', fontFamily: "'Montserrat', Arial, sans-serif" }
const tagline = { fontSize: '12px', color: '#6b7280', margin: '4px 0 0', letterSpacing: '0.5px' }
const divider = { borderColor: '#e5e7eb', margin: '24px 0' }
const h1 = { fontSize: '24px', fontWeight: '700' as const, color: '#141414', margin: '0 0 16px', fontFamily: "'Montserrat', Arial, sans-serif" }
const text = { fontSize: '15px', color: '#374151', lineHeight: '1.6', margin: '0 0 20px' }
const link = { color: primaryColor, textDecoration: 'underline' }
const buttonSection = { textAlign: 'center' as const, margin: '0 0 28px' }
const button = { backgroundColor: primaryColor, color: '#ffffff', fontSize: '16px', fontWeight: '600' as const, borderRadius: '12px', padding: '14px 32px', textDecoration: 'none' }
const footer = { fontSize: '12px', color: '#9ca3af', margin: '0 0 4px' }
