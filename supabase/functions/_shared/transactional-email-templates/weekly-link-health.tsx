import * as React from 'npm:react@18.3.1'
import {
  Body,
  Container,
  Head,
  Heading,
  Html,
  Link,
  Preview,
  Section,
  Text,
} from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

interface BrokenLink {
  url: string
  label: string
  category: string
  status: number | null
}

interface Props {
  runAt?: string
  ok?: number
  total?: number
  broken?: BrokenLink[]
}

const WeeklyLinkHealthEmail = ({ runAt, ok = 0, total = 0, broken = [] }: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>{`${broken.length} broken of ${total} DODD links checked`}</Preview>
    <Body style={main}>
      <Container style={container}>
        <Heading style={h1}>FocusOS — Weekly DODD Link Health Report</Heading>
        {runAt && <Text style={muted}>Run at {runAt}</Text>}
        <Section style={statBox}>
          <Text style={stat}><strong>OK:</strong> {ok}</Text>
          <Text style={{ ...stat, color: broken.length ? '#991b1b' : '#334155' }}>
            <strong>Broken:</strong> {broken.length}
          </Text>
          <Text style={stat}><strong>Total:</strong> {total}</Text>
        </Section>
        {broken.length ? (
          <>
            <Heading as="h2" style={h2}>Broken links</Heading>
            {broken.map((b) => (
              <Section key={b.url} style={row}>
                <Text style={rowText}>
                  <strong>{b.label}</strong> · {b.category} · Status {b.status ?? 'ERR'}
                </Text>
                <Link href={b.url} style={link}>{b.url}</Link>
              </Section>
            ))}
            <Text style={muted}>
              These links are now flagged in the app — users see a "Backup link" badge automatically.
            </Text>
          </>
        ) : (
          <Text style={okText}>All tracked DODD/Ohio gov links are healthy.</Text>
        )}
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: WeeklyLinkHealthEmail,
  subject: (d: Record<string, any>) =>
    `[FocusOS] Weekly DODD Link Health — ${(d.broken ?? []).length} broken / ${d.total ?? 0} total`,
  to: 'lymanm67@gmail.com',
  displayName: 'Weekly link health report',
  previewData: {
    runAt: 'Mon, 05 Oct 2026 12:00:00 GMT',
    ok: 30,
    total: 31,
    broken: [{ url: 'https://dodd.ohio.gov/example', label: 'DODD Example', category: 'DODD', status: 404 }],
  },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: 'Arial, sans-serif' }
const container = { padding: '24px', maxWidth: '640px' }
const h1 = { fontSize: '20px', color: '#0f172a', margin: '0 0 8px' }
const h2 = { fontSize: '16px', color: '#991b1b', margin: '20px 0 8px' }
const muted = { fontSize: '12px', color: '#475569', margin: '0 0 12px' }
const statBox = { backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '8px 16px' }
const stat = { fontSize: '14px', color: '#334155', margin: '4px 0' }
const row = { borderBottom: '1px solid #eeeeee', padding: '8px 0' }
const rowText = { fontSize: '13px', color: '#0f172a', margin: '0 0 2px' }
const link = { fontSize: '12px', color: '#1d4ed8', wordBreak: 'break-all' as const }
const okText = { fontSize: '14px', color: '#065f46', backgroundColor: '#ecfdf5', padding: '12px', borderRadius: '8px' }
