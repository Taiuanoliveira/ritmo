create table public.partners (
  id uuid primary key default gen_random_uuid(),
  name text not null, email text not null,
  code text not null unique check (code ~ '^[A-Z0-9]{3,20}$'),
  percent numeric(5,2) not null check (percent between 0 and 100),
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create table public.coupons (
  code text primary key check (code ~ '^[A-Z0-9]{3,20}$'),
  kind text not null check (kind in ('percent','fixed')),
  value numeric(10,2) not null check (value > 0),
  start_date date not null, end_date date not null check (end_date >= start_date),
  max_uses int check (max_uses > 0), per_user int check (per_user > 0),
  periods int[] not null check (cardinality(periods) > 0),
  stack boolean not null default false,
  active boolean not null default true,
  partner_id uuid references public.partners
);
alter table public.profiles add column partner_id uuid references public.partners;
alter table public.payments add column coupon text, add column partner_id uuid references public.partners;
create table public.commissions (
  id uuid primary key default gen_random_uuid(),
  partner_id uuid not null references public.partners,
  payment_id uuid not null references public.payments,
  amount_cents int not null,
  status text not null default 'pendente' check (status in ('pendente','aprovada','paga','estornada')),
  paid_at date, reference text,
  adjustment boolean not null default false,
  created_at timestamptz not null default now(),
  unique (payment_id, adjustment)
);
alter table public.partners enable row level security;
alter table public.coupons enable row level security;
alter table public.commissions enable row level security;
create policy "admin" on public.partners for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin" on public.coupons for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin" on public.commissions for all to authenticated using (public.is_admin()) with check (public.is_admin());
grant select, insert, update on public.partners, public.coupons to authenticated;
grant select, update on public.commissions to authenticated;
grant select on public.partners, public.coupons, public.profiles to service_role;
grant update (partner_id) on public.profiles to service_role;

-- Comissão nasce só com pagamento aprovado, por 12 meses; reembolso gera ajuste, sem apagar nada
create function public.commission_on_payment() returns trigger language plpgsql security definer set search_path = '' as $$
declare first_paid timestamptz; pct numeric;
begin
  if new.status = 'approved' and new.partner_id is not null then
    select min(approved_at) into first_paid from public.payments where user_id = new.user_id and partner_id = new.partner_id and approved_at is not null;
    select percent into pct from public.partners where id = new.partner_id;
    if new.approved_at <= coalesce(first_paid, new.approved_at) + interval '12 months' then
      insert into public.commissions (partner_id, payment_id, amount_cents)
      values (new.partner_id, new.id, round(new.amount_cents * pct / 100)) on conflict do nothing;
    end if;
  elsif old.status = 'approved' and new.status in ('refunded','charged_back','cancelled') then
    insert into public.commissions (partner_id, payment_id, amount_cents, status, adjustment)
    select partner_id, payment_id, -amount_cents, 'aprovada', true from public.commissions
    where payment_id = new.id and not adjustment and status = 'paga' on conflict do nothing;
    update public.commissions set status = 'estornada' where payment_id = new.id and not adjustment and status <> 'paga';
  end if;
  return new;
end $$;
create trigger payment_commission after update of status on public.payments for each row execute function public.commission_on_payment();
