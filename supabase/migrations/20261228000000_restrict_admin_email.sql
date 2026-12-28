create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, email, role)
  values (
    new.id,
    coalesce(
      nullif(new.raw_user_meta_data ->> 'full_name', ''),
      nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
      'Neighbour'
    ),
    new.email,
    case
      when lower(coalesce(new.email, '')) = 'rinku987384@gmail.com' then 'admin'
      else 'user'
    end
  )
  on conflict (id) do update
    set email = excluded.email,
        role = case
          when lower(coalesce(excluded.email, '')) = 'rinku987384@gmail.com' then 'admin'
          else 'user'
        end,
        full_name = case
          when public.profiles.full_name = '' then excluded.full_name
          else public.profiles.full_name
        end;
  return new;
end;
$$;

update public.profiles
set role = 'admin'
where lower(coalesce(email, '')) = 'rinku987384@gmail.com';

update public.profiles
set role = 'user'
where lower(coalesce(email, '')) <> 'rinku987384@gmail.com'
  and role = 'admin';
