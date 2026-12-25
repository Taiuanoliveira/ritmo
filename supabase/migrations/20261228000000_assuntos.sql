create table public.topics (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  subject_id uuid not null,
  parent_id uuid,
  name text not null check (char_length(name) between 1 and 120),
  unique (id, user_id, subject_id),
  foreign key (subject_id, user_id) references public.subjects (id, user_id) on delete cascade,
  foreign key (parent_id, user_id, subject_id) references public.topics (id, user_id, subject_id) on delete cascade
);
alter table public.topics enable row level security;
create policy "dono" on public.topics for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
grant select, insert, update, delete on public.topics to authenticated;
