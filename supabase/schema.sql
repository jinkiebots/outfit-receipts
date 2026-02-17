-- Outfit Receipts Database Schema
-- Run this SQL in your Supabase SQL Editor

-- Enable UUID generation
create extension if not exists "uuid-ossp";

-- Receipts table
create table if not exists receipts (
  id uuid default uuid_generate_v4() primary key,
  created_at timestamptz default now() not null,
  outfit_date date default current_date not null,
  image_url text not null,
  header_text text default 'MY CLOSET' not null,
  tagline text default 'Looking good, feeling great' not null,
  total numeric default 0 not null,
  notes text
);

-- Receipt items table
create table if not exists receipt_items (
  id uuid default uuid_generate_v4() primary key,
  receipt_id uuid references receipts(id) on delete cascade not null,
  description text not null,
  price numeric default 0 not null,
  sort_order integer default 0 not null
);

-- Create index for faster lookups
create index if not exists idx_receipt_items_receipt_id on receipt_items(receipt_id);
create index if not exists idx_receipts_outfit_date on receipts(outfit_date);

-- Row Level Security (RLS)
alter table receipts enable row level security;
alter table receipt_items enable row level security;

-- Allow all operations (no auth required for personal use)
create policy "Allow all operations on receipts" on receipts
  for all using (true) with check (true);

create policy "Allow all operations on receipt_items" on receipt_items
  for all using (true) with check (true);

-- Storage policies (allow public access to outfit-images bucket)
create policy "Allow public uploads" on storage.objects
  for insert with check (bucket_id = 'outfit-images');

create policy "Allow public reads" on storage.objects
  for select using (bucket_id = 'outfit-images');

create policy "Allow public updates" on storage.objects
  for update using (bucket_id = 'outfit-images');

create policy "Allow public deletes" on storage.objects
  for delete using (bucket_id = 'outfit-images');
