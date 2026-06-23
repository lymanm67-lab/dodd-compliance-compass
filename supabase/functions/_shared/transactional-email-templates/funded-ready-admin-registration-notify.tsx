/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'
import { Body, Container, Head, Heading, Html, Preview, Section, Text } from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

interface Props {
  firstName?: string
  lastName?: string
  email?: string
  phone?: string
  audienceType?: string
  registrationType?: string
  sessionCount?: number
}

const Email = (p: Props) => (
  <Html lang="en">
    <Head />
    <Preview>New Funded and Ready registration</Preview>
    <Body style={{ backgroundColor: '#ffffff', fontFamily: 'Arial, sans-serif' }}>
      <Container style={{ padding: '20px', maxWidth: '600px' }}>
        <Heading style={{ color: '#0c2340' }}>New registration: Funded and Ready</Heading>
        <Section>
          <Text><strong>Name:</strong> {p.firstName} {p.lastName}</Text>
          <Text><strong>Email:</strong> {p.email}</Text>
          {p.phone && <Text><strong>Phone:</strong> {p.phone}</Text>}
          <Text><strong>Audience:</strong> {p.audienceType}</Text>
          <Text><strong>Type:</strong> {p.registrationType === 'full_series' ? 'Full series' : `${p.sessionCount} session(s)`}</Text>
        </Section>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: Email,
  subject: 'New Funded and Ready registration',
  displayName: 'Funded and Ready — Admin Notify',
} satisfies TemplateEntry
