-- Run this once in Supabase -> SQL Editor -> New Query

create table if not exists public.vault_clients (
  id text primary key,
  name text not null,
  brand text not null default '',
  email text not null default '',
  phone text not null default '',
  project_type text not null default 'Video Editing',
  budget text not null default '',
  status text not null default 'Lead',
  notes text not null default '',
  created_at text not null,
  inserted_at timestamptz not null default now()
);

create table if not exists public.vault_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

-- Keep tables private (only server functions with SUPABASE_SERVICE_ROLE_KEY can access)
alter table public.vault_clients enable row level security;
alter table public.vault_settings enable row level security;
