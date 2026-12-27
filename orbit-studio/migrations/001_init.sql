create table if not exists partners (
  id text primary key,
  workspace text not null,
  name text not null,
  contact text not null default '',
  email text not null default '',
  phone text not null default '',
  location text not null default '',
  tier text not null default '',
  stage text not null,
  notes text not null default '',
  next_step text not null default '',
  meet_url text not null default '',
  extra jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists partners_workspace_idx on partners (workspace);

create table if not exists proposals (
  id text primary key,
  workspace text not null,
  partner_id text,
  partner_name text not null,
  title text not null,
  payload jsonb not null,
  created_at timestamptz not null default now()
);

create index if not exists proposals_workspace_idx on proposals (workspace);

create table if not exists agenda_items (
  id text primary key,
  workspace text not null,
  title text not null,
  when_label text not null,
  detail text not null default '',
  done boolean not null default false,
  sort_order integer not null default 0
);

create index if not exists agenda_workspace_idx on agenda_items (workspace);
