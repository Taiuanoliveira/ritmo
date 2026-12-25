alter table public.profiles add column plan text not null default 'free' check (plan in ('free','plus'));
create table public.settings (
  id int primary key default 1 check (id = 1),
  monthly_cents int not null default 1000 check (monthly_cents > 0),
  quarter_off numeric(7,4) not null default 10 check (quarter_off between 0 and 100),
  year_off numeric(7,4) not null default 33.4167 check (year_off between 0 and 100),
  free_schedules int not null default 1 check (free_schedules >= 0),
  free_history_days int not null default 30 check (free_history_days >= 1)
);
insert into public.settings default values;
create table public.campaigns (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 60),
  percent numeric(5,2) not null check (percent > 0 and percent <= 100),
  start_date date not null,
  end_date date not null check (end_date >= start_date),
  periods int[] not null check (cardinality(periods) > 0 and periods <@ array[1,3,12]),
  active boolean not null default true
);
alter table public.settings enable row level security;
alter table public.campaigns enable row level security;
create policy "ler" on public.settings for select using (true);
create policy "admin edita" on public.settings for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "ler ativas" on public.campaigns for select using (active or public.is_admin());
create policy "admin" on public.campaigns for all to authenticated using (public.is_admin()) with check (public.is_admin());
grant select on public.settings, public.campaigns to anon, authenticated;
grant update on public.settings to authenticated;
grant insert, update, delete on public.campaigns to authenticated;

create function public.set_plan(target uuid, new_plan text) returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'sem permissao'; end if;
  update public.profiles set plan = new_plan where id = target;
end $$;

-- limite do plano Free garantido no banco
create function public.check_schedule_limit() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if not new.archived and (tg_op = 'INSERT' or old.archived)
    and (select plan from public.profiles where id = new.user_id) = 'free'
    and (select count(*) from public.schedules where user_id = new.user_id and not archived and id <> new.id)
        >= (select free_schedules from public.settings where id = 1)
  then raise exception 'LIMITE_FREE'; end if;
  return new;
end $$;
create trigger schedule_limit before insert or update on public.schedules for each row execute function public.check_schedule_limit();
