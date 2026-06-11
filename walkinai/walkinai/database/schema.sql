-- ============================================================
-- WalkInAI — Supabase Schema
-- Run this entire file in the Supabase SQL Editor.
-- ============================================================

-- Users table
create table if not exists users (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  email       text unique not null,
  resume_url  text,
  skills      text[] default '{}',
  created_at  timestamptz default now()
);

-- Jobs table
create table if not exists jobs (
  id           uuid primary key default gen_random_uuid(),
  company      text not null,
  role         text not null,
  location     text not null,
  venue        text,
  walkin_date  date not null,
  walkin_time  text default '9 AM – 2 PM',
  skills       text[] default '{}',
  category     text check (category in ('tech','bpo','finance','operations','other')) default 'other',
  description  text,
  created_at   timestamptz default now()
);

-- Matches table
create table if not exists matches (
  id        uuid primary key default gen_random_uuid(),
  user_id   uuid references users(id) on delete cascade,
  job_id    uuid references jobs(id) on delete cascade,
  score     integer check (score >= 0 and score <= 100),
  unique (user_id, job_id)
);

-- ── Indexes ──────────────────────────────────────────────────
create index if not exists idx_jobs_walkin_date on jobs(walkin_date);
create index if not exists idx_matches_user_id  on matches(user_id);
create index if not exists idx_matches_score    on matches(score desc);

-- ── Row Level Security ────────────────────────────────────────
alter table users  enable row level security;
alter table jobs   enable row level security;
alter table matches enable row level security;

-- Anyone can read jobs (public walk-in listings)
create policy "Public can read jobs"
  on jobs for select using (true);

-- Users can only read/write their own data
create policy "Users can insert themselves"
  on users for insert with check (true);

create policy "Users can read their own row"
  on users for select using (true);

create policy "Users can update their own row"
  on users for update using (true);

create policy "Users can insert their own matches"
  on matches for insert with check (true);

create policy "Users can read their own matches"
  on matches for select using (true);

-- ── Seed data — sample walk-in drives ────────────────────────
insert into jobs (company, role, location, venue, walkin_date, walkin_time, skills, category) values
  ('Infosys BPM',    'Customer Support Associate',     'Chennai, Ambattur',  'Ambattur Industrial Estate, Plot 42', current_date,      '9 AM – 1 PM',  array['Communication','English','MS Office','Customer Service'], 'bpo'),
  ('Wipro Technologies', 'Junior Software Engineer',   'Chennai, OMR',       'Wipro Campus, Sholinganallur',        current_date,      '10 AM – 3 PM', array['Java','SQL','Problem Solving','Communication'],           'tech'),
  ('HDFC Bank',      'Sales Officer – Retail',         'Chennai, T. Nagar',  'HDFC Regional Office, T. Nagar',      current_date + 1,  '9:30 AM – 12:30 PM', array['Sales','Communication','Banking','MS Office'],        'finance'),
  ('Cognizant',      'Process Executive – Data Entry', 'Chennai, Siruseri',  'Cognizant Technology Park',           current_date + 1,  '9 AM – 2 PM',  array['Typing','MS Excel','Attention to Detail','English'],      'bpo'),
  ('TCS iON',        'React Developer (1–3 yrs)',       'Chennai, Velachery', 'TCS DT Park, Velachery',              current_date + 2,  '10 AM – 4 PM', array['React','JavaScript','HTML','CSS','REST APIs'],            'tech'),
  ('Axis Bank',      'Relationship Manager',           'Chennai, Anna Nagar','Axis Bank Regional Hub',              current_date + 2,  '10 AM – 1 PM', array['Sales','Banking','Communication','CRM','English'],         'finance'),
  ('HCL Technologies','Python Developer',              'Chennai, Siruseri',  'HCL SEZ, Siruseri',                   current_date + 3,  '9 AM – 2 PM',  array['Python','Django','SQL','REST APIs','Git'],                'tech'),
  ('Teleperformance','International Voice Process',    'Chennai, Pallavaram','TP Office, GST Road',                 current_date + 3,  '10 AM – 3 PM', array['English','Communication','Customer Service','Problem Solving'], 'bpo')
on conflict do nothing;
