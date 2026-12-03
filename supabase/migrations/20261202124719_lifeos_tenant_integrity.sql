-- Impede referências cruzadas entre registros pertencentes a usuários diferentes.

alter table public.projects
  add constraint projects_id_user_id_key unique (id, user_id);

alter table public.habits
  add constraint habits_id_user_id_key unique (id, user_id);

alter table public.tasks
  drop constraint if exists tasks_project_id_fkey;

alter table public.tasks
  add constraint tasks_project_owner_fkey
  foreign key (project_id, user_id)
  references public.projects (id, user_id)
  on delete set null (project_id);

alter table public.habit_logs
  drop constraint if exists habit_logs_habit_id_fkey;

alter table public.habit_logs
  add constraint habit_logs_habit_owner_fkey
  foreign key (habit_id, user_id)
  references public.habits (id, user_id)
  on delete cascade;
