-- DSA QUEST database schema
-- Run this whole file in Supabase Dashboard -> SQL Editor.
-- Every user owns their own rows. RLS is enabled on every exposed table.

create table if not exists public.roadmap_progress (
  user_id uuid not null references auth.users (id) on delete cascade,
  topic_id text not null,
  status text not null default 'not_started'
    check (status in ('not_started', 'in_progress', 'completed')),
  completed_items text[] not null default '{}'::text[],
  updated_at timestamptz not null default now(),
  primary key (user_id, topic_id)
);

create table if not exists public.study_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  topic_id text,
  session_date date not null default current_date,
  duration_minutes integer not null check (duration_minutes between 1 and 1440),
  note varchar(140) not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.roadmap_settings (
  user_id uuid primary key references auth.users (id) on delete cascade,
  start_date date not null default current_date,
  weekly_target_hours numeric(4,1) not null default 8
    check (weekly_target_hours between 1 and 40),
  updated_at timestamptz not null default now()
);

-- Safe, repeatable migration for projects created with an earlier DSA QUEST build.
alter table public.roadmap_settings
  add column if not exists display_name text not null default 'PLAYER ONE';
alter table public.roadmap_settings
  add column if not exists theme text not null default 'light';

create index if not exists study_sessions_user_date_idx
  on public.study_sessions (user_id, session_date desc);

create index if not exists roadmap_progress_user_status_idx
  on public.roadmap_progress (user_id, status);

alter table public.roadmap_progress enable row level security;
alter table public.study_sessions enable row level security;
alter table public.roadmap_settings enable row level security;

-- Explicit Data API grants for signed-in users only. RLS still decides which rows.
revoke all privileges on public.roadmap_progress from anon, PUBLIC;
revoke all privileges on public.study_sessions from anon, PUBLIC;
revoke all privileges on public.roadmap_settings from anon, PUBLIC;

grant select, insert, update, delete on public.roadmap_progress to authenticated;
grant select, insert, update, delete on public.study_sessions to authenticated;
grant select, insert, update, delete on public.roadmap_settings to authenticated;

-- roadmap_progress policies
drop policy if exists "Users can read their own roadmap progress" on public.roadmap_progress;
create policy "Users can read their own roadmap progress"
  on public.roadmap_progress for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can insert their own roadmap progress" on public.roadmap_progress;
create policy "Users can insert their own roadmap progress"
  on public.roadmap_progress for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update their own roadmap progress" on public.roadmap_progress;
create policy "Users can update their own roadmap progress"
  on public.roadmap_progress for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete their own roadmap progress" on public.roadmap_progress;
create policy "Users can delete their own roadmap progress"
  on public.roadmap_progress for delete to authenticated
  using ((select auth.uid()) = user_id);

-- study_sessions policies
drop policy if exists "Users can read their own study sessions" on public.study_sessions;
create policy "Users can read their own study sessions"
  on public.study_sessions for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can insert their own study sessions" on public.study_sessions;
create policy "Users can insert their own study sessions"
  on public.study_sessions for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update their own study sessions" on public.study_sessions;
create policy "Users can update their own study sessions"
  on public.study_sessions for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete their own study sessions" on public.study_sessions;
create policy "Users can delete their own study sessions"
  on public.study_sessions for delete to authenticated
  using ((select auth.uid()) = user_id);

-- roadmap_settings policies
drop policy if exists "Users can read their own roadmap settings" on public.roadmap_settings;
create policy "Users can read their own roadmap settings"
  on public.roadmap_settings for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can insert their own roadmap settings" on public.roadmap_settings;
create policy "Users can insert their own roadmap settings"
  on public.roadmap_settings for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update their own roadmap settings" on public.roadmap_settings;
create policy "Users can update their own roadmap settings"
  on public.roadmap_settings for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete their own roadmap settings" on public.roadmap_settings;
create policy "Users can delete their own roadmap settings"
  on public.roadmap_settings for delete to authenticated
  using ((select auth.uid()) = user_id);
