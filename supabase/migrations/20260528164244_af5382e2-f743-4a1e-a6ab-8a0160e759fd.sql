insert into storage.buckets (id, name, public) values ('client-docs', 'client-docs', true) on conflict (id) do nothing;

create policy "Public read client-docs"
on storage.objects for select
using (bucket_id = 'client-docs');