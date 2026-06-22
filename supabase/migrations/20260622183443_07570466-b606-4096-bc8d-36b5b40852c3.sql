-- Purge duplicate-poisoned email queue and pending log rows from the over-fired wave 1 reminder.
-- Keeps already-sent and suppressed rows so the next dedup pass skips those recipients.
SELECT pgmq.purge_queue('transactional_emails');
DELETE FROM public.email_send_log
WHERE template_name IN ('webinar-pause-reminder', 'webinar-pause-attendee-reminder')
  AND status = 'pending'
  AND created_at > now() - interval '2 hours';
UPDATE public.email_send_state SET retry_after_until = now() WHERE id = 1;