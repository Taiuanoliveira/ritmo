alter table public.profiles add column suspended_reason text;
alter table public.payments add column fee_cents int not null default 0;
create table public.expenses (
  id uuid primary key default gen_random_uuid(),
  day date not null,
  category text not null check (category in ('despesa','imposto')),
  description text not null check (char_length(description) between 1 and 120),
  amount_cents int not null check (amount_cents > 0),
  voided boolean not null default false
);
create table public.admin_logs (
  id bigint generated always as identity primary key,
  admin_id uuid, target uuid, action text not null,
  created_at timestamptz not null default now()
);
alter table public.expenses enable row level security;
alter table public.admin_logs enable row level security;
create policy "admin" on public.expenses for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin le" on public.admin_logs for select to authenticated using (public.is_admin());
grant select, insert, update on public.expenses to authenticated;
grant select on public.admin_logs to authenticated;

create function public.suspend(target_user uuid, reason text) returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'sem permissao'; end if;
  update public.profiles set suspended_reason = nullif(trim(reason), '') where id = target_user and role <> 'admin';
  if not found then raise exception 'conta invalida'; end if;
  insert into public.admin_logs (admin_id, target, action)
  values (auth.uid(), target_user, coalesce('suspendeu: ' || nullif(trim(reason), ''), 'reativou'));
end $$;
create or replace function public.set_plan(target uuid, new_plan text) returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'sem permissao'; end if;
  update public.profiles set plan = new_plan where id = target;
  insert into public.admin_logs (admin_id, target, action) values (auth.uid(), target, 'plano manual: ' || new_plan);
end $$;

-- conta suspensa não acessa os dados nem pela API
create function public.is_active() returns boolean language sql stable security definer set search_path = '' as
$$ select not exists (select 1 from public.profiles where id = auth.uid() and suspended_reason is not null) $$;
do $$ declare t text; begin
  foreach t in array array['subjects','activities','schedules','goals','topics'] loop
    execute format('create policy "nao suspenso" on public.%I as restrictive for all to authenticated using (public.is_active()) with check (public.is_active())', t);
  end loop;
end $$;
