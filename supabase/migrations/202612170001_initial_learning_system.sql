create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text not null unique,
  full_name text not null,
  role text not null default 'student' check (role in ('student', 'teacher', 'admin')),
  grade text not null default '',
  section text not null default '',
  status text not null default 'active' check (status in ('active', 'suspended')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_username_format check (username ~ '^[a-z0-9._-]{3,30}$')
);

create table if not exists public.course_units (
  id text primary key,
  title text not null,
  description text not null,
  position integer not null unique check (position > 0),
  published boolean not null default true
);

create table if not exists public.lessons (
  id text primary key,
  unit_id text not null references public.course_units (id) on delete cascade,
  title text not null,
  activity_type text not null check (activity_type in ('discover', 'learn', 'read', 'write', 'match', 'practice', 'review', 'build', 'challenge', 'culture', 'mastery', 'assessment')),
  duration_minutes integer not null check (duration_minutes between 1 and 60),
  description text not null,
  position integer not null check (position > 0),
  published boolean not null default true,
  unique (unit_id, position)
);

create table if not exists public.lesson_progress (
  user_id uuid not null references public.profiles (id) on delete cascade,
  lesson_id text not null references public.lessons (id) on delete cascade,
  completed_at timestamptz,
  best_score integer not null default 0 check (best_score between 0 and 100),
  attempts integer not null default 0 check (attempts >= 0),
  updated_at timestamptz not null default now(),
  primary key (user_id, lesson_id)
);

create table if not exists public.activity_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  lesson_id text not null references public.lessons (id) on delete cascade,
  activity_type text not null,
  score integer not null check (score between 0 and 100),
  correct_answers integer not null check (correct_answers >= 0),
  total_questions integer not null check (total_questions > 0),
  duration_seconds integer not null default 0 check (duration_seconds >= 0),
  created_at timestamptz not null default now(),
  check (correct_answers <= total_questions)
);

create index if not exists lesson_progress_user_updated_idx
  on public.lesson_progress (user_id, updated_at desc);
create index if not exists activity_attempts_user_created_idx
  on public.activity_attempts (user_id, created_at desc);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles
    where id = (select auth.uid())
      and role = 'admin'
      and status = 'active'
  );
$$;

create or replace function public.teacher_can_view_student(p_student_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles teacher
    join public.profiles student on student.id = p_student_id
    where teacher.id = (select auth.uid())
      and teacher.role = 'teacher'
      and teacher.status = 'active'
      and student.role = 'student'
      and student.status = 'active'
      and teacher.section <> ''
      and lower(teacher.section) = lower(student.section)
      and (teacher.grade = '' or lower(teacher.grade) = lower(student.grade))
  );
$$;

create or replace function public.create_profile_for_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  requested_username text;
  requested_name text;
begin
  requested_username := lower(coalesce(new.raw_user_meta_data ->> 'username', split_part(new.email, '@', 1)));
  requested_name := coalesce(nullif(new.raw_user_meta_data ->> 'full_name', ''), requested_username);

  insert into public.profiles (id, username, full_name, role)
  values (new.id, requested_username, requested_name, 'student')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_profile on auth.users;
create trigger on_auth_user_created_profile
  after insert on auth.users
  for each row execute procedure public.create_profile_for_new_auth_user();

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
begin
  if current_user_id is null then
    raise exception 'Authentication required';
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
  values (current_user_id, p_lesson_id, now(), p_score, 1, now())
  on conflict (user_id, lesson_id) do update
  set completed_at = coalesce(public.lesson_progress.completed_at, excluded.completed_at),
      best_score = greatest(public.lesson_progress.best_score, excluded.best_score),
      attempts = public.lesson_progress.attempts + 1,
      updated_at = now()
  returning * into saved_progress;

  return saved_progress;
end;
$$;

alter table public.profiles enable row level security;
alter table public.course_units enable row level security;
alter table public.lessons enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.activity_attempts enable row level security;

drop policy if exists "Users read own profile and admins read all profiles" on public.profiles;
drop policy if exists "Users read own and assigned profiles" on public.profiles;
create policy "Users read own and assigned profiles"
  on public.profiles for select to authenticated
  using (
    id = (select auth.uid())
    or (select public.is_admin())
    or (select public.teacher_can_view_student(id))
  );

drop policy if exists "Users update own display name" on public.profiles;
create policy "Users update own display name"
  on public.profiles for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

revoke update on public.profiles from authenticated;
grant update (full_name) on public.profiles to authenticated;

drop policy if exists "Anyone reads published units" on public.course_units;
create policy "Anyone reads published units"
  on public.course_units for select to anon, authenticated
  using (published or (select public.is_admin()));

drop policy if exists "Anyone reads published lessons" on public.lessons;
create policy "Anyone reads published lessons"
  on public.lessons for select to anon, authenticated
  using (
    (published and exists (
      select 1 from public.course_units
      where course_units.id = lessons.unit_id and course_units.published
    ))
    or (select public.is_admin())
  );

drop policy if exists "Users and admins read lesson progress" on public.lesson_progress;
drop policy if exists "Users and assigned teachers read lesson progress" on public.lesson_progress;
create policy "Users and admins read lesson progress"
  on public.lesson_progress for select to authenticated
  using (
    user_id = (select auth.uid())
    or (select public.is_admin())
    or (select public.teacher_can_view_student(user_id))
  );

drop policy if exists "Users and admins read activity attempts" on public.activity_attempts;
drop policy if exists "Users and assigned teachers read activity attempts" on public.activity_attempts;
create policy "Users and admins read activity attempts"
  on public.activity_attempts for select to authenticated
  using (
    user_id = (select auth.uid())
    or (select public.is_admin())
    or (select public.teacher_can_view_student(user_id))
  );

revoke insert, update, delete on public.lesson_progress from anon, authenticated;
revoke insert, update, delete on public.activity_attempts from anon, authenticated;
revoke all on function public.record_lesson_attempt(text, text, integer, integer, integer, integer) from public, anon;
revoke all on function public.is_admin() from public;
revoke all on function public.teacher_can_view_student(uuid) from public, anon;
grant select on public.profiles, public.course_units, public.lessons,
  public.lesson_progress, public.activity_attempts to authenticated;
grant select on public.course_units, public.lessons to anon;
grant execute on function public.record_lesson_attempt(text, text, integer, integer, integer, integer) to authenticated;
grant execute on function public.is_admin() to anon, authenticated;
grant execute on function public.teacher_can_view_student(uuid) to authenticated;

insert into public.course_units (id, title, description, position) values
  ('foundations', 'Pundasyon', 'Meet the script, vowel characters, and your first syllables.', 1),
  ('consonants', 'Mga Katinig', 'Learn consonant sounds and tell their characters apart.', 2),
  ('kudlit', 'Kudlit at Tunog', 'Use the kudlit to change the vowel sound of a consonant.', 3),
  ('reading', 'Pagbasa ng mga Salita', 'Blend syllables and start reading familiar Filipino words.', 4),
  ('expression', 'Pagsulat at Pagpapahayag', 'Move from character practice to words and phrases.', 5),
  ('culture', 'Baybayin at Kultura', 'Explore the script’s history and how it is used today.', 6)
on conflict (id) do update set
  title = excluded.title,
  description = excluded.description,
  position = excluded.position,
  published = true;

insert into public.lessons (id, unit_id, title, activity_type, duration_minutes, description, position) values
  ('how-baybayin-works', 'foundations', 'How Baybayin works', 'discover', 3, 'See how a consonant character carries an “a” sound by default.', 1),
  ('vowel-characters', 'foundations', 'The three vowel characters', 'learn', 4, 'Recognize a, i/e, and u/o in the traditional script.', 2),
  ('ta-sound', 'foundations', 'Meet ᜆ · the “ta” sound', 'read', 4, 'Recognize its sound and shape, then practice writing it.', 3),
  ('first-syllables', 'foundations', 'Build your first syllables', 'match', 3, 'Pair consonant sounds with their vowel marks.', 4),
  ('first-sounds-checkpoint', 'foundations', 'Checkpoint: first sounds', 'review', 4, 'Mix character recognition, matching, and short reading.', 5),
  ('ba-sound', 'consonants', 'Meet ᜊ · the “ba” sound', 'learn', 3, 'Connect the character ᜊ with its sound.', 1),
  ('ka-sound', 'consonants', 'Meet ᜃ · the “ka” sound', 'learn', 3, 'Recognize and distinguish the ka character.', 2),
  ('da-sound', 'consonants', 'Meet ᜇ · the “da” sound', 'match', 3, 'Match the character to its sound in a quick round.', 3),
  ('nga-sound', 'consonants', 'Meet ᜅ · the “nga” sound', 'read', 4, 'Read nga in simple syllable combinations.', 4),
  ('consonant-checkpoint', 'consonants', 'Checkpoint: consonant set', 'review', 4, 'Recall the consonants you have learned so far.', 5),
  ('kudlit-upper', 'kudlit', 'Kudlit above: i/e', 'learn', 3, 'See how an upper mark changes the default vowel.', 1),
  ('kudlit-lower', 'kudlit', 'Kudlit below: u/o', 'learn', 3, 'Compare the lower mark with the unmarked form.', 2),
  ('place-the-kudlit', 'kudlit', 'Place the kudlit', 'practice', 4, 'Choose the right mark for the sound you need.', 3),
  ('marked-syllables', 'kudlit', 'Read marked syllables', 'read', 4, 'Read syllables with different vowel sounds.', 4),
  ('vowel-checkpoint', 'kudlit', 'Checkpoint: vowel sounds', 'review', 4, 'Review a, i/e, and u/o across familiar characters.', 5),
  ('blend-syllables', 'reading', 'Blend two syllables', 'build', 3, 'Join familiar sounds to read short combinations.', 1),
  ('first-word', 'reading', 'Read your first word', 'read', 4, 'Break a familiar word into Baybayin syllables.', 2),
  ('words-with-kudlit', 'reading', 'Words with kudlit', 'read', 4, 'Use vowel marks to decode everyday words.', 3),
  ('build-a-word', 'reading', 'Build a word from sounds', 'match', 4, 'Put syllables in order to form a complete word.', 4),
  ('word-reading-checkpoint', 'reading', 'Checkpoint: word reading', 'review', 5, 'Read and build words using the characters you know.', 5),
  ('plan-sounds', 'expression', 'Plan the sounds first', 'learn', 3, 'Break a word into sounds before writing it.', 1),
  ('write-word-from-memory', 'expression', 'Write a word without a guide', 'write', 4, 'Practice writing a known word from memory.', 2),
  ('read-short-phrase', 'expression', 'Read a short phrase', 'read', 4, 'Follow the syllables in a simple phrase.', 3),
  ('write-a-phrase', 'expression', 'Write a phrase', 'write', 5, 'Combine familiar characters to express an idea.', 4),
  ('sentence-challenge', 'expression', 'Sentence challenge', 'challenge', 5, 'Read and compose a short sentence.', 5),
  ('pamudpod', 'culture', 'The pamudpod: cancel the vowel', 'discover', 4, 'See how a virama mark represents a final consonant.', 1),
  ('baybayin-through-time', 'culture', 'Baybayin through time', 'culture', 4, 'Learn about the script’s history and modern use.', 2),
  ('read-short-passage', 'culture', 'Read a short passage', 'read', 5, 'Use context and syllables to read connected text.', 3),
  ('decode-mixed-text', 'culture', 'Decode mixed text', 'practice', 5, 'Bring characters, kudlit, and word reading together.', 4),
  ('final-review', 'culture', 'Final review: read, build, write', 'mastery', 6, 'Review the full path with varied activities.', 5)
on conflict (id) do update set
  unit_id = excluded.unit_id,
  title = excluded.title,
  activity_type = excluded.activity_type,
  duration_minutes = excluded.duration_minutes,
  description = excluded.description,
  position = excluded.position,
  published = true;
