create table public.schedules (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  name text not null check (char_length(name) between 1 and 80),
  start_date date not null,
  end_date date not null check (end_date >= start_date),
  archived boolean not null default false,
  unique (id, user_id)
);
alter table public.activities add column schedule_id uuid,
  add foreign key (schedule_id, user_id) references public.schedules (id, user_id) on delete set null (schedule_id);
create table public.goals (
  user_id uuid primary key default auth.uid() references auth.users on delete cascade,
  daily_min int not null check (daily_min between 0 and 1440),
  weekly_min int not null check (weekly_min between 0 and 10080)
);
alter table public.schedules enable row level security;
alter table public.goals enable row level security;
create policy "dono" on public.schedules for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "dono" on public.goals for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
grant select, insert, update, delete on public.schedules, public.goals to authenticated;
