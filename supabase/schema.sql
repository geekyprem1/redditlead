-- =====================================================================
--  ReddiLead — Supabase schema
--  Run this in the Supabase Dashboard -> SQL Editor (or via `supabase db push`)
-- =====================================================================

-- Needed for gen_random_uuid()
create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------
-- profiles  (1:1 with auth.users)
-- ---------------------------------------------------------------------
create table if not exists public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  email       text not null,
  created_at  timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- searches
-- ---------------------------------------------------------------------
create table if not exists public.searches (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade,
  keyword     text not null,
  created_at  timestamptz not null default now()
);
create index if not exists searches_user_id_idx on public.searches (user_id, created_at desc);

-- ---------------------------------------------------------------------
-- reddit_posts
-- ---------------------------------------------------------------------
create table if not exists public.reddit_posts (
  id            uuid primary key default gen_random_uuid(),
  search_id     uuid not null references public.searches (id) on delete cascade,
  reddit_id     text not null,
  title         text not null,
  body          text default '',
  subreddit     text not null,
  author        text not null,
  score         integer not null default 0,
  num_comments  integer not null default 0,
  url           text not null,
  permalink     text not null,
  comments      jsonb not null default '[]'::jsonb,
  created_utc   timestamptz,
  created_at    timestamptz not null default now(),
  unique (search_id, reddit_id)
);
create index if not exists reddit_posts_search_id_idx on public.reddit_posts (search_id);

-- ---------------------------------------------------------------------
-- ai_analysis  (1:1 with reddit_posts)
-- ---------------------------------------------------------------------
create table if not exists public.ai_analysis (
  id                 uuid primary key default gen_random_uuid(),
  reddit_post_id     uuid not null unique references public.reddit_posts (id) on delete cascade,
  pain_point         text not null default '',
  intent             text not null default 'other',
  buying_intent      text not null default 'low',
  urgency            text not null default 'low',
  category           text not null default 'other',
  opportunity_score  integer not null default 0,
  summary            text not null default '',
  created_at         timestamptz not null default now()
);
create index if not exists ai_analysis_post_idx on public.ai_analysis (reddit_post_id);
create index if not exists ai_analysis_score_idx on public.ai_analysis (opportunity_score desc);

-- ---------------------------------------------------------------------
-- saved_leads
-- ---------------------------------------------------------------------
create table if not exists public.saved_leads (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references auth.users (id) on delete cascade,
  reddit_post_id  uuid not null references public.reddit_posts (id) on delete cascade,
  created_at      timestamptz not null default now(),
  unique (user_id, reddit_post_id)
);
create index if not exists saved_leads_user_idx on public.saved_leads (user_id, created_at desc);

-- =====================================================================
--  Auto-create a profile row whenever a new auth user signs up
-- =====================================================================
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email)
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- =====================================================================
--  Row Level Security
-- =====================================================================
alter table public.profiles     enable row level security;
alter table public.searches     enable row level security;
alter table public.reddit_posts enable row level security;
alter table public.ai_analysis  enable row level security;
alter table public.saved_leads  enable row level security;

-- profiles: a user can see / update only their own row
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id);

-- searches: full CRUD scoped to the owner
drop policy if exists "searches_all_own" on public.searches;
create policy "searches_all_own" on public.searches
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- reddit_posts: accessible if the parent search belongs to the user
drop policy if exists "reddit_posts_select_own" on public.reddit_posts;
create policy "reddit_posts_select_own" on public.reddit_posts
  for select using (
    exists (
      select 1 from public.searches s
      where s.id = reddit_posts.search_id and s.user_id = auth.uid()
    )
  );

drop policy if exists "reddit_posts_insert_own" on public.reddit_posts;
create policy "reddit_posts_insert_own" on public.reddit_posts
  for insert with check (
    exists (
      select 1 from public.searches s
      where s.id = reddit_posts.search_id and s.user_id = auth.uid()
    )
  );

-- ai_analysis: accessible if the post's search belongs to the user
drop policy if exists "ai_analysis_select_own" on public.ai_analysis;
create policy "ai_analysis_select_own" on public.ai_analysis
  for select using (
    exists (
      select 1
      from public.reddit_posts p
      join public.searches s on s.id = p.search_id
      where p.id = ai_analysis.reddit_post_id and s.user_id = auth.uid()
    )
  );

drop policy if exists "ai_analysis_insert_own" on public.ai_analysis;
create policy "ai_analysis_insert_own" on public.ai_analysis
  for insert with check (
    exists (
      select 1
      from public.reddit_posts p
      join public.searches s on s.id = p.search_id
      where p.id = ai_analysis.reddit_post_id and s.user_id = auth.uid()
    )
  );

-- saved_leads: full CRUD scoped to the owner
drop policy if exists "saved_leads_all_own" on public.saved_leads;
create policy "saved_leads_all_own" on public.saved_leads
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
