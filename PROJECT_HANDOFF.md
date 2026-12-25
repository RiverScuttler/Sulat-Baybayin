# Sulat Baybayin — Project Handoff

**Purpose:** Give a new coding assistant enough verified project context to continue development safely.
**Repository root:** `sulat_baybayin_web`
**Handoff prepared:** 2026-12-25
**Verification boundary:** This document is based on the checked-out files and current working-tree state. No live Supabase database, Edge Function deployment, or migration history was queried. Local code must not be treated as proof of production state.

## 1. Project overview and purpose

Sulat Baybayin is a Filipino/English Baybayin learning app. The mobile app is a Flutter shell that loads local HTML screens in a WebView. Supabase provides authentication, profiles, course data, lesson progress, assessment attempts, and administrator account management.

The intended roles are administrator, teacher, and student:

- Administrators create and manage teacher/student accounts.
- Teachers see reporting for students assigned to their grade and section.
- Students use a sequenced learning path, practice, assessments, flashcards, and a profile/settings area.

This is a hybrid app: Flutter owns app startup and the WebView; most screens and app behavior are HTML, CSS, and JavaScript bundled into the app.

## 2. Current project folder structure and important files

Important source folders and files:

```text
assets/web/
  admin/index.html
  feedback/index.html
  freehand/index.html
  home/index.html
  lesson/index.html
  library/index.html
  login/index.html
  profile/index.html
  quiz/index.html
  results/index.html
  splash/index.html
  teacher/index.html
  tracing/index.html
  shared/
    baybayin-app.js
    supabase-client.js
    supabase-config.js
    offline.css
    fa.css
    fonts/
    fa/
lib/main.dart
supabase/
  config.toml
  functions/manage-user/index.ts
  migrations/*.sql
test/widget_test.dart
android/
README.md
pubspec.yaml
pubspec.lock
analysis_options.yaml
```

`build/`, `.dart_tool/`, `.widget_preview/`, and Android Gradle directories are generated/development artifacts, not the primary source of truth. There is no root `package.json` in the inspected project. An iOS folder was not present in the root listing at handoff time.

The root `README.md` contains basic setup and Supabase instructions. It was already modified/staged before this handoff was created; preserve that work.

## 3. Technology stack, frameworks, packages, and dependencies

- Flutter / Dart; `pubspec.yaml` requires Dart `>=3.3.0 <4.0.0`.
- Flutter packages:
  - `supabase_flutter: ^2.18.5`
  - `webview_flutter: ^4.10.0`
  - Dev dependency `flutter_lints: ^4.0.0`
- Web UI: bundled HTML, CSS, and vanilla JavaScript; no front-end package manager manifest is present.
- Backend: Supabase Auth, Postgres, PostgREST, Row Level Security (RLS), and a Deno-based Supabase Edge Function.
- Supabase Edge Function imports `@supabase/supabase-js` v2 from `https://esm.sh`.
- Android Gradle uses Kotlin DSL and Java/Kotlin 17 settings in `android/app/build.gradle.kts`.

The app bundles Inter, Poppins, Noto Sans Tagalog, and Font Awesome assets.

## 4. Flutter and WebView architecture

`lib/main.dart`:

1. Calls `WidgetsFlutterBinding.ensureInitialized()`.
2. Initializes `supabase_flutter` with the Supabase URL and publishable client key.
3. Locks the app to portrait and configures edge-to-edge system UI.
4. Starts `SulatBaybayinApp`, which renders a `MaterialApp`.
5. `WebShell` loads `assets/web/splash/index.html` through `WebViewController.loadFlutterAsset`.
6. JavaScript is unrestricted inside the bundled pages. The navigation delegate permits local-style schemes (`file`, `about`, `data`, `blob`, `flutter-asset`) and prevents other navigation.
7. Android back navigation first attempts WebView history, then exits the app.

Most feature work belongs under `assets/web/`; keep Flutter changes focused on shell/platform behavior unless the task specifically requires otherwise. The WebView is not a remote website; the HTML assets are packaged with the app.

## 5. Frontend structure: HTML, CSS, and JavaScript

Each screen is implemented primarily in its own `assets/web/<screen>/index.html`; screen-specific CSS and JavaScript are often inline in that file. Shared behavior is in:

- `assets/web/shared/baybayin-app.js`: shared translations/language state and common UI helpers, including the connection-required dialog.
- `assets/web/shared/supabase-client.js`: direct REST/Auth requests, token/session storage and refresh, profile lookups, course caching, admin function invocation, teacher data, password changes, assessment submission, and completion RPCs.
- `assets/web/shared/supabase-config.js`: public Supabase URL and publishable client key. Never put a service-role or other secret key here.
- `assets/web/shared/offline.css`: offline-related presentation.

Main screen roles:

- `splash/`: start/entry screen.
- `login/`: online login and saved-session offline continuation.
- `home/`: student dashboard, XP/badges, daily challenge, and learning path.
- `lesson/`: lesson-specific learning activity and next-step routing.
- `freehand/` and `tracing/`: writing practice interfaces.
- `quiz/` and `results/`: assessment/flashcard flows and results.
- `library/`: character reference.
- `profile/`: settings, language, password-change dialog, and logout confirmation.
- `admin/`: administrator account dashboard and account forms.
- `teacher/`: teacher dashboard and student/class reports.
- `feedback/`: feedback screen.

## 6. Supabase project configuration, connection architecture, and authentication flow

### Project identifiers

- Project reference: `ulkveygyyojadpfffqxb`
- Public project URL: `https://ulkveygyyojadpfffqxb.supabase.co`
- The local project reference is also recorded in `supabase/.temp/project-ref`.

Those values are from the checked-out local configuration. They do **not** prove which remote project is currently deployed or whether local and remote schemas/functions are synchronized. The publishable key is configured in local source but is intentionally not reproduced in this document. Never record or expose a service-role key.

### Two distinct Supabase clients/sessions

The Flutter shell initializes `supabase_flutter`, but the bundled HTML client makes its own direct HTTP requests to Supabase Auth, PostgREST, RPC endpoints, and the Edge Function. The HTML client stores its own session in browser `localStorage` under `baybayin_auth_session`, with a cached profile under `baybayin_user`.

**These are separate authentication sessions.** The current code does not bridge the Flutter SDK session into the WebView session or vice versa. A feature using `Supabase.instance.client` should not be assumed to share the browser client's logged-in user.

### Login identity behavior

In `supabase-client.js`, the login identifier is lowercased. If it contains `@`, it is sent to Supabase Auth as an email; otherwise it is converted to:

```text
<username>@accounts.sulat-baybayin.invalid
```

Accordingly, current behavior expects administrators to enter their registered Gmail/email address, while student and teacher users enter usernames. The login page lets the user choose Student or Teacher/Admin and validates the returned profile role before routing:

- admin → `admin/index.html`
- teacher → `teacher/index.html`
- student → `home/index.html`

`supabase/config.toml` has `enable_signup = false`. The local configuration sets `verify_jwt = false` for `manage-user`; the function itself manually validates the Bearer token and checks the caller's active administrator profile (see section 9).

## 7. Database schema, relationships, RLS policies, and database functions

The checked-in initial migration defines five public tables:

| Table | Purpose and relationships |
|---|---|
| `profiles` | One profile per `auth.users` row; profile ID references Auth user ID with cascade deletion. Stores unique username, full name, role, grade, section, active/suspended status, and timestamps. |
| `course_units` | Ordered/published course units. |
| `lessons` | Ordered/published lessons; each belongs to one `course_units` row. |
| `lesson_progress` | Per-user/per-lesson progress, keyed by `(user_id, lesson_id)`; stores completion time, best score, attempt count, and update time. |
| `activity_attempts` | Individual assessment attempts; references profile and lesson, stores score, correct/total answers, duration, and timestamp. |

Important constraints include allowed account roles/statuses, username format, valid lesson activity types, positive course positions/durations, score range 0–100, and answer-count bounds.

RLS is enabled on all five tables in the initial migration. The checked-in policy/grant definitions provide:

- Profiles: users read their own profile; active admins and assigned active teachers can read authorized profiles. Authenticated users may update only their own `full_name` column through the column-level grant.
- Course units and lessons: anonymous/authenticated users may read published course content; admins can read unpublished rows.
- Progress and attempts: authenticated users can read their own rows; admins and assigned teachers may read permitted rows.
- Direct insert/update/delete on `lesson_progress` and `activity_attempts` is revoked from `anon` and `authenticated`; writes use database functions instead.
- Public/anon access is limited to published course content; no public account signup is enabled by local config.

Important functions in the migration history:

- `is_admin()`: checks that the current authenticated profile is an active admin.
- `teacher_can_view_student(uuid)`: checks active teacher/student roles and matching non-empty section; an empty teacher grade acts as a grade wildcard.
- `create_profile_for_new_auth_user()`: Auth-user trigger that creates a default student profile using metadata or the email's local part.
- `record_lesson_attempt(...)`: validates authenticated identity, active profile, assessment type, published lesson, score/answer arithmetic, duration, and progression order; writes the attempt and progress record.
- `complete_lesson(text)`: added by the newest migration to mark a lesson complete separately from recording an assessment attempt. It checks active profile, published lesson, existence of an assessment attempt, and previous-lesson completion.

## 8. Supabase migrations and deployment status

| Migration | Purpose | Deployment status |
|---|---|---|
| `202612170001_initial_learning_system.sql` | Creates the core tables, constraints, indexes, profile trigger, helper/attempt functions, RLS and grants; seeds 6 units and 30 lessons. The original attempt function marked lesson completion when recording an assessment. | Present locally. Remote application status **not verified**. |
| `202612180001_require_active_profile_for_lesson_attempts.sql` | Replaces `record_lesson_attempt` to require an authenticated user with an existing active profile; reports clear errors for a missing profile or suspended account, while retaining scoring and progression checks. | Present locally. Remote application status **not verified**. |
| `202612250001_separate_assessment_attempts_from_lesson_completion.sql` | Replaces attempt recording so an attempt does not itself complete a lesson; adds `complete_lesson(text)` to complete only after an assessment attempt and progression checks. | Present locally and staged in the current worktree. Remote application status **not verified**. The README says to apply it before relying on the new behavior. |

Do not assume `supabase db push` has been run. No remote migration list/status was checked. The migrations are additive/replacement migrations and do not drop or recreate existing tables.

### Service-role database permission fix: current verification

The request history mentions a recent service-role database-permission fix. In the checked-in Supabase migrations inspected for this handoff, the explicit `GRANT`/`REVOKE` statements address `public`, `anon`, and `authenticated`; there is no explicit `service_role` grant or separate service-role permission-fix migration in the current `supabase/` source. The Edge Function does create a service-role Supabase client from the server-side environment, but that does not verify the remote role privileges or establish whether a separate fix was applied remotely.

**Therefore the reported fix's current deployed state is unverified.** Before making any permission changes, inspect the live database migration history and current grants with the project owner. Do not apply a grant or edit/deploy anything to the remote database without explicit approval.

## 9. Edge Functions, especially `manage-user`

There is one checked-in Edge Function: `supabase/functions/manage-user/index.ts`.

Responsibilities:

- `list`: lists student and teacher profiles.
- `create`: creates a confirmed Auth user with the synthetic username email, then updates the trigger-created profile; deletes the Auth user as rollback if profile setup fails.
- `update`: updates managed student/teacher profile values and optionally resets the temporary password.
- `set_status`: activates or suspends a student/teacher account.
- `delete`: deletes a managed student/teacher Auth user (profile and dependent data cascade by schema).

Security checks visible in source:

- Requires POST (with OPTIONS CORS preflight) and an Authorization Bearer token.
- Calls Auth `getUser(token)` with the public/anon client to validate the caller's token.
- Uses the service-role client only after validation to read profiles and perform administrative operations.
- Requires caller profile role `admin` and status `active`.
- Rejects attempts to modify the caller's own account.
- Restricts managed targets to student/teacher roles, not admin.
- Validates usernames, names, account role, temporary password length (minimum 8), and account status.
- Logs server errors and returns user-facing error messages.

`verify_jwt = false` in local `supabase/config.toml` means the gateway-level JWT check is disabled for this function; the in-function Bearer-token verification is therefore important. The function's deployed version and server environment configuration are **not verified**. Its server-side environment requires `SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY`; never put the service-role key in the Flutter app, HTML assets, logs, or this document.

## 10. Administrator, student, and teacher account workflows

### Administrator

The first admin workflow in `README.md` is manual: create an Auth user with a real email, then promote the associated profile to `role = 'admin'` in the SQL editor. Do not store that account's password in source.

The Admin screen uses `manage-user` to list and manage students/teachers. It supports account creation/editing, role, grade/section, temporary passwords, account suspension/reactivation, and deletion. The current create form has a random password generator; it uses `crypto.getRandomValues`, generates a 16-character value with selected character groups, and supports show/hide. The UI confirms suspension and deletion. These are source-code findings, not proof of production function availability.

### Student and teacher

An active administrator creates student/teacher accounts. Usernames are converted to `@accounts.sulat-baybayin.invalid` Auth emails. The function marks these emails confirmed at creation and gives the profile an active status. Students and teachers sign in with their username and password. `manage-user` requires at least 8 characters for temporary passwords.

Teacher reports are scoped by the database helper to active students with matching non-empty section, and matching grade unless the teacher's grade is empty. The README directs administrators to assign teachers and their students the same grade and section.

## 11. Login, logout, session management, and role-based access

- Online login uses Supabase Auth password-token flow via `supabase-client.js`.
- The HTML client persists access/refresh tokens and profile data in localStorage, refreshes the session when needed, and loads the profile from `public.profiles`.
- The login page role selector checks the signed-in profile role before routing.
- When offline, the login page offers continuation using an existing saved session/profile on that device; it is not a way to authenticate a new device without internet.
- Logout tries to revoke the remote session while online, then removes the local session and cached profile in a `finally` block. Offline logout therefore clears local saved access, but cannot revoke a remote token without connectivity.
- The profile settings page has a language selector, local sound/motion preferences, a password-change dialog, and a styled logout-confirmation dialog.
- Role checks in the frontend improve routing/UX but are not the security boundary. Database RLS/RPC checks and the Edge Function authorization must remain authoritative.

## 12. Course structure, units, lessons, and lesson progression

The initial migration seeds six units with five lessons each (30 total):

1. `foundations`
2. `consonants`
3. `kudlit`
4. `reading`
5. `expression`
6. `culture`

Lesson rows contain a lesson ID, unit, title, activity type, duration, description, position, and published state. Activity types include `discover`, `learn`, `read`, `write`, `match`, `practice`, `review`, `build`, `challenge`, `culture`, `mastery`, and `assessment`.

The lesson page looks up lesson-specific content by ID in `LESSON_DETAILS` within `supabase-client.js`, renders activity behavior based on `activity_type`, and passes a lesson-flow query parameter through writing practice and assessment. Completed lessons can be reopened in the student path. Previous-lesson ordering is also checked server-side by the attempt/completion functions.

**Important current behavior:** assessments can be opened standalone. The frontend calls `completeLesson()` only when lesson-flow context is present; an assessment attempt is intended to remain separate from completion. The new SQL function checks for a saved assessment attempt and previous completion, but the client-only `lessonFlow=1` flag is not an independent server-verifiable proof that the learner followed the full lesson UI. Treat that as a potential server-side hardening issue if strict enforcement is required.

## 13. Student progress tracking and lesson attempt submission

- `loadCourse()` loads published units/lessons, the student's progress rows, and assessment attempts from Supabase, then caches the returned course in localStorage.
- On a later offline load, cached course/progress can be returned. Offline cache availability depends on a prior successful online load on that device.
- `recordAttempt()` calls `public.record_lesson_attempt` via PostgREST RPC and sends the lesson ID, activity type, score, correct/total answers, and duration.
- The database function validates the arithmetic and course order; direct authenticated table writes are revoked.
- `completeLesson()` calls the new `public.complete_lesson` RPC separately.
- The README says XP and perfect-score badges are derived from saved completions/assessment attempts, rather than a separate XP ledger.
- New lessons, assessment submission, remote progress writes, and password changes require internet. Character references and local writing practice are intended to work offline. Flashcards have a local question bank.

Do not claim that cross-device synchronization works against the live project until migrations are applied and the complete flow has been tested with real accounts on multiple devices.

## 14. Teacher dashboard and student reporting

The teacher dashboard obtains the signed-in profile plus student, progress, attempt, unit, and lesson data through `loadTeacherData()` in `supabase-client.js`. Its view includes class/student reporting such as completion, attempts, scores, activity, and session duration; the source also contains CSV export behavior.

The client filters active students and requests authenticated progress/attempt data; RLS and `teacher_can_view_student` should constrain which students are actually visible. The existence of dashboard/report code is verified from local source. Remote RLS effectiveness, assigned roster behavior, and report correctness have not been retested against the live database during handoff creation.

## 15. Current security measures and known security concerns

Verified in checked-in source:

- Public signup disabled in local Supabase config.
- Supabase publishable key is used by clients; service-role key is read only by the Edge Function environment.
- RLS is enabled on the five application tables.
- User profile reads and teacher reports are policy-scoped.
- Direct authenticated writes to progress/attempt tables are revoked; write operations use RPC functions.
- Attempt recording and lesson completion require authenticated active profiles; scoring and progression are validated in SQL.
- `manage-user` manually validates bearer token, active admin role, request action/values, target role, and prohibits self-management.
- `WebShell` blocks navigation away from the bundled local pages.

Items that need deployment/runtime confirmation or further review:

- No live database, function, or migration state was checked. Local credentials/configuration do not establish deployment state.
- The explicit service-role grant/permission fix could not be found in current migration source (details in section 8).
- `manage-user` has `verify_jwt = false` in local config, so deployed gateway config must retain the in-function token and role checks.
- `complete_lesson` only checks for an assessment attempt and course sequencing; `lessonFlow` is a frontend query parameter, not server-verifiable evidence that the lesson activity/practice steps were completed.
- The checked-in Flutter widget test appears unrelated/stale: it imports `material_ui` and expects `MyApp` plus a counter, while current `lib/main.dart` defines `SulatBaybayinApp` and has no counter UI. This is a source inspection finding, not a test execution result.
- Local storage contains the WebView session/profile and cached course data. Treat devices as shared/local-storage environments; do not cache passwords or service credentials.
- Browser JavaScript runs unrestricted in the WebView, so preserve the current navigation boundary and do not load untrusted remote pages into the same WebView.
- Validate the current account-suspension behavior across login, profile loads, RLS reads, attempts, completion, and admin actions; only the SQL RPC and Edge Function checks described above are directly verified from source.

## 16. Completed development tasks and verified working features

### Implemented in checked-in source

- Flutter WebView shell and bundled screen navigation.
- Supabase Auth/profile/course integration in the HTML client.
- Administrator account management through `manage-user`.
- Six units and 30 seeded lessons with differentiated activity types.
- Student progress and assessment-attempt data structures and RPC flow.
- Active-profile checks for recording attempts and completing lessons.
- Separate assessment attempt recording and explicit lesson completion (new migration is staged locally).
- Offline cached course/session behavior, local character/practice affordances, and local flashcard question bank per README/source.
- Student XP/badges display, lesson-specific daily challenge symbol selection, and teacher reporting screens.
- Profile language, sound/motion preferences, password dialog, and logout confirmation.
- Admin password generator and confirmations before suspension/deletion.

### Verification evidence available at handoff

- The previous coding-session context reports JavaScript syntax checks and `git diff --check` passing for the recent UI/lesson-flow changes.
- The previous context reports browser checks for cached offline learning path/completed lessons, language switcher, password visibility sizing, and equal Save/Cancel dimensions. The password input was measured at about 46 px high before/after reveal; both buttons were about 46 px high and equal width.
- During this handoff inspection, `git diff --check` reported no whitespace issue in the existing staged changes.
- These checks do not prove live Supabase behavior or remote deployment.

### Not tested in this handoff

- No Flutter build, `flutter analyze`, or `flutter test` was run for this documentation-only task.
- No live Auth, RLS, RPC, Edge Function, migration, or two-device sync test was performed.
- The single checked-in widget test appears stale as described above; do not represent it as a valid app integration test.

## 17. Known bugs, unresolved issues, and incomplete functionality

1. **Remote deployment state unknown:** migrations, Edge Function code/secrets, and remote client configuration need confirmation in the Supabase dashboard/CLI before relying on them.
2. **Service-role permission fix not found locally:** no explicit `service_role` grant fix is in checked-in migration source. Verify remote grants with the owner before changing anything.
3. **Server-side lesson-flow proof:** the frontend decides whether to call `complete_lesson`; the database verifies an assessment exists but cannot distinguish one completed in a lesson flow from a standalone attempt.
4. **Test suite is likely stale:** `test/widget_test.dart` expects a counter app and imports a package not listed in current `pubspec.yaml`. Replace it only as a separate task, preserving the existing app architecture.
5. **No verified AI handwriting evaluator:** writing comparison is visual/reference-based. The project README explicitly says it does not claim an automatic accuracy score because no validated handwriting model/service is configured. Do not market or label this as AI scoring without adding and validating a real model.
6. **Cross-device and offline claims require end-to-end testing:** local behavior is implemented, but actual cross-device progress persistence depends on the deployed schema and successful Supabase operations.
7. **Build signing is not production-ready:** `android/app/build.gradle.kts` currently uses debug signing for the release build; configure production signing only with owner-approved private credentials.

## 18. Previous important fixes and why they were implemented

- **Registration removed / managed accounts:** public signup was disabled because administrators create student and teacher accounts.
- **Active-profile attempt security:** `record_lesson_attempt` was updated to reject missing and suspended profiles rather than accept progress writes from inactive accounts.
- **Lesson attempt/completion separation:** users reported that standalone assessments incorrectly completed the latest lesson. The staged migration separates recording an attempt from completing the lesson, and the lesson flow calls completion explicitly.
- **Offline connection UX and course cache:** removed a persistent offline status covering lesson content; online-only actions instead show a connection-required dialog, and cached lessons/progress remain visible offline.
- **Student learning-path variety:** lesson activity content is keyed by lesson/topic rather than routing every topic to the same generic lesson flow.
- **Settings and logout UX:** language labels/flags, password dialog, eye-icon behavior, matching button dimensions, and styled logout confirmation were addressed.
- **Admin security/UX:** random temporary password generator and confirmations for suspension and deletion were added.

Do not revert or rewrite these fixes merely to simplify a change. Check the existing page and shared-client behavior before editing any screen.

## 19. Global Agent Skills and MCP servers discoverable in this environment

The assistant environment exposes the following skills (these are not app dependencies):

- `ui-ux-pro-max`: UI/UX design, accessibility, responsive behavior, and visual QA.
- `agent-customization`: VS Code agent customization files.
- `troubleshoot`: agent behavior/debug log investigation.

The environment also exposes Dart/Flutter MCP tooling (DTD/app inspection, Flutter driver, runtime errors, hot reload/restart, Dart LSP, pub commands, and Dart diagnostics), plus browser and general test tools. These tools are developer-environment capabilities, not services bundled into Sulat Baybayin. No project-local `AGENTS.md` or `.github` agent customization was found in the inspected root structure.

## 20. Exact development, testing, and deployment commands

Run commands from the repository root.

### Flutter

```bash
flutter pub get
flutter analyze
flutter test
flutter run
flutter build apk --release
flutter build appbundle
```

The README also notes the APK output at `build/app/outputs/flutter-apk/app-release.apk`. If Android reports a minSdk issue, inspect the current Flutter plugin requirements and `android/app/build.gradle.kts`; the README's older suggestion is to use minSdk 24, but do not change it without confirming current dependency/platform requirements.

### Supabase setup/deployment commands (do not run without explicit approval)

The README documents:

```bash
supabase link --project-ref YOUR_PROJECT_REF
supabase db push
supabase functions deploy manage-user
```

These commands affect a linked Supabase project or deploy backend code. They are listed for reference only. **Do not run them, change live database state, or deploy functions without explicit project-owner approval.** Do not put secret keys in command history or source files.

### Tests currently present

`test/widget_test.dart` is the only matched Flutter test file and appears to be the default counter smoke test rather than a test for this app. There is no identified web package test runner or JavaScript test suite in the root project.

## 21. Step-by-step instructions for a new AI assistant to continue development

1. Read this entire handoff before starting.
2. Inspect the actual source and current `git status`; do not rely solely on this document or old conversation summaries.
3. Identify the owning screen/shared helper and read enough surrounding code to preserve existing flows.
4. Check whether the relevant files have staged or unstaged edits. Do not reset, discard, or overwrite work that predates your task.
5. Keep changes narrow and incremental. Follow existing vanilla JS/HTML/CSS and Flutter patterns; do not introduce a new framework or package without a clear need.
6. Preserve role checks, WebView navigation restrictions, RLS/RPC-based progress writes, offline behavior, localization, and the independent HTML/Flutter sessions unless a task explicitly calls for changing them.
7. For backend changes, create a new migration rather than editing applied migrations. Review migration SQL and the `manage-user` integration together. Do not apply migrations or deploy functions without explicit approval.
8. Validate the specific changed surface with the smallest available checks (JavaScript syntax, `flutter analyze`, focused browser checks, or relevant tests). State what was and was not tested.
9. Explain changes in beginner-friendly language and give copy/paste commands with a short explanation when setup or Supabase steps are needed.
10. Never include passwords, tokens, service-role keys, or other secrets in code, commits, chat, logs, or handoff updates.

## 22. Recommended next development tasks, prioritized

1. **Confirm remote Supabase state with the owner:** compare migration history, public client config, deployed `manage-user` version, and Edge Function secrets. Do not apply changes until approved.
2. **Resolve service-role permission status:** locate the reported fix in the live project or migration history and document the exact minimal state. Avoid speculative grants.
3. **Add reliable tests:** replace/repair the stale Flutter widget test and add focused tests for login routing, attempt-vs-completion behavior, offline cache restrictions, and role-specific data access.
4. **Harden lesson completion:** decide with the owner whether the server must prove an assessment was launched through lesson flow; if so, design a server-verifiable completion model rather than trusting a query parameter.
5. **Exercise account suspension end-to-end:** verify suspended accounts cannot perform protected operations and determine the desired behavior for existing local sessions.
6. **Test real student/teacher flows online and offline:** include a fresh device, cached device, reconnect/sync, standalone assessment, lesson assessment, teacher roster, and CSV export.
7. **Prepare production Android distribution:** configure application ID and release signing through secure owner-controlled credentials; keep those secrets out of the repository.
8. **Improve documentation after deployment verification:** record actual remote migration/function deployment only when directly confirmed by the owner or approved project tooling.

## FIRST INSTRUCTIONS FOR THE NEXT AI ASSISTANT

1. Read this entire handoff document first.
2. Inspect the actual source code and current Git working tree before proposing or making modifications.
3. Preserve the existing architecture and working features.
4. Work incrementally and explain every change.
5. Avoid modifying the Supabase database or deploying Edge Functions without explicit approval.
6. Provide beginner-friendly, step-by-step instructions because the project owner is still learning Flutter and Supabase.
