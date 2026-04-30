import * as React from 'npm:react@18.3.1'
import {
  Body,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Preview,
  Section,
  Text,
} from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

const SITE_NAME = 'FocusOS'

interface FormSubmissionSupervisorProps {
  supervisorName?: string
  staffName?: string
  formTitle?: string
  category?: string
  citation?: string
  individualServed?: string
  submittedAt?: string
  fieldsSummary?: Array<{ label: string; value: string }>
}

const FormSubmissionSupervisorEmail = ({
  supervisorName,
  staffName,
  formTitle,
  category,
  citation,
  individualServed,
  submittedAt,
  fieldsSummary,
}: FormSubmissionSupervisorProps) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>
      {staffName || 'A staff member'} submitted {formTitle || 'a form'} for review
    </Preview>
    <Body style={main}>
      <Container style={container}>
        <Heading style={h1}>New Form Submission for Review</Heading>
        <Text style={text}>
          {supervisorName ? `Hi ${supervisorName},` : 'Hi,'}
        </Text>
        <Text style={text}>
          A new electronic form has been submitted by{' '}
          <strong>{staffName || 'a staff member'}</strong> and requires your
          supervisor review.
        </Text>

        <Section style={metaBox}>
          <Text style={metaRow}>
            <strong>Form:</strong> {formTitle || '—'}
          </Text>
          {category && (
            <Text style={metaRow}>
              <strong>Category:</strong> {category}
            </Text>
          )}
          {citation && (
            <Text style={metaRow}>
              <strong>Regulatory Citation:</strong> {citation}
            </Text>
          )}
          {individualServed && (
            <Text style={metaRow}>
              <strong>Individual Served:</strong> {individualServed}
            </Text>
          )}
          {submittedAt && (
            <Text style={metaRow}>
              <strong>Submitted:</strong> {submittedAt}
            </Text>
          )}
        </Section>

        {fieldsSummary && fieldsSummary.length > 0 && (
          <>
            <Heading as="h2" style={h2}>
              Submission Details
            </Heading>
            <Section style={detailsBox}>
              {fieldsSummary.map((f, i) => (
                <Text key={i} style={detailRow}>
                  <strong>{f.label}:</strong> {f.value}
                </Text>
              ))}
            </Section>
          </>
        )}

        <Hr style={hr} />
        <Text style={footer}>
          This is an automated compliance notification from {SITE_NAME}. The full
          submission is logged in your Forms Hub for audit purposes.
        </Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: FormSubmissionSupervisorEmail,
  subject: (data: Record<string, any>) =>
    `[Form Review] ${data.formTitle || 'New submission'}${
      data.individualServed ? ` — ${data.individualServed}` : ''
    }`,
  displayName: 'Form submission — supervisor notification',
  previewData: {
    supervisorName: 'Pat Reynolds',
    staffName: 'Jordan Smith',
    formTitle: 'HPC Daily Service Log',
    category: 'Daily Service Documentation',
    citation: 'OAC 5123-9-30',
    individualServed: 'M. Doe',
    submittedAt: 'April 30, 2026 at 4:15 PM',
    fieldsSummary: [
      { label: 'Service Date', value: '2026-04-30' },
      { label: 'Start Time', value: '09:00' },
      { label: 'End Time', value: '13:00' },
      { label: 'Tasks Completed', value: 'Bathing, meal prep, community outing' },
    ],
  },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: 'Arial, sans-serif' }
const container = { padding: '24px', maxWidth: '600px', margin: '0 auto' }
const h1 = {
  fontSize: '22px',
  fontWeight: 'bold',
  color: '#0f172a',
  margin: '0 0 16px',
}
const h2 = {
  fontSize: '16px',
  fontWeight: 'bold',
  color: '#0f172a',
  margin: '24px 0 8px',
}
const text = {
  fontSize: '14px',
  color: '#334155',
  lineHeight: '1.6',
  margin: '0 0 12px',
}
const metaBox = {
  backgroundColor: '#f1f5f9',
  borderLeft: '3px solid #2563eb',
  padding: '14px 16px',
  borderRadius: '4px',
  margin: '16px 0',
}
const metaRow = {
  fontSize: '13px',
  color: '#0f172a',
  margin: '4px 0',
  lineHeight: '1.5',
}
const detailsBox = {
  border: '1px solid #e2e8f0',
  borderRadius: '4px',
  padding: '12px 16px',
  margin: '8px 0 16px',
}
const detailRow = {
  fontSize: '13px',
  color: '#334155',
  margin: '4px 0',
  lineHeight: '1.5',
}
const hr = { borderColor: '#e2e8f0', margin: '24px 0' }
const footer = {
  fontSize: '11px',
  color: '#94a3b8',
  margin: '12px 0 0',
  lineHeight: '1.5',
}
