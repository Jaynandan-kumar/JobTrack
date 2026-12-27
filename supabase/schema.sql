-- JobTrack per-user application records.
-- Run this once in the Supabase SQL Editor for a new project.
create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  company text not null,
  career_url text not null default '',
  category text not null default 'Other sectors',
  status text not null default 'Not applied'
    check (status in ('Not applied', 'Saved', 'Applied', 'Interviewing', 'Offer', 'Rejected')),
  application_date date,
  notes text not null default '',
  locations text[] not null default '{}',
  logo_data text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.applications enable row level security;
grant select, insert, update, delete on public.applications to authenticated;

drop policy if exists "Users can view their applications" on public.applications;
create policy "Users can view their applications"
  on public.applications for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can add their applications" on public.applications;
create policy "Users can add their applications"
  on public.applications for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update their applications" on public.applications;
create policy "Users can update their applications"
  on public.applications for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete their applications" on public.applications;
create policy "Users can delete their applications"
  on public.applications for delete to authenticated
  using ((select auth.uid()) = user_id);

create index if not exists applications_user_id_idx on public.applications (user_id);
