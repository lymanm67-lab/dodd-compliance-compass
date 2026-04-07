/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'
import {
  Body, Container, Head, Heading, Html, Preview, Text, Hr, Section,
} from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

const SITE_NAME = "FocusOS™"

interface CoachingEnrollmentNotificationProps {
  clientName?: string
  clientEmail?: string
  inviteCode?: string
}

const CoachingEnrollmentNotificationEmail = ({ clientName, clientEmail, inviteCode }: CoachingEnrollmentNotificationProps) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>New Coaching Enrollment: {clientName || 'New Client'}</Preview>
    <Body style={main}>
      <Container style={container}>
        <Section style={headerSection}>
          <Heading style={logo}>{SITE_NAME}</Heading>
          <Text style={tagline}>Admin Notification</Text>
        </Section>

        <Hr style={divider} />

        <Heading style={h1}>New Coaching Enrollment!</Heading>

        <Text style={text}>
          A new client has been enrolled in the <strong>Agency Launch Accelerator</strong> program.
        </Text>

        <Section style={infoSection}>
          <Text style={infoRow}><strong>Name:</strong> {clientName || 'N/A'}</Text>
          <Text style={infoRow}><strong>Email:</strong> {clientEmail || 'N/A'}</Text>
          <Text style={infoRow}><strong>Invite Code:</strong> {inviteCode || 'N/A'}</Text>
          <Text style={infoRow}><strong>Program:</strong> Agency Launch Accelerator</Text>
          <Text style={infoRow}><strong>Status:</strong> Active</Text>
        </Section>

        <Text style={text}>
          An enrollment invitation email has been sent to the client with instructions to create their account and access the Coaching Portal.
        </Text>

        <Hr style={divider} />

        <Text style={footer}>
          {SITE_NAME} Admin Notification | Focused Driven Compliance Advisors, LLC
        </Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: CoachingEnrollmentNotificationEmail,
  subject: (data: Record<string, any>) => `New Coaching Enrollment: ${data?.clientName || 'New Client'}`,
  displayName: 'Admin coaching enrollment notification',
  to: 'info@focuseddriven.com',
  previewData: { clientName: 'Donika Christian', clientEmail: 'TLChomes@yahoo.com', inviteCode: 'DONIKA-ALA-2026' },
} satisfies TemplateEntry

const primaryColor = '#1e56c1'

const main = { backgroundColor: '#ffffff', fontFamily: "'Inter', Arial, sans-serif" }
const container = { padding: '32px 24px', maxWidth: '560px', margin: '0 auto' }
const headerSection = { textAlign: 'center' as const, marginBottom: '8px' }
const logo = { fontSize: '28px', fontWeight: '800' as const, color: primaryColor, margin: '0', fontFamily: "'Montserrat', Arial, sans-serif" }
const tagline = { fontSize: '12px', color: '#6b7280', margin: '4px 0 0', letterSpacing: '0.5px' }
const divider = { borderColor: '#e5e7eb', margin: '24px 0' }
const h1 = { fontSize: '24px', fontWeight: '700' as const, color: '#1a1a1a', margin: '0 0 16px', fontFamily: "'Montserrat', Arial, sans-serif" }
const text = { fontSize: '15px', color: '#374151', lineHeight: '1.6', margin: '0 0 20px' }
const infoSection = { backgroundColor: '#f0f5ff', borderRadius: '12px', padding: '20px', margin: '0 0 24px', borderLeft: `4px solid ${primaryColor}` }
const infoRow = { fontSize: '14px', color: '#374151', lineHeight: '1.5', margin: '0 0 8px' }
const footer = { fontSize: '12px', color: '#9ca3af', margin: '0 0 4px' }
