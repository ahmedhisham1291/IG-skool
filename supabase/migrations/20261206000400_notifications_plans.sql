-- W02 notifications, push tokens, preferences, and the (unused at launch) plan tables.

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  kind text not null check (char_length(kind) between 1 and 60),
  title text not null,
  body text not null default '',
  data jsonb not null default '{}'::jsonb,
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index notifications_user_idx on public.notifications (user_id, created_at desc);

create table public.push_tokens (
  user_id uuid not null references public.profiles (id) on delete cascade,
  token text not null check (char_length(token) between 1 and 300),
  platform public.push_platform not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, token)
);
create index push_tokens_token_idx on public.push_tokens (token);
create trigger push_tokens_updated_at before update on public.push_tokens
  for each row execute function public.set_updated_at();

create table public.notification_prefs (
  user_id uuid primary key default auth.uid() references public.profiles (id) on delete cascade,
  push boolean not null default true,
  weekly_email boolean not null default true,
  updated_at timestamptz not null default now()
);
create trigger notification_prefs_updated_at before update on public.notification_prefs
  for each row execute function public.set_updated_at();

-- Plans: the tables exist for later payment work and stay unused at launch.
create table public.plans (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  title text not null,
  price_cents integer not null default 0 check (price_cents >= 0),
  currency char(3) not null default 'EGP',
  billing_interval text not null default 'month' check (billing_interval in ('month', 'year')),
  active boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid not null references public.profiles (id) on delete cascade,
  plan_id uuid not null references public.plans (id) on delete restrict,
  status text not null default 'active',
  provider text,
  provider_ref text,
  current_period_end timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index subscriptions_parent_idx on public.subscriptions (parent_id);
create index subscriptions_plan_idx on public.subscriptions (plan_id);
create trigger subscriptions_updated_at before update on public.subscriptions
  for each row execute function public.set_updated_at();

create table public.entitlements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  subject_id uuid references public.subjects (id) on delete cascade,
  source text not null default 'subscription',
  starts_at timestamptz not null default now(),
  ends_at timestamptz,
  created_at timestamptz not null default now()
);
create index entitlements_user_idx on public.entitlements (user_id);
create index entitlements_subject_idx on public.entitlements (subject_id);
