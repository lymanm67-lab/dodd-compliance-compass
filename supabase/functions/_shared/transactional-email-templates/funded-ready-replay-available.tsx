/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'
import { Body, Container, Head, Heading, Html, Preview, Section, Text, Button } from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

interface Props { firstName?: string; sessionTitle?: string; replayUrl?: string }

const Email = (p: Props) => (
  <Html lang="en">
    <Head />
    <Preview>Replay available: {p.sessionTitle}</Preview>
    <Body style={{ backgroundColor: '#ffffff', fontFamily: 'Arial, sans-serif', margin: 0 }}>
      <Container style={{ maxWidth: '600px', margin: '0 auto', padding: '24px' }}>
        <Heading style={{ color: '#0c2340' }}>The replay is ready</Heading>
        <Text style={{ color: '#1f2937', fontSize: '15px', lineHeight: '1.6' }}>
          Hi {p.firstName ?? 'there'}, the replay of <strong>{p.sessionTitle}</strong> is available now.
        </Text>
        {p.replayUrl && (
          <Button href={p.replayUrl} style={{
            backgroundColor: '#0c2340', color: '#ffffff', padding: '14px 28px',
            borderRadius: '8px', textDecoration: 'none', fontWeight: 700, display: 'inline-block',
          }}>Watch the replay</Button>
        )}
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: Email,
  subject: (d: any) => `Replay available: ${d?.sessionTitle ?? 'Funded and Ready'}`,
  displayName: 'Funded and Ready — Replay',
} satisfies TemplateEntry
