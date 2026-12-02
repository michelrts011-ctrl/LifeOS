-- Optimize per-user RLS evaluation and explicitly scope policies to signed-in users.
drop policy if exists "Users manage own habit logs" on public.habit_logs;
create policy "Users manage own habit logs" on public.habit_logs
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users manage own habits" on public.habits;
create policy "Users manage own habits" on public.habits
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users manage own notes" on public.notes;
create policy "Users manage own notes" on public.notes
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile" on public.profiles
  for select to authenticated
  using ((select auth.uid()) = id);

drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile" on public.profiles
  for insert to authenticated
  with check ((select auth.uid()) = id);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile" on public.profiles
  for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

drop policy if exists "Users manage own projects" on public.projects;
create policy "Users manage own projects" on public.projects
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users manage own tasks" on public.tasks;
create policy "Users manage own tasks" on public.tasks
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- The browser client must never access these private tables as anon.
revoke all on table public.profiles, public.projects, public.tasks, public.notes, public.habits, public.habit_logs from anon;
grant select, insert, update, delete on table public.profiles, public.projects, public.tasks, public.notes, public.habits, public.habit_logs to authenticated;

-- Cover the composite foreign keys with matching indexes.
drop index if exists public.tasks_project_idx;
create index if not exists tasks_project_owner_idx on public.tasks (project_id, user_id);
create index if not exists habit_logs_habit_owner_idx on public.habit_logs (habit_id, user_id);
