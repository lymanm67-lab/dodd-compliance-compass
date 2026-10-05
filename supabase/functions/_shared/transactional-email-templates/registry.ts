/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'

export interface TemplateEntry {
  component: React.ComponentType<any>
  subject: string | ((data: Record<string, any>) => string)
  to?: string
  displayName?: string
  previewData?: Record<string, any>
}

import { template as clientWelcome } from './client-welcome.tsx'
import { template as signupWelcome } from './signup-welcome.tsx'
import { template as coachingEnrollment } from './coaching-enrollment.tsx'
import { template as coachingEnrollmentNotification } from './coaching-enrollment-notification.tsx'
import { template as coachingZoomLink } from './coaching-zoom-link.tsx'
import { template as formSubmissionSupervisor } from './form-submission-supervisor.tsx'
import { template as baaSignedConfirmation } from './baa-signed-confirmation.tsx'
import { template as trialOnboarding } from './trial-onboarding.tsx'
import { template as trialAccessInstructions } from './trial-access-instructions.tsx'
import { template as zionsOnboardingFollowup } from './zions-onboarding-followup.tsx'
import { template as webinarPauseInvite } from './webinar-pause-invite.tsx'
import { template as webinarPauseReminder } from './webinar-pause-reminder.tsx'
import { template as webinarPauseAttendeeReminder } from './webinar-pause-attendee-reminder.tsx'
import { template as webinarRegistrationNotify } from './webinar-registration-notify.tsx'
import { template as webinarPauseExplainer } from './webinar-pause-explainer.tsx'
import { template as fundedReadyRegistrationConfirmation } from './funded-ready-registration-confirmation.tsx'
import { template as fundedReadyAdminRegistrationNotify } from './funded-ready-admin-registration-notify.tsx'
import { template as fundedReadyReminder } from './funded-ready-reminder.tsx'
import { template as fundedReadyReplayAvailable } from './funded-ready-replay-available.tsx'
import { template as weeklyLinkHealth } from './weekly-link-health.tsx'

export const TEMPLATES: Record<string, TemplateEntry> = {
  'client-welcome': clientWelcome,
  'signup-welcome': signupWelcome,
  'coaching-enrollment': coachingEnrollment,
  'coaching-enrollment-notification': coachingEnrollmentNotification,
  'coaching-zoom-link': coachingZoomLink,
  'form-submission-supervisor': formSubmissionSupervisor,
  'baa-signed-confirmation': baaSignedConfirmation,
  'trial-onboarding': trialOnboarding,
  'trial-access-instructions': trialAccessInstructions,
  'zions-onboarding-followup': zionsOnboardingFollowup,
  'webinar-pause-invite': webinarPauseInvite,
  'webinar-pause-reminder': webinarPauseReminder,
  'webinar-pause-attendee-reminder': webinarPauseAttendeeReminder,
  'webinar-registration-notify': webinarRegistrationNotify,
  'webinar-pause-explainer': webinarPauseExplainer,
  'funded-ready-registration-confirmation': fundedReadyRegistrationConfirmation,
  'funded-ready-admin-registration-notify': fundedReadyAdminRegistrationNotify,
  'funded-ready-reminder': fundedReadyReminder,
  'funded-ready-replay-available': fundedReadyReplayAvailable,
  'weekly-link-health': weeklyLinkHealth,
}

