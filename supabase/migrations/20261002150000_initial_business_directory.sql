create extension if not exists pgcrypto;

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  email text,
  phone text,
  avatar_url text,
  role text not null default 'user' check (role in ('user', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  icon text,
  image_url text,
  status text not null default 'active' check (status in ('active', 'inactive')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint categories_slug_format check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$')
);

create table public.businesses (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles (id) on delete cascade,
  business_name text not null,
  slug text not null unique,
  category_id uuid not null references public.categories (id) on delete restrict,
  short_description text,
  description text,
  phone text,
  alternate_phone text,
  email text,
  website text,
  address text,
  area text,
  city text not null,
  state text,
  country text not null default 'India',
  postal_code text,
  latitude double precision,
  longitude double precision,
  logo_url text,
  cover_image_url text,
  status text not null default 'pending'
    check (status in ('draft', 'pending', 'approved', 'rejected')),
  featured boolean not null default false,
  verified boolean not null default false,
  rating numeric(2, 1) not null default 0 check (rating between 0 and 5),
  review_count integer not null default 0 check (review_count >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint businesses_slug_format check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  constraint businesses_coordinates_pair check (
    (latitude is null and longitude is null)
    or (latitude is not null and longitude is not null)
  ),
  constraint businesses_latitude_range check (latitude is null or latitude between -90 and 90),
  constraint businesses_longitude_range check (longitude is null or longitude between -180 and 180)
);

create table public.business_images (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  image_url text not null,
  image_type text not null check (image_type in ('logo', 'cover', 'gallery')),
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table public.business_hours (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  day_of_week smallint not null check (day_of_week between 0 and 6),
  is_open boolean not null default true,
  opening_time time,
  closing_time time,
  created_at timestamptz not null default now(),
  constraint business_hours_valid_times check (
    (is_open and opening_time is not null and closing_time is not null)
    or (not is_open and opening_time is null and closing_time is null)
  ),
  constraint business_hours_one_row_per_day unique (business_id, day_of_week)
);

create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  rating smallint not null check (rating between 1 and 5),
  review text not null,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint reviews_one_per_user_per_business unique (business_id, user_id)
);

create table public.favorites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  business_id uuid not null references public.businesses (id) on delete cascade,
  created_at timestamptz not null default now(),
  constraint favorites_one_per_user_per_business unique (user_id, business_id)
);

create index businesses_owner_id_idx on public.businesses (owner_id);
create index businesses_category_id_idx on public.businesses (category_id);
create index businesses_public_search_idx on public.businesses (status, city, category_id);
create index business_images_business_id_idx on public.business_images (business_id, sort_order);
create index business_hours_business_id_idx on public.business_hours (business_id, day_of_week);
create index reviews_business_status_idx on public.reviews (business_id, status);
create index favorites_user_id_idx on public.favorites (user_id);

create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

create trigger categories_set_updated_at
before update on public.categories
for each row execute function public.set_updated_at();

create trigger businesses_set_updated_at
before update on public.businesses
for each row execute function public.set_updated_at();

create trigger reviews_set_updated_at
before update on public.reviews
for each row execute function public.set_updated_at();

create function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, email)
  values (
    new.id,
    coalesce(
      nullif(new.raw_user_meta_data ->> 'full_name', ''),
      nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
      'Neighbour'
    ),
    new.email
  )
  on conflict (id) do update
    set email = excluded.email,
        full_name = case
          when public.profiles.full_name = '' then excluded.full_name
          else public.profiles.full_name
        end;
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_auth_user();

create function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles
    where id = (select auth.uid())
      and role = 'admin'
  );
$$;

create function public.can_view_business(target_business_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.businesses
    where id = target_business_id
      and (
        status = 'approved'
        or owner_id = (select auth.uid())
        or public.is_admin()
      )
  );
$$;

create function public.can_manage_business(target_business_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.businesses
    where id = target_business_id
      and (owner_id = (select auth.uid()) or public.is_admin())
  );
$$;

create function public.protect_profile_role()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.id is distinct from old.id then
    raise exception 'A profile cannot be moved to another auth user';
  end if;
  if new.role is distinct from old.role
     and (select auth.uid()) is not null
     and not public.is_admin() then
    raise exception 'Only an admin can change a profile role';
  end if;
  return new;
end;
$$;

create trigger profiles_protect_role
before update on public.profiles
for each row execute function public.protect_profile_role();

create function public.protect_business_fields()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if public.is_admin() then
    return new;
  end if;

  if tg_op = 'INSERT' then
    if (select auth.uid()) is null or new.owner_id <> (select auth.uid()) then
      raise exception 'Businesses must be created for the signed-in owner';
    end if;
    new.status := 'pending';
    new.featured := false;
    new.verified := false;
    new.rating := 0;
    new.review_count := 0;
    return new;
  end if;

  if new.owner_id is distinct from old.owner_id
     or new.status is distinct from old.status
     or new.featured is distinct from old.featured
     or new.verified is distinct from old.verified
     or new.rating is distinct from old.rating
     or new.review_count is distinct from old.review_count then
    raise exception 'Only an admin can change business ownership, status, featured, verified, or rating fields';
  end if;
  return new;
end;
$$;

create trigger businesses_protect_fields
before insert or update on public.businesses
for each row execute function public.protect_business_fields();

create function public.protect_review_fields()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if public.is_admin() then
    return new;
  end if;

  if tg_op = 'INSERT' then
    if (select auth.uid()) is null or new.user_id <> (select auth.uid()) then
      raise exception 'Reviews must be created for the signed-in user';
    end if;
    new.status := 'pending';
    return new;
  end if;

  if new.user_id is distinct from old.user_id
     or new.business_id is distinct from old.business_id
     or new.status is distinct from old.status then
    raise exception 'Only an admin can change review ownership, business, or status';
  end if;
  return new;
end;
$$;

create trigger reviews_protect_fields
before insert or update on public.reviews
for each row execute function public.protect_review_fields();

alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.businesses enable row level security;
alter table public.business_images enable row level security;
alter table public.business_hours enable row level security;
alter table public.reviews enable row level security;
alter table public.favorites enable row level security;

create policy "Profiles are readable by their owner"
on public.profiles for select to authenticated
using (id = (select auth.uid()) or public.is_admin());

create policy "Users update their own profile"
on public.profiles for update to authenticated
using (id = (select auth.uid()) or public.is_admin())
with check (id = (select auth.uid()) or public.is_admin());

create policy "Active categories are public"
on public.categories for select to anon, authenticated
using (status = 'active' or public.is_admin());

create policy "Admins manage categories"
on public.categories for all to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy "Approved businesses are public"
on public.businesses for select to anon, authenticated
using (
  status = 'approved'
  or owner_id = (select auth.uid())
  or public.is_admin()
);

create policy "Owners and admins create businesses"
on public.businesses for insert to authenticated
with check (owner_id = (select auth.uid()) or public.is_admin());

create policy "Owners and admins update businesses"
on public.businesses for update to authenticated
using (owner_id = (select auth.uid()) or public.is_admin())
with check (owner_id = (select auth.uid()) or public.is_admin());

create policy "Owners and admins delete businesses"
on public.businesses for delete to authenticated
using (owner_id = (select auth.uid()) or public.is_admin());

create policy "Visible business images are public"
on public.business_images for select to anon, authenticated
using (public.can_view_business(business_id));

create policy "Owners and admins manage business images"
on public.business_images for all to authenticated
using (public.can_manage_business(business_id))
with check (public.can_manage_business(business_id));

create policy "Visible business hours are public"
on public.business_hours for select to anon, authenticated
using (public.can_view_business(business_id));

create policy "Owners and admins manage business hours"
on public.business_hours for all to authenticated
using (public.can_manage_business(business_id))
with check (public.can_manage_business(business_id));

create policy "Approved reviews are public"
on public.reviews for select to anon, authenticated
using (
  (status = 'approved' and public.can_view_business(business_id))
  or user_id = (select auth.uid())
  or public.is_admin()
);

create policy "Signed-in users write their own reviews"
on public.reviews for insert to authenticated
with check (
  user_id = (select auth.uid())
  and status = 'pending'
  and exists (
    select 1
    from public.businesses
    where id = business_id and status = 'approved'
  )
);

create policy "Users update their own reviews"
on public.reviews for update to authenticated
using (user_id = (select auth.uid()) or public.is_admin())
with check (user_id = (select auth.uid()) or public.is_admin());

create policy "Users delete their own reviews"
on public.reviews for delete to authenticated
using (user_id = (select auth.uid()) or public.is_admin());

create policy "Users manage their own favorites"
on public.favorites for all to authenticated
using (user_id = (select auth.uid()))
with check (
  user_id = (select auth.uid())
  and public.can_view_business(business_id)
);

grant select, update on public.profiles to authenticated;
grant select, insert, update, delete on public.categories to authenticated;
grant select on public.categories, public.businesses, public.business_images,
  public.business_hours, public.reviews to anon;
grant select, insert, update, delete on public.businesses, public.business_images,
  public.business_hours, public.reviews, public.favorites to authenticated;

insert into public.categories (name, slug, description, icon)
values
  ('Restaurant', 'restaurant', 'Restaurants and places to eat.', 'utensils'),
  ('Hotel', 'hotel', 'Hotels and places to stay.', 'bed'),
  ('Hospital', 'hospital', 'Hospitals and healthcare providers.', 'heart-pulse'),
  ('Salon', 'salon', 'Hair salons and personal care.', 'scissors'),
  ('IT Company', 'it-company', 'Technology and digital service providers.', 'laptop'),
  ('School', 'school', 'Schools and educational institutions.', 'graduation-cap'),
  ('Gym', 'gym', 'Gyms and fitness studios.', 'dumbbell'),
  ('Lawyer', 'lawyer', 'Legal professionals and law firms.', 'scale'),
  ('Coffee & tea', 'coffee-tea', 'Coffee shops, cafes, and tea houses.', 'coffee'),
  ('Beauty & wellness', 'beauty-wellness', 'Beauty, wellness, and self-care services.', 'sparkles'),
  ('Home services', 'home-services', 'Local maintenance and home services.', 'house'),
  ('Shopping', 'shopping', 'Shops, makers, and local retailers.', 'shopping-bag')
on conflict (slug) do nothing;
