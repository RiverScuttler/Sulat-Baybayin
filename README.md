# Sulat Baybayin

Sulat Baybayin is a Flutter WebView app. Its bundled Filipino/English screens are in `assets/web/`. Authentication, user accounts, course content, and lesson progress use Supabase.

```bash
flutter create --platforms=android,ios --project-name sulat_baybayin .   # once
flutter pub get
flutter run                      # USB / wireless debugging, as before
flutter build apk --release      # installable APK -> build/app/outputs/flutter-apk/app-release.apk
flutter build appbundle          # for Google Play
```
If Android complains about minSdk, set `minSdk = 24` in `android/app/build.gradle(.kts)`.

## Supabase setup

1. Create a Supabase project and install the Supabase CLI.
2. Link this repository to the project, then apply the schema and course seed:

   ```bash
   supabase link --project-ref YOUR_PROJECT_REF
   supabase db push
   ```

3. Create the first administrator in **Authentication → Users** using a valid email and strong password. Use the SQL editor to promote that user's profile:

   ```sql
   update public.profiles
   set role = 'admin', updated_at = now()
   where username = 'your-admin-username';
   ```

   The account's username is the part of its email before `@`. Do not commit the administrator password.
4. Deploy the admin-only account management function:

   ```bash
   supabase functions deploy manage-user
   ```

   The function uses Supabase's server-side `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` environment values. Never expose the service-role key to the app.
5. Copy the project's **Project URL** and **publishable key** into `assets/web/shared/supabase-config.js`. The same values initialize the Flutter Supabase SDK in `lib/main.dart`. These are public client settings; do not put a service-role or secret key in either file.
6. Launch with `flutter run`. Student and teacher accounts are created by an authenticated administrator in the Admin screen. Public sign-up is disabled in `supabase/config.toml`.

For teacher reports, assign a teacher and their students the same grade and section in the Admin screen. Row-level security limits teacher roster, progress, and attempt data to that assignment.

The database migration creates profiles, a six-unit/30-lesson course, per-user progress, and activity-attempt records with row-level security. Lesson progress is recorded through an authenticated database function and cannot skip a previous lesson. The Flutter shell initializes `supabase_flutter`; the bundled HTML screens currently make their own REST/auth requests using the matching settings in `supabase-config.js`. These clients do not share an authentication session. The app cannot authenticate or load course data until the migration is applied and public client settings are configured.

Edit screens in `assets/web/<screen>/index.html`. The shared browser-side Supabase integration is in `assets/web/shared/supabase-client.js`.

Student character references, local writing practice, and device preferences remain available offline after the app has been opened and the account has previously signed in on that device. Offline continuation uses the cached session/profile only; it does not store passwords, authenticate a new device, open cloud lessons, change passwords, or save progress. Lessons, assessments, XP/badge totals, and synchronized progress require an internet connection. XP and perfect-score badges are derived from saved lesson completions and assessment attempts.

Learning-path activities now vary by each lesson's seeded activity type; completed lessons can be reopened, and a lesson only advances after the learner completes its activity and explicitly chooses the next step. Standalone writing practice selects from a curated set of characters and short words; lesson-linked practice keeps the lesson's assigned target.

The student profile keeps the language choices labeled **Tagalog** and **English**, opens password changes in a dialog, and asks for confirmation before logging out. Logging out while offline clears the saved session from that device; the remote session can only be revoked when connected.

Baybayin glyphs use Unicode's [Tagalog block chart](https://www.unicode.org/charts/PDF/U1700.pdf) as a character reference. Unicode defines the characters, not a universal handwriting stroke order; writing practice therefore compares a student's drawing visually without claiming an automatic accuracy score.

Offline behavior uses the latest cached course and progress after a successful online load. The dashboard keeps completed and known lessons visible, completed lessons remain reopenable, and flashcards use a local question bank. New lessons, assessments, progress sync, and password changes show a styled connection-required dialog instead of covering the page with a persistent status banner.

Assessment attempts do not complete lessons by themselves. The lesson flow carries an explicit completion context from its activity through writing practice and assessment; only then does the `complete_lesson` database function mark the lesson complete. Apply the migration `202612250001_separate_assessment_attempts_from_lesson_completion.sql` before deploying this behavior.
