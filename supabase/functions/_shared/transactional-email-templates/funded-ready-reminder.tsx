/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'
import { Body, Container, Head, Heading, Html, Preview, Section, Text, Button, Hr } from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

interface Props {
  firstName?: string
  sessionTitle?: string
  sessionDate?: string
  sessionTime?: string
  joinUrl?: string
  windowLabel?: string  // "Tomorrow" | "In 1 hour"
}

const Email = (p: Props) => (
  <Html lang="en">
    <Head />
    <Preview>{p.windowLabel ?? 'Reminder'}: {p.sessionTitle}</Preview>
    <Body style={{ backgroundColor: '#ffffff', fontFamily: 'Arial, sans-serif', margin: 0 }}>
      <Container style={{ maxWidth: '600px', margin: '0 auto', padding: 0 }}>
        <Section style={{ backgroundColor: '#0c2340', padding: '28px 24px', textAlign: 'center' }}>
          <Heading style={{ color: '#ffffff', margin: 0, fontSize: '24px' }}>
            {p.windowLabel ?? 'Reminder'}: Funded and Ready
          </Heading>
        </Section>
        <Section style={{ padding: '24px' }}>
          <Text style={{ fontSize: '15px', color: '#1f2937' }}>Hi {p.firstName ?? 'there'},</Text>
          <Text style={{ fontSize: '15px', color: '#1f2937', lineHeight: '1.6' }}>
            This is your reminder for <strong>{p.sessionTitle}</strong> on {p.sessionDate} at {p.sessionTime}.
          </Text>
          {p.joinUrl && (
            <Button href={p.joinUrl} style={{
              backgroundColor: '#c9a84c', color: '#0c2340',
              padding: '14px 28px', borderRadius: '8px',
              textDecoration: 'none', fontWeight: 700, display: 'inline-block',
            }}>Join the webinar</Button>
          )}
          <Hr style={{ borderColor: '#e5e7eb', margin: '20px 0' }} />
          <Text style={{ fontSize: '12px', color: '#6b7280' }}>
            Educational webinar. Funding decisions are determined by the funding provider.
          </Text>
        </Section>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: Email,
  subject: (d: any) => `${d?.windowLabel ?? 'Reminder'}: ${d?.sessionTitle ?? 'Funded and Ready webinar'}`,
  displayName: 'Funded and Ready — Reminder',
} satisfies TemplateEntry
