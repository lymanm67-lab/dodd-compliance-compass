-- Enable pg_net if not already enabled
CREATE EXTENSION IF NOT EXISTS pg_net WITH SCHEMA extensions;

-- Monday: Send Zoom link to Donika at 10 AM CST (15:00 UTC during CDT)
SELECT cron.schedule(
  'donika-monday-zoom-link',
  '0 15 * * 1',
  $$
  SELECT net.http_post(
    url := 'https://wsnrbiavnlmjxadarsbd.supabase.co/functions/v1/send-coaching-reminder',
    headers := '{"Content-Type": "application/json", "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndzbnJiaWF2bmxtanhhZGFyc2JkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQzMzg0MzEsImV4cCI6MjA3OTkxNDQzMX0.5WAiRjI93ejkt7oT-6FWHipS-Pfzoy8DUzWc5GiZjlc"}'::jsonb,
    body := concat(
      '{"client_email":"TLChomes@yahoo.com","client_name":"Donika Christian","zoom_url":"https://us06web.zoom.us/j/83593916595?pwd=pbr59l71a9jEGUaCrJbdOY7fvqltiE.1","session_time_est":"11:00 AM EST","session_time_cst":"10:00 AM CST","session_title":"Agency Launch Accelerator","session_number":',
      (SELECT current_session FROM public.coaching_enrollments WHERE id = 'e163f14e-d4f8-4c37-93ab-6d900f7ccbe9'),
      '}'
    )::jsonb
  ) AS request_id;
  $$
);

-- Tuesday: Send reminder at 10 AM CST (15:00 UTC during CDT)
SELECT cron.schedule(
  'donika-tuesday-reminder',
  '0 15 * * 2',
  $$
  SELECT net.http_post(
    url := 'https://wsnrbiavnlmjxadarsbd.supabase.co/functions/v1/send-coaching-reminder',
    headers := '{"Content-Type": "application/json", "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndzbnJiaWF2bmxtanhhZGFyc2JkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQzMzg0MzEsImV4cCI6MjA3OTkxNDQzMX0.5WAiRjI93ejkt7oT-6FWHipS-Pfzoy8DUzWc5GiZjlc"}'::jsonb,
    body := concat(
      '{"client_email":"TLChomes@yahoo.com","client_name":"Donika Christian","zoom_url":"https://us06web.zoom.us/j/83593916595?pwd=pbr59l71a9jEGUaCrJbdOY7fvqltiE.1","session_time_est":"11:00 AM EST","session_time_cst":"10:00 AM CST","session_title":"Coaching Session Reminder","session_number":',
      (SELECT current_session FROM public.coaching_enrollments WHERE id = 'e163f14e-d4f8-4c37-93ab-6d900f7ccbe9'),
      '}'
    )::jsonb
  ) AS request_id;
  $$
);