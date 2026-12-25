create table public.subjects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  name text not null check (char_length(name) between 1 and 60),
  color text not null default '#2457D6' check (color ~ '^#[0-9a-fA-F]{6}$'),
  unique (user_id, name), unique (id, user_id)
);
create table public.activities (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  subject_id uuid not null,
  topic text not null default '' check (char_length(topic) <= 120),
  day date not null,
  start_time time,
  planned_min int not null check (planned_min between 1 and 1440),
  done_min int not null default 0 check (done_min between 0 and 1440),
  status text not null default 'pendente' check (status in ('pendente','andamento','concluida','nao_realizada')),
  foreign key (subject_id, user_id) references public.subjects (id, user_id)
);
create index on public.activities (user_id, day);
alter table public.subjects enable row level security;
alter table public.activities enable row level security;
create policy "dono" on public.subjects for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "dono" on public.activities for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
grant select, insert, update, delete on public.subjects, public.activities to authenticated;
