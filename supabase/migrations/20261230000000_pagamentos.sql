alter table public.profiles add column plus_until timestamptz;
create table public.payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users on delete set null,
  months int not null check (months in (1,3,12)),
  full_cents int not null,
  amount_cents int not null check (amount_cents > 0),
  campaign text,
  status text not null default 'pending',
  mp_id text,
  approved_at timestamptz,
  created_at timestamptz not null default now()
);
create table public.payment_events (
  id bigint generated always as identity primary key,
  payment_id uuid not null references public.payments,
  mp_id text not null, status text not null, paid_cents int not null,
  created_at timestamptz not null default now()
);
alter table public.payments enable row level security;
alter table public.payment_events enable row level security;
create policy "ler proprio ou admin" on public.payments for select to authenticated using (user_id = auth.uid() or public.is_admin());
grant select on public.payments to authenticated;
grant select, insert, update on public.payments to service_role;

-- Recalcula o acesso a partir dos pagamentos aprovados: repetir o aviso não soma tempo
create function public.apply_payment(pid uuid, mp text, new_status text, paid int) returns void
language plpgsql security definer set search_path = '' as $$
declare p public.payments; r record; until_at timestamptz;
begin
  select * into p from public.payments where id = pid for update;
  if not found then return; end if;
  insert into public.payment_events (payment_id, mp_id, status, paid_cents) values (pid, mp, new_status, paid);
  if p.status = 'approved' and p.mp_id <> mp then return; end if;
  if new_status = 'approved' and paid < p.amount_cents then new_status := 'valor_divergente'; end if;
  update public.payments set status = new_status, mp_id = mp,
    approved_at = case when new_status = 'approved' then coalesce(approved_at, now()) else approved_at end where id = pid;
  for r in select months, approved_at from public.payments where user_id = p.user_id and status = 'approved' order by approved_at loop
    until_at := greatest(coalesce(until_at, r.approved_at), r.approved_at) + make_interval(months => r.months);
  end loop;
  update public.profiles set plus_until = until_at where id = p.user_id;
end $$;
revoke all on function public.apply_payment(uuid, text, text, int) from public, anon, authenticated;
grant execute on function public.apply_payment(uuid, text, text, int) to service_role;

create or replace function public.check_schedule_limit() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if not new.archived and (tg_op = 'INSERT' or old.archived)
    and not exists (select 1 from public.profiles where id = new.user_id and (plan = 'plus' or plus_until > now()))
    and (select count(*) from public.schedules where user_id = new.user_id and not archived and id <> new.id)
        >= (select free_schedules from public.settings where id = 1)
  then raise exception 'LIMITE_FREE'; end if;
  return new;
end $$;
