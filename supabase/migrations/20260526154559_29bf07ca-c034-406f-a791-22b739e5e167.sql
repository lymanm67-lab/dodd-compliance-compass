SELECT cron.unschedule('donika-monday-zoom-link');
SELECT cron.unschedule('donika-tuesday-reminder');

SELECT cron.schedule(
  'donika-monday-zoom-link',
  '0 17 * * 1',
  $$
  SELECT net.http_post(
    url := 'https://wsnrbiavnlmjxadarsbd.supabase.co/functions/v1/send-coaching-reminder',
    headers := '{"Content-Type": "application/json", "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndzbnJiaWF2bmxtanhhZGFyc2JkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQzMzg0MzEsImV4cCI6MjA3OTkxNDQzMX0.5WAiRjI93ejkt7oT-6FWHipS-Pfzoy8DUzWc5GiZjlc"}'::jsonb,
    body := concat(
      '{"client_email":"TLChomes@yahoo.com","client_name":"Donika Christian","zoom_url":"https://us06web.zoom.us/j/83593916595?pwd=pbr59l71a9jEGUaCrJbdOY7fvqltiE.1","session_time_est":"12:00 PM EST","session_time_cst":"11:00 AM CST","session_title":"Agency Launch Accelerator","session_number":',
      (SELECT current_session FROM public.coaching_enrollments WHERE id = 'e163f14e-d4f8-4c37-93ab-6d900f7ccbe9'),
      '}'
    )::jsonb
  ) AS request_id;
  $$
);

SELECT cron.schedule(
  'donika-tuesday-reminder',
  '0 17 * * 2',
  $$
  SELECT net.http_post(
    url := 'https://wsnrbiavnlmjxadarsbd.supabase.co/functions/v1/send-coaching-reminder',
    headers := '{"Content-Type": "application/json", "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndzbnJiaWF2bmxtanhhZGFyc2JkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQzMzg0MzEsImV4cCI6MjA3OTkxNDQzMX0.5WAiRjI93ejkt7oT-6FWHipS-Pfzoy8DUzWc5GiZjlc"}'::jsonb,
    body := concat(
      '{"client_email":"TLChomes@yahoo.com","client_name":"Donika Christian","zoom_url":"https://us06web.zoom.us/j/83593916595?pwd=pbr59l71a9jEGUaCrJbdOY7fvqltiE.1","session_time_est":"12:00 PM EST","session_time_cst":"11:00 AM CST","session_title":"Coaching Session Reminder","session_number":',
      (SELECT current_session FROM public.coaching_enrollments WHERE id = 'e163f14e-d4f8-4c37-93ab-6d900f7ccbe9'),
      '}'
    )::jsonb
  ) AS request_id;
  $$
);