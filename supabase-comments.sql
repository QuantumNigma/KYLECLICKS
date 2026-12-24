-- Run once in the Supabase SQL Editor. This provisions the comment and gallery
-- data, the public image bucket, and the database-enforced admin permissions.

create table if not exists public.creator_comments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 60),
  body text not null check (char_length(body) between 1 and 1000),
  status text not null default 'published' check (status in ('published', 'hidden')),
  created_at timestamptz not null default now()
);

-- Reviews and community notes share one row store; existing unrated rows stay NULL.
alter table public.creator_comments
  add column if not exists rating integer;
alter table public.creator_comments
  alter column rating drop not null,
  alter column rating drop default;
do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.creator_comments'::regclass
      and conname = 'creator_comments_rating_range'
  ) then
    alter table public.creator_comments
      add constraint creator_comments_rating_range check (rating between 1 and 5);
  end if;
end;
$$;

alter table public.creator_comments
  alter column user_id set default auth.uid();

create table if not exists public.site_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.gallery_photos (
  id uuid primary key default gen_random_uuid(),
  storage_path text not null unique,
  category text not null check (char_length(category) between 1 and 50),
  alt_text text not null check (char_length(alt_text) between 1 and 200),
  created_at timestamptz not null default now()
);

create index if not exists creator_comments_created_at_idx
  on public.creator_comments (created_at desc);
create index if not exists gallery_photos_created_at_idx
  on public.gallery_photos (created_at desc);

alter table public.creator_comments enable row level security;
alter table public.site_admins enable row level security;
alter table public.gallery_photos enable row level security;

revoke all on public.creator_comments from anon, authenticated;
revoke all on public.site_admins from anon, authenticated;
revoke all on public.gallery_photos from anon, authenticated;

grant select on public.creator_comments to anon, authenticated;
grant insert, delete on public.creator_comments to authenticated;
grant update (body) on public.creator_comments to authenticated;
grant select on public.site_admins to authenticated;
grant select on public.gallery_photos to anon, authenticated;
grant insert, delete on public.gallery_photos to authenticated;

create or replace function public.is_site_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.site_admins
    where user_id = (select auth.uid())
  );
$$;

revoke all on function public.is_site_admin() from public;
grant execute on function public.is_site_admin() to anon, authenticated;

drop policy if exists "public read published comments" on public.creator_comments;
drop policy if exists "comments are public or visible to their owner and admins" on public.creator_comments;
drop policy if exists "signed-in users post their own comments" on public.creator_comments;
drop policy if exists "owners edit their own comments" on public.creator_comments;
drop policy if exists "admins edit comments" on public.creator_comments;
drop policy if exists "owners and admins delete comments" on public.creator_comments;

create policy "comments are public or visible to their owner and admins"
  on public.creator_comments for select
  using (
    status = 'published'
    or (select auth.uid()) = user_id
    or (select public.is_site_admin())
  );

create policy "signed-in users post their own comments"
  on public.creator_comments for insert to authenticated
  with check (
    (select auth.uid()) = user_id
    and status = 'published'
    and rating between 1 and 5
  );

create policy "owners edit their own comments"
  on public.creator_comments for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "admins edit comments"
  on public.creator_comments for update to authenticated
  using ((select public.is_site_admin()))
  with check ((select public.is_site_admin()));

create policy "owners and admins delete comments"
  on public.creator_comments for delete to authenticated
  using (
    (select auth.uid()) = user_id
    or (select public.is_site_admin())
  );

drop policy if exists "admins can read their own membership" on public.site_admins;
create policy "admins can read their own membership"
  on public.site_admins for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "public read gallery photos" on public.gallery_photos;
drop policy if exists "admins manage gallery photos" on public.gallery_photos;
drop policy if exists "admins add gallery photos" on public.gallery_photos;
drop policy if exists "admins delete gallery photos" on public.gallery_photos;
create policy "public read gallery photos"
  on public.gallery_photos for select
  using (true);
create policy "admins add gallery photos"
  on public.gallery_photos for insert to authenticated
  with check ((select public.is_site_admin()));
create policy "admins delete gallery photos"
  on public.gallery_photos for delete to authenticated
  using ((select public.is_site_admin()));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'portfolio',
  'portfolio',
  true,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "admins upload portfolio images" on storage.objects;
drop policy if exists "admins inspect portfolio images" on storage.objects;
drop policy if exists "admins delete portfolio images" on storage.objects;
create policy "admins upload portfolio images"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'portfolio'
    and (select public.is_site_admin())
  );
create policy "admins inspect portfolio images"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'portfolio'
    and (select public.is_site_admin())
  );
create policy "admins delete portfolio images"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'portfolio'
    and (select public.is_site_admin())
  );

-- After the admin signs in once, grant admin access by replacing the UUID below:
-- insert into public.site_admins (user_id)
-- values ('YOUR-AUTH-USER-UUID')
-- on conflict (user_id) do nothing;
