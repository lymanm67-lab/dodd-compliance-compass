
ALTER TABLE public.consultant_client_records
ADD COLUMN contracted_services text[] DEFAULT '{}';
