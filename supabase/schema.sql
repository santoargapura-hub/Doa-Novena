-- Jalankan di Supabase: SQL Editor
create table public.reminders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  novena_id text not null,
  title text not null,
  remind_time time not null,
  tz text not null default 'Asia/Jakarta',
  current_day int not null default 1 check (current_day between 1 and 9),
  active boolean not null default true,
  subscription jsonb not null,
  updated_at timestamptz not null default now(),
  unique (user_id, novena_id)
);
alter table public.reminders enable row level security;
create policy "reminders milik sendiri" on public.reminders
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Jadwal tiap menit (ganti PROJECT_REF dan SERVICE_ROLE_KEY)
create extension if not exists pg_cron;
create extension if not exists pg_net;
select cron.schedule('send-reminders', '* * * * *', $$
  select net.http_post(
    url := 'https://PROJECT_REF.supabase.co/functions/v1/send-reminders',
    headers := '{"Content-Type":"application/json","Authorization":"Bearer SERVICE_ROLE_KEY"}'::jsonb,
    body := '{}'::jsonb);
$$);
