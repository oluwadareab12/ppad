-- PPAD Database Schema
-- Run this in your Supabase SQL editor

create extension if not exists "uuid-ossp";

-- Datasets table
create table if not exists datasets (
  id uuid primary key default uuid_generate_v4(),
  title text not null,
  description text not null,
  price_per_access numeric not null check (price_per_access > 0),
  category text not null check (category in ('finance','blockchain','ai','research','other')),
  creator_wallet text not null,
  storage_reference text not null,
  file_format text not null check (file_format in ('csv','json')),
  schema_preview jsonb not null default '[]',
  total_accesses integer not null default 0,
  total_revenue numeric not null default 0,
  created_at timestamptz not null default now()
);

-- Users table
create table if not exists users (
  id uuid primary key default uuid_generate_v4(),
  wallet text unique not null,
  username text,
  credits numeric not null default 100,
  created_at timestamptz not null default now()
);

-- Access logs table
create table if not exists access_logs (
  id uuid primary key default uuid_generate_v4(),
  user_wallet text not null,
  dataset_id uuid references datasets(id) on delete cascade,
  amount_paid numeric not null,
  query_params jsonb not null default '{}',
  timestamp timestamptz not null default now()
);

-- Indexes for common queries
create index if not exists idx_datasets_category on datasets(category);
create index if not exists idx_datasets_created_at on datasets(created_at desc);
create index if not exists idx_datasets_total_accesses on datasets(total_accesses desc);
create index if not exists idx_access_logs_dataset_id on access_logs(dataset_id);
create index if not exists idx_access_logs_user_wallet on access_logs(user_wallet);

-- Storage bucket (run in Supabase dashboard or via API)
-- Create a bucket named "datasets" with public: false
-- insert into storage.buckets (id, name, public) values ('datasets', 'datasets', false);
