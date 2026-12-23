-- Biro Power admin database (Supabase Postgres in production, PGlite locally).
-- Safe to run more than once. In Supabase you can also paste it into SQL Editor → Run.
-- Enable Row Level Security with no policies in Supabase so the public anon key can read nothing;
-- only the server, connecting with DATABASE_URL, can.

/* ── Leads: website enquiries, WhatsApp/calls added by hand ─── */
create table if not exists leads (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null default '',
  district text not null default '',
  role text not null default 'Farmer',
  needs text[] not null default '{}',
  land text not null default '',
  message text not null default '',
  source text not null default 'website' check (source in ('website', 'whatsapp', 'call', 'indiamart', 'walk-in', 'other')),
  status text not null default 'new' check (status in ('new', 'contacted', 'demo_booked', 'demo_done', 'quote_sent', 'won', 'lost')),
  lost_reason text not null default '',
  follow_up_on date,
  owner text not null default '',
  value numeric(12, 2),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists leads_created_idx on leads (created_at desc);
create index if not exists leads_status_idx on leads (status);
create index if not exists leads_phone_idx on leads (phone);
create index if not exists leads_follow_up_idx on leads (follow_up_on) where follow_up_on is not null;

/* ── Timeline: notes, status changes, calls ─────────────────── */
create table if not exists lead_events (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references leads (id) on delete cascade,
  kind text not null default 'note' check (kind in ('note', 'status', 'call', 'whatsapp', 'demo', 'order', 'system')),
  text text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists lead_events_lead_idx on lead_events (lead_id, created_at desc);

/* ── Field demos ────────────────────────────────────────────── */
create table if not exists demos (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid references leads (id) on delete cascade,
  scheduled_at timestamptz not null,
  place text not null default '',
  staff text not null default '',
  status text not null default 'scheduled' check (status in ('scheduled', 'done', 'cancelled', 'no_show')),
  outcome text not null default '' check (outcome in ('', 'interested', 'not_interested', 'wants_quote')),
  feedback text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists demos_when_idx on demos (scheduled_at);

/* ── Orders ─────────────────────────────────────────────────── */
create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid references leads (id) on delete set null,
  customer text not null,
  phone text not null default '',
  district text not null default '',
  units integer not null default 1 check (units > 0),
  amount numeric(12, 2),
  payment_mode text not null default 'cash' check (payment_mode in ('cash', 'upi_bank', 'subsidy', 'emi', 'fpo', 'other')),
  status text not null default 'confirmed' check (status in ('confirmed', 'delivered', 'cancelled')),
  delivery_date date,
  machine_serial text not null default '',
  battery_serial text not null default '',
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists orders_created_idx on orders (created_at desc);

/* ── Settings (admin password hash) and login throttling ────── */
create table if not exists settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists admin_login_attempts (
  ip text primary key,
  first_at timestamptz not null default now(),
  count integer not null default 0
);

/* ── Media library (images uploaded in Admin → Website → Media) ── */
create table if not exists media (
  id uuid primary key default gen_random_uuid(),
  name text not null default '',
  type text not null,
  size integer not null default 0,
  width integer,
  height integer,
  data bytea not null,
  created_at timestamptz not null default now()
);
create index if not exists media_created_idx on media (created_at desc);

/* ── Custom pages and blog posts (Admin → Website) ─────────── */
create table if not exists pages (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  excerpt text not null default '',
  content_html text not null default '',
  cover_image text not null default '',
  show_in_nav boolean not null default false,
  nav_label text not null default '',
  nav_order integer not null default 0,
  show_cta boolean not null default true,
  seo_title text not null default '',
  seo_description text not null default '',
  og_image text not null default '',
  noindex boolean not null default false,
  status text not null default 'draft' check (status in ('draft', 'published')),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Custom pages are built from blocks (same format as the built-in page layouts).
alter table pages add column if not exists blocks jsonb not null default '[]'::jsonb;

create table if not exists posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  excerpt text not null default '',
  content_html text not null default '',
  cover_image text not null default '',
  author text not null default '',
  tags text[] not null default '{}',
  reading_minutes integer not null default 1,
  seo_title text not null default '',
  seo_description text not null default '',
  og_image text not null default '',
  noindex boolean not null default false,
  status text not null default 'draft' check (status in ('draft', 'published')),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists posts_published_idx on posts (status, published_at desc);

-- Drafts: changes are saved here and only reach the website when the admin presses "Publish changes".
-- pages/posts.draft holds pending column values ({"_delete": true} = remove on publish); null = no pending change.
alter table pages add column if not exists draft jsonb;
alter table posts add column if not exists draft jsonb;

-- What the website looked like just before each publish (the last 10 are kept), for "Undo".
create table if not exists publish_history (
  id bigserial primary key,
  created_at timestamptz not null default now(),
  summary jsonb not null default '[]'::jsonb,
  snapshot jsonb not null
);
