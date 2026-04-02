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

interface SignupEmailProps {
  siteName: string
  siteUrl: string
  recipient: string
  confirmationUrl: string
}

const SITE = 'FocusOS™'

export const SignupEmail = ({
  siteName,
  siteUrl,
  recipient,
  confirmationUrl,
}: SignupEmailProps) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Verify your email for {SITE}</Preview>
    <Body style={main}>
      <Container style={container}>
        <Section style={headerSection}>
          <Heading style={logo}>{SITE}</Heading>
          <Text style={tagline}>The Compliance Operating System for Ohio HCBS Providers</Text>
        </Section>
        <Hr style={divider} />
        <Heading style={h1}>Verify your email</Heading>
        <Text style={text}>
          Thanks for signing up for{' '}
          <Link href={siteUrl} style={link}><strong>{SITE}</strong></Link>!
        </Text>
        <Text style={text}>
          Please confirm your email address ({' '}
          <Link href={`mailto:${recipient}`} style={link}>{recipient}</Link>
          {' '}) by clicking the button below:
        </Text>
        <Section style={buttonSection}>
          <Button style={button} href={confirmationUrl}>Verify Email →</Button>
        </Section>
        <Hr style={divider} />
        <Text style={footer}>If you didn't create an account, you can safely ignore this email.</Text>
        <Text style={footer}>— The {SITE} Team | Focused Driven Compliance Advisors, LLC</Text>
      </Container>
    </Body>
  </Html>
)

export default SignupEmail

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
