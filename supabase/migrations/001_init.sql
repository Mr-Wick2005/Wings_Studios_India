-- ============================================================================
-- WINGS STUDIOS INDIA — SUPABASE INITIAL MIGRATION (001_init.sql)
-- Schema, Single-Admin Guard, Row-Level Security on EVERY Table & Storage
-- ============================================================================

begin;

-- Required for gen_random_uuid()
create extension if not exists pgcrypto;

-- ----------------------------------------------------------------------------
-- 1. SHARED UPDATED_AT TRIGGER FUNCTION
-- ----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = pg_catalog.now();
  return new;
end;
$$;

-- ----------------------------------------------------------------------------
-- 2. SINGLE ADMIN ALLOWLIST TABLE & is_admin() HELPER
--    singleton_guard enforces at the database constraint level that AT MOST
--    ONE admin user row can ever exist in public.admin_users.
-- ----------------------------------------------------------------------------
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  singleton_guard boolean not null default true unique check (singleton_guard = true),
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    auth.uid() is not null
    and exists (
      select 1
      from public.admin_users a
      where a.user_id = auth.uid()
    ),
    false
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated, service_role;

-- ----------------------------------------------------------------------------
-- 3. CORE CONTENT TABLES
-- ----------------------------------------------------------------------------

-- 3.1 site_settings (singleton row id = 1)
create table if not exists public.site_settings (
  id integer primary key default 1 check (id = 1),
  studio_name text not null default 'Wings Studios India',
  short_name text not null default 'Wings Studios',
  tagline text not null default '',
  logo_url text not null default '',
  logo_alt text not null default 'Wings Studios India emblem',
  brand_card_url text not null default '',
  brand_card_alt text not null default 'Wings Studios India brand card',
  og_image_url text not null default '',
  og_image_alt text not null default 'Wings Studios India social share image',
  favicon_url text not null default '/assets/favicon.ico',
  email text not null default 'info@wingsstudiosindia.net',
  phone text not null default '',
  phone_href text not null default '',
  whatsapp_url text not null default '',
  address_lines text[] not null default '{}',
  city text not null default 'Mumbai, India',
  google_maps_url text not null default '',
  availability_badge text not null default '',
  socials jsonb not null default '{}'::jsonb,
  copyright_text text not null default '',
  seo_title text not null default '',
  seo_description text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3.2 site_content (key/value page copy & structured lists like stats/pillars)
create table if not exists public.site_content (
  key text primary key,
  value jsonb not null default '""'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3.3 categories
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  label text not null,
  description text not null default '',
  sort_order integer not null default 0,
  status text not null default 'published' check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3.4 projects
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  summary text not null default '',
  category_id uuid references public.categories(id) on delete set null,
  cover_image_url text not null default '',
  cover_image_alt text not null default '',
  card_image_url text not null default '',
  card_image_alt text not null default '',
  video_url text not null default '',
  year integer not null default extract(year from now())::integer,
  duration text not null default '',
  aspect_ratio text not null default '16/9',
  client_name text,
  is_concept boolean not null default false,
  is_featured boolean not null default false,
  brief text not null default '',
  concept text not null default '',
  approach text not null default '',
  outcome text not null default '',
  deliverables text[] not null default '{}',
  credits jsonb not null default '[]'::jsonb,
  seo_title text not null default '',
  seo_description text not null default '',
  og_image_url text not null default '',
  og_image_alt text not null default '',
  sort_order integer not null default 0,
  status text not null default 'draft' check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3.5 project_media (gallery images & clips belonging to a project)
create table if not exists public.project_media (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  media_type text not null default 'image' check (media_type in ('image', 'video')),
  url text not null default '',
  alt_text text not null default '',
  poster_url text not null default '',
  poster_alt text not null default '',
  caption text not null default '',
  aspect_ratio text not null default '16/9',
  sort_order integer not null default 0,
  status text not null default 'published' check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3.6 services
create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  service_number text not null default '01',
  title text not null,
  summary text not null default '',
  description text not null default '',
  cover_image_url text not null default '',
  cover_image_alt text not null default '',
  deliverables text[] not null default '{}',
  workflow_highlights text[] not null default '{}',
  sort_order integer not null default 0,
  status text not null default 'draft' check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3.7 team_members
create table if not exists public.team_members (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  role text not null default '',
  bio text not null default '',
  photo_url text not null default '',
  photo_alt text not null default '',
  is_founder boolean not null default false,
  linkedin_url text not null default '',
  imdb_url text not null default '',
  sort_order integer not null default 0,
  status text not null default 'draft' check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3.8 process_steps
create table if not exists public.process_steps (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  step_number text not null default '01',
  title text not null,
  subtitle text not null default '',
  duration_badge text not null default '',
  description text not null default '',
  deliverables text[] not null default '{}',
  image_url text not null default '',
  image_alt text not null default '',
  sort_order integer not null default 0,
  status text not null default 'draft' check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3.9 showreel
create table if not exists public.showreel (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  caption text not null default '',
  video_url text not null default '',
  poster_url text not null default '',
  poster_alt text not null default '',
  duration text not null default '',
  year integer not null default extract(year from now())::integer,
  aspect_ratio text not null default '16/9',
  sort_order integer not null default 0,
  status text not null default 'draft' check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3.10 enquiries (public insert-only, admin read/manage)
create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 1 and 200),
  email text not null check (char_length(trim(email)) between 3 and 320 and position('@' in email) > 1),
  phone text,
  company text,
  project_type text not null default 'General Enquiry',
  budget_range text,
  timeline text,
  message text not null check (char_length(trim(message)) between 1 and 8000),
  sort_order integer not null default 0,
  status text not null default 'draft' check (status in ('draft', 'published')),
  review_status text not null default 'new' check (review_status in ('new', 'contacted', 'in_discussion', 'archived')),
  internal_notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 4. INDEXES FOR FAST PUBLIC READS & RLS EVALUATION
-- ----------------------------------------------------------------------------
create index if not exists idx_categories_status_order on public.categories (status, sort_order);
create index if not exists idx_projects_status_order on public.projects (status, sort_order);
create index if not exists idx_projects_category_id on public.projects (category_id);
create index if not exists idx_projects_featured on public.projects (status, is_featured, sort_order);
create index if not exists idx_project_media_project_order on public.project_media (project_id, status, sort_order);
create index if not exists idx_services_status_order on public.services (status, sort_order);
create index if not exists idx_team_members_status_order on public.team_members (status, sort_order);
create index if not exists idx_process_steps_status_order on public.process_steps (status, sort_order);
create index if not exists idx_showreel_status_order on public.showreel (status, sort_order);
create index if not exists idx_enquiries_created_at on public.enquiries (created_at desc);

-- ----------------------------------------------------------------------------
-- 5. ATTACH UPDATED_AT TRIGGERS
-- ----------------------------------------------------------------------------
drop trigger if exists trg_site_settings_updated_at on public.site_settings;
create trigger trg_site_settings_updated_at
  before update on public.site_settings
  for each row execute function public.set_updated_at();

drop trigger if exists trg_site_content_updated_at on public.site_content;
create trigger trg_site_content_updated_at
  before update on public.site_content
  for each row execute function public.set_updated_at();

drop trigger if exists trg_categories_updated_at on public.categories;
create trigger trg_categories_updated_at
  before update on public.categories
  for each row execute function public.set_updated_at();

drop trigger if exists trg_projects_updated_at on public.projects;
create trigger trg_projects_updated_at
  before update on public.projects
  for each row execute function public.set_updated_at();

drop trigger if exists trg_project_media_updated_at on public.project_media;
create trigger trg_project_media_updated_at
  before update on public.project_media
  for each row execute function public.set_updated_at();

drop trigger if exists trg_services_updated_at on public.services;
create trigger trg_services_updated_at
  before update on public.services
  for each row execute function public.set_updated_at();

drop trigger if exists trg_team_members_updated_at on public.team_members;
create trigger trg_team_members_updated_at
  before update on public.team_members
  for each row execute function public.set_updated_at();

drop trigger if exists trg_process_steps_updated_at on public.process_steps;
create trigger trg_process_steps_updated_at
  before update on public.process_steps
  for each row execute function public.set_updated_at();

drop trigger if exists trg_showreel_updated_at on public.showreel;
create trigger trg_showreel_updated_at
  before update on public.showreel
  for each row execute function public.set_updated_at();

drop trigger if exists trg_enquiries_updated_at on public.enquiries;
create trigger trg_enquiries_updated_at
  before update on public.enquiries
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 6. LEAST-PRIVILEGE ROLE GRANTS
-- ----------------------------------------------------------------------------
revoke all on public.admin_users from anon;
grant select, update, delete on public.admin_users to authenticated;
grant all on public.admin_users to service_role;

grant select on
  public.site_settings,
  public.site_content,
  public.categories,
  public.projects,
  public.project_media,
  public.services,
  public.team_members,
  public.process_steps,
  public.showreel
to anon, authenticated;

grant insert, update, delete on
  public.site_settings,
  public.site_content,
  public.categories,
  public.projects,
  public.project_media,
  public.services,
  public.team_members,
  public.process_steps,
  public.showreel
to authenticated;

revoke all on public.enquiries from anon;
grant insert on public.enquiries to anon, authenticated;
grant select, update, delete on public.enquiries to authenticated;

grant all on all tables in schema public to service_role;

-- ----------------------------------------------------------------------------
-- 7. ROW-LEVEL SECURITY ON EVERY TABLE
-- ----------------------------------------------------------------------------
alter table public.admin_users enable row level security;
alter table public.site_settings enable row level security;
alter table public.site_content enable row level security;
alter table public.categories enable row level security;
alter table public.projects enable row level security;
alter table public.project_media enable row level security;
alter table public.services enable row level security;
alter table public.team_members enable row level security;
alter table public.process_steps enable row level security;
alter table public.showreel enable row level security;
alter table public.enquiries enable row level security;

-- 7.1 admin_users (only the single admin can read/manage; initial insert runs via SQL Editor superuser)
drop policy if exists "admin_users_select_admin" on public.admin_users;
create policy "admin_users_select_admin"
  on public.admin_users for select to authenticated
  using ((select public.is_admin()));

drop policy if exists "admin_users_update_admin" on public.admin_users;
create policy "admin_users_update_admin"
  on public.admin_users for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists "admin_users_delete_admin" on public.admin_users;
create policy "admin_users_delete_admin"
  on public.admin_users for delete to authenticated
  using ((select public.is_admin()));

-- 7.2 site_settings (public read, admin write)
drop policy if exists "site_settings_public_read" on public.site_settings;
create policy "site_settings_public_read"
  on public.site_settings for select to anon, authenticated
  using (true);

drop policy if exists "site_settings_admin_insert" on public.site_settings;
create policy "site_settings_admin_insert"
  on public.site_settings for insert to authenticated
  with check ((select public.is_admin()));

drop policy if exists "site_settings_admin_update" on public.site_settings;
create policy "site_settings_admin_update"
  on public.site_settings for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists "site_settings_admin_delete" on public.site_settings;
create policy "site_settings_admin_delete"
  on public.site_settings for delete to authenticated
  using ((select public.is_admin()));

-- 7.3 site_content (public read, admin write)
drop policy if exists "site_content_public_read" on public.site_content;
create policy "site_content_public_read"
  on public.site_content for select to anon, authenticated
  using (true);

drop policy if exists "site_content_admin_insert" on public.site_content;
create policy "site_content_admin_insert"
  on public.site_content for insert to authenticated
  with check ((select public.is_admin()));

drop policy if exists "site_content_admin_update" on public.site_content;
create policy "site_content_admin_update"
  on public.site_content for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists "site_content_admin_delete" on public.site_content;
create policy "site_content_admin_delete"
  on public.site_content for delete to authenticated
  using ((select public.is_admin()));

-- 7.4 categories (public read published only; admin read/write all)
drop policy if exists "categories_select_published_or_admin" on public.categories;
create policy "categories_select_published_or_admin"
  on public.categories for select to anon, authenticated
  using (status = 'published' or (select public.is_admin()));

drop policy if exists "categories_admin_insert" on public.categories;
create policy "categories_admin_insert"
  on public.categories for insert to authenticated
  with check ((select public.is_admin()));

drop policy if exists "categories_admin_update" on public.categories;
create policy "categories_admin_update"
  on public.categories for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists "categories_admin_delete" on public.categories;
create policy "categories_admin_delete"
  on public.categories for delete to authenticated
  using ((select public.is_admin()));

-- 7.5 projects (public read published only; admin read/write all)
drop policy if exists "projects_select_published_or_admin" on public.projects;
create policy "projects_select_published_or_admin"
  on public.projects for select to anon, authenticated
  using (status = 'published' or (select public.is_admin()));

drop policy if exists "projects_admin_insert" on public.projects;
create policy "projects_admin_insert"
  on public.projects for insert to authenticated
  with check ((select public.is_admin()));

drop policy if exists "projects_admin_update" on public.projects;
create policy "projects_admin_update"
  on public.projects for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists "projects_admin_delete" on public.projects;
create policy "projects_admin_delete"
  on public.projects for delete to authenticated
  using ((select public.is_admin()));

-- 7.6 project_media (public read only when BOTH media & parent project are published; admin all)
drop policy if exists "project_media_select_published_or_admin" on public.project_media;
create policy "project_media_select_published_or_admin"
  on public.project_media for select to anon, authenticated
  using (
    (
      status = 'published'
      and exists (
        select 1
        from public.projects p
        where p.id = project_media.project_id
          and p.status = 'published'
      )
    )
    or (select public.is_admin())
  );

drop policy if exists "project_media_admin_insert" on public.project_media;
create policy "project_media_admin_insert"
  on public.project_media for insert to authenticated
  with check ((select public.is_admin()));

drop policy if exists "project_media_admin_update" on public.project_media;
create policy "project_media_admin_update"
  on public.project_media for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists "project_media_admin_delete" on public.project_media;
create policy "project_media_admin_delete"
  on public.project_media for delete to authenticated
  using ((select public.is_admin()));

-- 7.7 services (public read published only; admin all)
drop policy if exists "services_select_published_or_admin" on public.services;
create policy "services_select_published_or_admin"
  on public.services for select to anon, authenticated
  using (status = 'published' or (select public.is_admin()));

drop policy if exists "services_admin_insert" on public.services;
create policy "services_admin_insert"
  on public.services for insert to authenticated
  with check ((select public.is_admin()));

drop policy if exists "services_admin_update" on public.services;
create policy "services_admin_update"
  on public.services for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists "services_admin_delete" on public.services;
create policy "services_admin_delete"
  on public.services for delete to authenticated
  using ((select public.is_admin()));

-- 7.8 team_members (public read published only; admin all)
drop policy if exists "team_members_select_published_or_admin" on public.team_members;
create policy "team_members_select_published_or_admin"
  on public.team_members for select to anon, authenticated
  using (status = 'published' or (select public.is_admin()));

drop policy if exists "team_members_admin_insert" on public.team_members;
create policy "team_members_admin_insert"
  on public.team_members for insert to authenticated
  with check ((select public.is_admin()));

drop policy if exists "team_members_admin_update" on public.team_members;
create policy "team_members_admin_update"
  on public.team_members for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists "team_members_admin_delete" on public.team_members;
create policy "team_members_admin_delete"
  on public.team_members for delete to authenticated
  using ((select public.is_admin()));

-- 7.9 process_steps (public read published only; admin all)
drop policy if exists "process_steps_select_published_or_admin" on public.process_steps;
create policy "process_steps_select_published_or_admin"
  on public.process_steps for select to anon, authenticated
  using (status = 'published' or (select public.is_admin()));

drop policy if exists "process_steps_admin_insert" on public.process_steps;
create policy "process_steps_admin_insert"
  on public.process_steps for insert to authenticated
  with check ((select public.is_admin()));

drop policy if exists "process_steps_admin_update" on public.process_steps;
create policy "process_steps_admin_update"
  on public.process_steps for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists "process_steps_admin_delete" on public.process_steps;
create policy "process_steps_admin_delete"
  on public.process_steps for delete to authenticated
  using ((select public.is_admin()));

-- 7.10 showreel (public read published only; admin all)
drop policy if exists "showreel_select_published_or_admin" on public.showreel;
create policy "showreel_select_published_or_admin"
  on public.showreel for select to anon, authenticated
  using (status = 'published' or (select public.is_admin()));

drop policy if exists "showreel_admin_insert" on public.showreel;
create policy "showreel_admin_insert"
  on public.showreel for insert to authenticated
  with check ((select public.is_admin()));

drop policy if exists "showreel_admin_update" on public.showreel;
create policy "showreel_admin_update"
  on public.showreel for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists "showreel_admin_delete" on public.showreel;
create policy "showreel_admin_delete"
  on public.showreel for delete to authenticated
  using ((select public.is_admin()));

-- 7.11 enquiries (PUBLIC CAN ONLY INSERT — ZERO PUBLIC READ; ONLY ADMIN READS/UPDATES/DELETES)
drop policy if exists "enquiries_public_insert_only" on public.enquiries;
create policy "enquiries_public_insert_only"
  on public.enquiries for insert to anon, authenticated
  with check (true);

drop policy if exists "enquiries_admin_select" on public.enquiries;
create policy "enquiries_admin_select"
  on public.enquiries for select to authenticated
  using ((select public.is_admin()));

drop policy if exists "enquiries_admin_update" on public.enquiries;
create policy "enquiries_admin_update"
  on public.enquiries for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists "enquiries_admin_delete" on public.enquiries;
create policy "enquiries_admin_delete"
  on public.enquiries for delete to authenticated
  using ((select public.is_admin()));

-- ----------------------------------------------------------------------------
-- 8. STORAGE BUCKET: site-media (public read, admin-only write, images <= 5 MB)
-- ----------------------------------------------------------------------------
insert into storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
)
values (
  'site-media',
  'site-media',
  true,
  5242880, -- 5 MB (5 * 1024 * 1024 bytes)
  array[
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/avif',
    'image/gif',
    'image/svg+xml'
  ]
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "site_media_public_read" on storage.objects;
create policy "site_media_public_read"
  on storage.objects for select to anon, authenticated
  using (bucket_id = 'site-media');

drop policy if exists "site_media_admin_insert" on storage.objects;
create policy "site_media_admin_insert"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'site-media'
    and (select public.is_admin())
  );

drop policy if exists "site_media_admin_update" on storage.objects;
create policy "site_media_admin_update"
  on storage.objects for update to authenticated
  using (
    bucket_id = 'site-media'
    and (select public.is_admin())
  )
  with check (
    bucket_id = 'site-media'
    and (select public.is_admin())
  );

drop policy if exists "site_media_admin_delete" on storage.objects;
create policy "site_media_admin_delete"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'site-media'
    and (select public.is_admin())
  );

commit;
