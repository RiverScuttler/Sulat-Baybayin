create or replace function public.record_lesson_attempt(
  p_lesson_id text,
  p_activity_type text,
  p_score integer,
  p_correct_answers integer,
  p_total_questions integer,
  p_duration_seconds integer default 0
)
returns public.lesson_progress
language plpgsql
security definer
set search_path = ''
as $$
declare
  saved_progress public.lesson_progress;
  current_user_id uuid := (select auth.uid());
  current_user_status text;
begin
  if current_user_id is null then
    raise exception 'Authentication required';
  end if;

  select profile.status
  into current_user_status
  from public.profiles profile
  where profile.id = current_user_id
  for share;

  if not found then
    raise exception 'Account profile not found';
  end if;
  if current_user_status is distinct from 'active' then
    raise exception 'Account is suspended';
  end if;

  if p_total_questions < 1 or p_correct_answers < 0 or p_correct_answers > p_total_questions then
    raise exception 'Invalid answer counts';
  end if;
  if p_score < 0 or p_score > 100 or p_duration_seconds < 0 then
    raise exception 'Invalid score or duration';
  end if;
  if p_score <> round(p_correct_answers::numeric / p_total_questions * 100)::integer then
    raise exception 'Score does not match the answer count';
  end if;
  if p_activity_type <> 'assessment' or not exists (
    select 1 from public.lessons where id = p_lesson_id and published
  ) then
    raise exception 'Lesson not found';
  end if;
  if exists (
    select 1
    from public.lessons current_lesson
    join public.course_units current_unit on current_unit.id = current_lesson.unit_id
    join lateral (
      select previous_lesson.id
      from public.lessons previous_lesson
      join public.course_units previous_unit on previous_unit.id = previous_lesson.unit_id
      where previous_lesson.published
        and previous_unit.published
        and (previous_unit.position, previous_lesson.position) < (current_unit.position, current_lesson.position)
      order by previous_unit.position desc, previous_lesson.position desc
      limit 1
    ) previous on true
    where current_lesson.id = p_lesson_id
      and not exists (
        select 1 from public.lesson_progress progress
        where progress.user_id = current_user_id
          and progress.lesson_id = previous.id
          and progress.completed_at is not null
      )
  ) then
    raise exception 'Complete the previous lesson first';
  end if;

  insert into public.activity_attempts (
    user_id, lesson_id, activity_type, score, correct_answers, total_questions, duration_seconds
  ) values (
    current_user_id, p_lesson_id, p_activity_type, p_score, p_correct_answers, p_total_questions, p_duration_seconds
  );

  insert into public.lesson_progress (user_id, lesson_id, completed_at, best_score, attempts, updated_at)
  values (current_user_id, p_lesson_id, null, p_score, 1, now())
  on conflict (user_id, lesson_id) do update
  set best_score = greatest(public.lesson_progress.best_score, excluded.best_score),
      attempts = public.lesson_progress.attempts + 1,
      updated_at = now()
  returning * into saved_progress;

  return saved_progress;
end;
$$;

create or replace function public.complete_lesson(p_lesson_id text)
returns public.lesson_progress
language plpgsql
security definer
set search_path = ''
as $$
declare
  saved_progress public.lesson_progress;
  current_user_id uuid := (select auth.uid());
  current_user_status text;
begin
  if current_user_id is null then
    raise exception 'Authentication required';
  end if;

  select profile.status
  into current_user_status
  from public.profiles profile
  where profile.id = current_user_id
  for share;

  if not found then
    raise exception 'Account profile not found';
  end if;
  if current_user_status is distinct from 'active' then
    raise exception 'Account is suspended';
  end if;
  if not exists (
    select 1 from public.lessons where id = p_lesson_id and published
  ) then
    raise exception 'Lesson not found';
  end if;
  if not exists (
    select 1
    from public.activity_attempts attempt
    where attempt.user_id = current_user_id
      and attempt.lesson_id = p_lesson_id
      and attempt.activity_type = 'assessment'
  ) then
    raise exception 'Complete the lesson assessment before finishing the lesson';
  end if;
  if exists (
    select 1
    from public.lessons current_lesson
    join public.course_units current_unit on current_unit.id = current_lesson.unit_id
    join lateral (
      select previous_lesson.id
      from public.lessons previous_lesson
      join public.course_units previous_unit on previous_unit.id = previous_lesson.unit_id
      where previous_lesson.published
        and previous_unit.published
        and (previous_unit.position, previous_lesson.position) < (current_unit.position, current_lesson.position)
      order by previous_unit.position desc, previous_lesson.position desc
      limit 1
    ) previous on true
    where current_lesson.id = p_lesson_id
      and not exists (
        select 1 from public.lesson_progress progress
        where progress.user_id = current_user_id
          and progress.lesson_id = previous.id
          and progress.completed_at is not null
      )
  ) then
    raise exception 'Complete the previous lesson first';
  end if;

  insert into public.lesson_progress (user_id, lesson_id, completed_at, best_score, attempts, updated_at)
  values (current_user_id, p_lesson_id, now(), 0, 0, now())
  on conflict (user_id, lesson_id) do update
  set completed_at = coalesce(public.lesson_progress.completed_at, excluded.completed_at),
      updated_at = now()
  returning * into saved_progress;

  return saved_progress;
end;
$$;

revoke all on function public.complete_lesson(text) from public, anon;
grant execute on function public.complete_lesson(text) to authenticated;
