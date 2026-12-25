/**
 * Sulat Baybayin - Core Application & Bilingual Engine
 * Provides persistent language switching (Filipino / English),
 * global routing/navigation, sound effects, and user session management.
 */

(function () {
  'use strict';

  // ─────────────────────────────────────────────────────────────
  // 1. TRANSLATION DICTIONARY (FILIPINO & ENGLISH)
  // ─────────────────────────────────────────────────────────────
  const I18N = {
    fil: {
      // Global / Nav
      'nav.home': 'Tahanan',
      'nav.characters': 'Karakter',
      'nav.practice': 'Pagsasanay',
      'nav.assessment': 'Pagtatasa',
      'nav.profile': 'Aking Tala',
      'nav.dashboard': 'Pangunahing Pahina',
      'btn.back': 'Bumalik',
      'btn.next': 'Susunod',
      'btn.continue': 'Magpatuloy',
      'btn.retry': 'Subukan Muli',
      'btn.submit': 'Isumite',
      'btn.clear': 'I-clear',
      'btn.undo': 'I-undo',
      'btn.hint': 'Pahiwatig',
      'btn.help': 'Tulong',
      'btn.skip': 'Laktawan',
      'btn.logout': 'Lumabas / Logout',
      'btn.practice_now': 'Magsanay — Practice Now',
      'lang.toggle': 'English',
      'lang.current': '🇵🇭 Tagalog',

      // splash
      'splash.badge': 'Pagkatuto sa Kulturang Pilipino',
      'splash.app_title': 'Sulat Baybayin',
      'splash.tagline': 'Matuto · Sumulat · Magpala',
      'splash.loading1': 'Nilo-load ang mga karakter…',
      'splash.loading2': 'Inihahanda ang mga aralin…',
      'splash.loading3': 'Sinisigurado ang koneksyon…',
      'splash.loading4': 'Halos handa na…',
      'splash.loading5': 'Handa na! 🎉',
      'splash.target_aud': 'Para sa mga Mag-aaral sa Mataas na Paaralan',
      'splash.deped': 'Kaayon ng DepEd · Pampublikong Pag-aaral',
      'splash.tap_hint': 'Pindutin kahit saan upang magpatuloy',

      // Login
      'login.hero_title': 'Sulat Baybayin',
      'login.hero_sub': 'Matuto at sumulat ng katutubong alpabeto',
      'login.tab_login': 'Mag-log In',
      'login.choose_role': 'Pumili ng papel',
      'login.role_student': 'Mag-aaral',
      'login.role_student_sub': 'Para sa mga Mag-aaral',
      'login.role_teacher': 'Guro / Admin',
      'login.role_teacher_sub': 'Para sa mga Guro at Tagapangasiwa',
      'login.username': 'Pangalan ng Gumagamit',
      'login.username_placeholder': 'Hal. juan.delacruz',
      'login.password': 'Password',
      'login.password_placeholder': 'Ipasok ang iyong password',
      'login.remember_me': 'Tandaan ako',
      'login.forgot_pw': 'Nakalimutan ang password?',
      'login.btn_login': 'Mag-log In',
      'login.success_toast': 'Matagumpay na naka-log in!',

      // Student Dashboard
      'dash.greeting': 'Magandang araw,',
      'dash.student_level': 'Baitang 11 · Makabayan',
      'dash.streak_label': 'Araw ng Pagsasanay',
      'dash.xp_label': 'Kabuuang XP',
      'dash.rank_label': 'Ranggo sa Klase',
      'dash.resume_tag': 'IPAGPATULOY ANG ARALIN',
      'dash.resume_title': 'Aralin 3: Ang tunog na "ᜆ" (Ta)',
      'dash.resume_desc': 'Natapos mo ang pagkilala. Ngayon, basahin, buuin, at isulat ang mga pantig!',
      'dash.resume_btn': 'Magpatuloy sa Aralin',
      'dash.quick_actions': 'Mabilisang Pagsasanay',
      'dash.action_trace': 'Guided Tracing',
      'dash.action_freehand': 'Malayang Pagsulat',
      'dash.action_quiz': 'Pagsusulit / Quiz',
      'dash.action_library': 'Aklatan ng Karakter',
      'dash.path_title': 'Landas ng Pagkatuto',
      'dash.status_completed': 'Natapos na',
      'dash.status_current': 'Kasalukuyan',
      'dash.status_locked': 'Naka-lock',
      'dash.recent_badges': 'Mga Kamakailang Parangal',
      'dash.badge1_title': 'Unang Guhit',
      'dash.badge1_sub': 'Unang leksyon natapos',
      'dash.badge2_title': 'Gintong Kamay',
      'dash.badge2_sub': '95%+ marka sa iba’t ibang gawain',
      'dash.badge3_title': 'Alab ng Lahi',
      'dash.badge3_sub': '5 araw na streak',

      // lesson
      'lesson.top_label': 'Aralin 3: Ang Katinig na "ᜆ" (Ta)',
      'lesson.step': 'Hakbang 2 sa 5',
      'lesson.char_title': 'ᜆ — "TA"',
      'lesson.char_subtitle': 'Isa sa labimpitong (17) katutubong karakter ng Baybayin',
      'lesson.tab_overview': 'Pangkalahatan',
      'lesson.tab_rules': 'Tuntunin sa Kudlit',
      'lesson.tab_examples': 'Mga Halimbawa',
      'lesson.desc_p1': 'Ang karakter na <strong>ᜆ (Ta)</strong> ay binibigkas bilang pantig na may kasamang likas na patinig na "a".',
      'lesson.desc_p2': 'Ito ay ginagamit sa mga salitang gaya ng <em>tao</em>, <em>tala</em>, at <em>tubig</em>.',
      'lesson.stroke_guide_title': 'Gabay sa Tamang Guhit (Stroke Order)',
      'lesson.stroke1': 'Unang guhit: Pahalang na kurba sa itaas mula kaliwa pakanan.',
      'lesson.stroke2': 'Ikalawang guhit: Pababa at pabilog na kurba patungong gitna.',
      'lesson.stroke3': 'Ikatlong guhit: Maikling buntot sa ibaba pakanan.',
      'lesson.kudlit_top_title': 'Kudlit sa Itaas (ᜆᜒ = TI o TE)',
      'lesson.kudlit_top_desc': 'Kapag nilagyan ng tuldok sa itaas, ang tunog ay nagiging "Ti" o "Te".',
      'lesson.kudlit_bot_title': 'Kudlit sa Ibaba (ᜆᜓ = TO o TU)',
      'lesson.kudlit_bot_desc': 'Kapag nilagyan ng tuldok sa ibaba, ang tunog ay nagiging "To" o "Tu".',
      'lesson.kudlit_virama_title': 'Krus-kudlit / Pamudpod (ᜆ᜔ = T lamang)',
      'lesson.kudlit_virama_desc': 'Tinatanggal ang patinig upang maiwan lamang ang katinig na "T".',
      'lesson.cta_hint': 'Handa ka na bang subukan ang pagsulat?',
      'lesson.cta_btn': 'Magpatuloy sa Guided Tracing',

      // Tracing Screen
      'trace.top_label': 'tracing',
      'trace.char_name': 'Karakter: ᜆ (Ta)',
      'trace.instruction': 'Sundan ang may kulay na gabay gamit ang iyong daliri o mouse.',
      'trace.stroke_count': 'Guhit',
      'trace.attempts': 'Mga Pagsubok',
      'trace.feedback_good': 'Magaling! Patuloy ka!',
      'trace.feedback_good_sub': 'Napakahusay ng iyong pagsubok — isa pang hakbang!',
      'trace.feedback_try_again': 'Subukan muli. Kaya mo ito!',
      'trace.feedback_try_again_sub': 'Sundan nang mabuti ang gintong gabay na linya.',
      'trace.modal_title': 'Napakahusay!',
      'trace.modal_sub': 'Matagumpay mong naisulat ang karakter na ᜆ (Ta) nang may mataas na kawastuhan.',
      'trace.modal_next_btn': 'Pumunta sa Malayang Pagsulat (Freehand)',
      'trace.ready_btn': 'Handa na Ako sa Pagsusulat',
      'trace.instruction_main': 'Sundan ang gabay na linya',
      'trace.instruction_sub': 'Sundan ang mga gabay na linya • Iguhit ang bawat stroke ayon sa pagkakasunod-sunod',
      'trace.stroke_badge': 'Stroke 1 ng 3',
      'trace.attempt_unit': '/ 5 Pagsubok',
      'trace.ready': 'Handa Na',
      'trace.accuracy': 'Katumpakan',
      'trace.retry': 'Ulitin',
      'trace.next': 'Susunod na Karakter',
      'trace.level_title': 'Antas 3 · Pagsubay sa Guhit',
      'trace.guided': 'Ginabayang Pagsasanay',
      'trace.target': 'Tugunan',
      'trace.main': 'Pangunahing',
      'trace.curve': 'Kurba',
      'trace.top': 'Itaas',
      'trace.hook': 'Kawit',
      'trace.tail': 'Buntot',
      'trace.loop': 'Siklo',
      'trace.legend': 'Palatandaan',
      'trace.legend_guide': 'Gabay',
      'trace.legend_correct': 'Tama',
      'trace.legend_off_path': 'Maling landas',
      'trace.strokes': 'Mga Guhit',
      'trace.hint': 'Pahiwatig',
      'trace.clear': 'I-clear',

      // Freehand Practice
      'freehand.top_label': 'Malayang Pagsusulat (Freehand Practice)',
      'freehand.char_sub': 'Isulat ang ᜆ (Ta) nang walang gabay',
      'freehand.hint': 'Sumulat dito gamit ang iyong daliri o mouse',
      'freehand.tools_pen': 'Panulat',
      'freehand.tools_color': 'Kulay',
      'freehand.tools_size': 'Laki',
      'freehand.btn_submit': 'Isumite para sa AI Recognition',
      'freehand.ref_btn': 'Tingnan ang Halimbawa',
      'freehand.overlay_title': 'Pamantayang Anyo ng ᜆ (Ta)',

      // feedback
      'feedback.top_label': 'Resulta ng Pagsusulat',
      'feedback.title': 'Pagsusuri ng AI Recognition',
      'feedback.overall_match': 'Pangkalahatang Tugma',
      'feedback.your_writing': 'Iyong Isinulat',
      'feedback.standard_char': 'Tamang Anyo',
      'feedback.shape': 'Hugis (Shape)',
      'feedback.proportion': 'Proporsyon',
      'feedback.flow': 'Kaayusan ng Guhit',
      'feedback.lower_part': 'Ibabang Bahagi',
      'feedback.rec_title': 'Rekomendasyon ng AI',
      'feedback.rec_body': 'Palakasin ang kurbang nasa ibaba ng karakter. Ang ilalim ng "ᜆ" ay dapat mas maikli at mas bilog upang makilala ito nang tama.',
      'feedback.btn_retry': 'Subukan Muli ang Pagsulat',
      'feedback.btn_quiz': 'Magpatuloy sa Pagtatasa (Quiz)',
      'feedback.next_up': 'Susunod na Gawain: Pagsusulit sa Pagkilala',

      // Quiz & Flashcard
      'quiz.top_label': 'Pagtatasa sa Baybayin',
      'quiz.mode_quiz': 'Pagsusulit (Quiz)',
      'quiz.mode_flash': 'Flashcards',
      'quiz.question_title': 'Anong tunog ang karakter na ito?',
      'quiz.question_sub': '"Ano ang tunog ng karakter na ito?"',
      'quiz.flash_hint': 'Pindutin ang kard upang makita ang sagot',
      'quiz.timer': 'Oras',
      'quiz.correct': 'Tama',
      'quiz.wrong': 'Mali',
      'quiz.next': 'Susunod na Tanong',
      'quiz.complete_overlay_title': 'Natapos ang Pagsusulit!',
      'quiz.complete_overlay_desc': 'Tingnan ang iyong kabuuang marka at bagong parangal.',
      'quiz.btn_see_results': 'Tingnan ang Detalyadong Resulta',

      // Quiz Results & Badges
      'results.top_label': 'Resulta ng Pagsusulit',
      'results.hero_title': 'Maligayang Pagbati! 🎉',
      'results.hero_sub': 'Matagumpay mong natapos ang pagtatasa para sa Antas 3!',
      'results.score_title': 'Buod ng Pagsusulit',
      'results.correct_answers': 'Tamang Sagot',
      'results.wrong_answers': 'Maling Sagot',
      'results.total_time': 'Kabuuang Oras',
      'results.badge_earned': 'Bagong Parangal na Nakuha!',
      'results.badge_name': 'Dalubhasa sa Pagsulat',
      'results.badge_desc': 'Nakamit ang mahusay na marka sa pagsusulit at pagsusulat.',
      'results.btn_next_level': 'Bumalik sa Dashboard',
      'results.btn_retake': 'Subukan Muli ang Quiz',
      'results.review_title': 'Suriin ang mga Pagkakamali at Paliwanag',

      // library
      'lib.top_label': 'Aklatan ng Karakter',
      'lib.search_placeholder': 'Maghanap ng karakter o tunog...',
      'lib.tab_all': 'Lahat',
      'lib.tab_vowels': 'Patinig',
      'lib.tab_consonants': 'Katinig',
      'lib.tab_kudlit': 'Kudlit',
      'lib.mastered': 'Naisakatuparan',
      'lib.in_progress': 'Sa Proseso',
      'lib.locked': 'Naka-lock',
      'lib.sheet_kudlit_title': 'Mga Kudlit Variation',
      'lib.sheet_example_title': 'Halimbawang Salita',
      'lib.sheet_practice_btn': 'Magsanay — Practice Now',

      // Student profile and settings
      'profile.preferences_title': 'Mga Kagustuhan',
      'profile.preferences_description': 'Naka-save ang mga setting na ito sa device na ito.',
      'profile.language_title': 'Wika',
      'profile.language_description': 'Wika ng interface',
      'profile.sound_title': 'Mga tunog',
      'profile.sound_description': 'I-play ang tunog ng feedback',
      'profile.motion_title': 'Bawasan ang galaw',
      'profile.motion_description': 'Limitahan ang animation',
      'profile.password_title': 'Seguridad',
      'profile.password_description': 'Palitan ang iyong password sa pag-sign in.',
      'profile.password_open': 'Palitan ang Password',
      'profile.password_dialog_title': 'Palitan ang Password',
      'profile.password_dialog_description': 'Kailangan ng internet at ng iyong kasalukuyang password para kumpirmahin ang pagbabago.',
      'profile.password_current': 'Kasalukuyang password',
      'profile.password_new': 'Bagong password',
      'profile.password_confirm': 'Ulitin ang bagong password',
      'profile.password_save': 'I-save ang Bagong Password',
      'profile.password_saving': 'Sine-save…',
      'profile.cancel': 'Kanselahin',
      'profile.offline_password': 'Hindi available offline ang pagpapalit ng password.',
      'profile.logout_title': 'Mag-log out',
      'profile.logout_description': 'Sigurado ka bang gusto mong mag-log out sa account na ito?',
      'profile.logout_button': 'Mag-log out',
      'profile.logout_error': 'Hindi makumpleto ang pag-log out sa server. Naalis na ang naka-save na session sa device na ito.',
      'profile.logout_local_success': 'Na-log out ka na sa device na ito.',
      'profile.go_to_login': 'Pumunta sa pag-sign in',
      'practice.freehand_title': 'Pagsasanay sa Pagsulat',
      'practice.lesson_title': 'Pagsasanay sa Aralin',
      'practice.next_description': 'Kapag handa ka na, magpatuloy sa pagtatasa para matapos ang aralin.',
      'practice.continue_assessment': 'Magpatuloy sa Pagtatasa',

      // Teacher / Admin Dashboard
      'teacher.top_label': 'Guro / Admin Dashboard',
      'teacher.admin_badge': 'Guro / Tagapangasiwa',
      'teacher.welcome': 'Maligayang pagdating, Guro',
      'teacher.subtitle': 'Senior High School Filipino Coordinator · Pampaaralang Pagsubaybay',
      'teacher.tab_overview': 'Pangkalahatan',
      'teacher.tab_students': 'Mga Mag-aaral',
      'teacher.tab_quizzes': 'Mga Pagtatasa',
      'teacher.tab_analytics': 'Pagsusuri',
      'teacher.tab_announcements': 'Mga Anunsyo',
      'teacher.stat_total_students': 'Kabuuang Mag-aaral',
      'teacher.stat_completion_rate': 'Antas ng Pagtatapos',
      'teacher.stat_avg_score': 'Karaniwang Marka',
      'teacher.stat_at_risk': 'Nangangailangan ng Gabay',
      'teacher.btn_export': 'I-export ang Ulat (PDF/Excel)',
      'teacher.student_table_title': 'Talaan ng Pag-unlad ng Mag-aaral',
      'teacher.col_name': 'Mag-aaral',
      'teacher.col_grade': 'Baitang & Pangkat',
      'teacher.col_progress': 'Pagsulong',
      'teacher.col_score': 'Marka',
      'teacher.col_status': 'Katayuan',
      'teacher.status_active': 'Aktibo',
      'teacher.status_needs_help': 'May Hamon',
      'teacher.btn_view_student': 'Tingnan ang Rekord',
    },

    en: {
      // Global / Nav
      'nav.home': 'Home',
      'nav.characters': 'Characters',
      'nav.practice': 'Practice',
      'nav.assessment': 'Assessment',
      'nav.profile': 'Profile',
      'nav.dashboard': 'Dashboard',
      'btn.back': 'Back',
      'btn.next': 'Next',
      'btn.continue': 'Continue',
      'btn.retry': 'Try Again',
      'btn.submit': 'Submit',
      'btn.clear': 'Clear',
      'btn.undo': 'Undo',
      'btn.hint': 'Hint',
      'btn.help': 'Help',
      'btn.skip': 'Skip',
      'btn.logout': 'Log Out',
      'btn.practice_now': 'Practice Now',
      'lang.toggle': 'Tagalog',
      'lang.current': '🇺🇸 English',

      // splash
      'splash.badge': 'Filipino Cultural Learning',
      'splash.app_title': 'Sulat Baybayin',
      'splash.tagline': 'Learn · Write · Flourish',
      'splash.loading1': 'Loading Baybayin characters…',
      'splash.loading2': 'Preparing learning modules…',
      'splash.loading3': 'Securing local connection…',
      'splash.loading4': 'Almost ready…',
      'splash.loading5': 'Ready! 🎉',
      'splash.target_aud': 'For Senior High School Students',
      'splash.deped': 'Dep-Ed Aligned · Public Cultural Education',
      'splash.tap_hint': 'Tap anywhere to continue',

      // Login
      'login.hero_title': 'Sulat Baybayin',
      'login.hero_sub': 'Learn and write the ancestral Filipino script',
      'login.tab_login': 'Log In',
      'login.choose_role': 'Select your role',
      'login.role_student': 'Student',
      'login.role_student_sub': 'Student',
      'login.role_teacher': 'Teacher / Admin',
      'login.role_teacher_sub': 'Teacher / Admin',
      'login.username': 'Username',
      'login.username_placeholder': 'e.g. juan.delacruz',
      'login.password': 'Password',
      'login.password_placeholder': 'Enter your password',
      'login.remember_me': 'Remember me',
      'login.forgot_pw': 'Forgot password?',
      'login.btn_login': 'Sign In',
      'login.success_toast': 'Logged in successfully!',

      // Student Dashboard
      'dash.greeting': 'Good day,',
      'dash.student_level': 'Grade 11 · Makabayan',
      'dash.streak_label': 'Day Streak',
      'dash.xp_label': 'Total XP',
      'dash.rank_label': 'Class Rank',
      'dash.resume_tag': 'CONTINUE LESSON',
      'dash.resume_title': 'Lesson 3: The “ta” sound',
      'dash.resume_desc': 'You finished character recognition. Now read, build, and write syllables!',
      'dash.resume_btn': 'Continue Lesson',
      'dash.quick_actions': 'Quick Practice',
      'dash.action_trace': 'Guided Tracing',
      'dash.action_freehand': 'Freehand Writing',
      'dash.action_quiz': 'Quiz & Flashcards',
      'dash.action_library': 'library',
      'dash.path_title': 'Learning Path',
      'dash.status_completed': 'Completed',
      'dash.status_current': 'In Progress',
      'dash.status_locked': 'Locked',
      'dash.recent_badges': 'Recent Badges',
      'dash.badge1_title': 'First Stroke',
      'dash.badge1_sub': 'Completed first lesson',
      'dash.badge2_title': 'Golden Hand',
      'dash.badge2_sub': '95%+ mastery across activities',
      'dash.badge3_title': 'Cultural Spark',
      'dash.badge3_sub': '5-day active streak',

      // lesson
      'lesson.top_label': 'Lesson 3: The Consonant "ᜆ" (Ta)',
      'lesson.step': 'Step 2 of 5',
      'lesson.char_title': 'ᜆ — "TA"',
      'lesson.char_subtitle': 'One of the seventeen (17) ancestral Baybayin characters',
      'lesson.tab_overview': 'Overview',
      'lesson.tab_rules': 'Kudlit Rules',
      'lesson.tab_examples': 'Examples',
      'lesson.desc_p1': 'The character <strong>ᜆ (Ta)</strong> represents a syllable containing the inherent vowel "a".',
      'lesson.desc_p2': 'It is used in words such as <em>tao</em> (person), <em>tala</em> (star), and <em>tubig</em> (water).',
      'lesson.stroke_guide_title': 'Stroke Order Guide',
      'lesson.stroke1': 'Stroke 1: Top horizontal curve from left to right.',
      'lesson.stroke2': 'Stroke 2: Downward curve swooping towards the center.',
      'lesson.stroke3': 'Stroke 3: Short tail at the bottom curving right.',
      'lesson.kudlit_top_title': 'Top Kudlit Mark (ᜆᜒ = TI or TE)',
      'lesson.kudlit_top_desc': 'A dot placed above modifies the vowel sound to "Ti" or "Te".',
      'lesson.kudlit_bot_title': 'Bottom Kudlit Mark (ᜆᜓ = TO or TU)',
      'lesson.kudlit_bot_desc': 'A dot placed below modifies the vowel sound to "To" or "Tu".',
      'lesson.kudlit_virama_title': 'Cross Kudlit / Virama (ᜆ᜔ = Standalone T)',
      'lesson.kudlit_virama_desc': 'Cancels the inherent vowel, leaving only the consonant sound "T".',
      'lesson.cta_hint': 'Are you ready to practice writing?',
      'lesson.cta_btn': 'Continue to Guided Tracing',

      // Tracing Screen
      'trace.top_label': 'Tracing',
      'trace.char_name': 'Character: ᜆ (Ta)',
      'trace.instruction': 'Follow the colored guide lines with your finger or mouse.',
      'trace.stroke_count': 'Stroke',
      'trace.attempts': 'Attempts',
      'trace.feedback_good': 'Great job! Keep going!',
      'trace.feedback_good_sub': 'Excellent precision — one more step!',
      'trace.feedback_try_again': 'Try again. You can do it!',
      'trace.feedback_try_again_sub': 'Carefully trace along the golden guideline.',
      'trace.modal_title': 'Outstanding!',
      'trace.modal_sub': 'You have successfully traced the character ᜆ (Ta) with high accuracy.',
      'trace.modal_next_btn': 'Proceed to Freehand Writing',
      'trace.ready_btn': "I'm Ready to Write",
      'trace.instruction_main': 'Follow the guide line',
      'trace.instruction_sub': 'Follow the guide lines • Draw each stroke in order',
      'trace.stroke_badge': 'Stroke 1 of 3',
      'trace.attempt_unit': '/ 5 Attempts',
      'trace.ready': 'Ready',
      'trace.accuracy': 'Accuracy',
      'trace.retry': 'Retry',
      'trace.next': 'Next Character',
      'trace.level_title': 'Level 3 · Trace It',
      'trace.guided': 'Guided Tracing',
      'trace.target': 'Target',
      'trace.main': 'Main',
      'trace.curve': 'curve',
      'trace.top': 'Top',
      'trace.hook': 'hook',
      'trace.tail': 'Tail',
      'trace.loop': 'loop',
      'trace.legend': 'Legend',
      'trace.legend_guide': 'Guide',
      'trace.legend_correct': 'Correct',
      'trace.legend_off_path': 'Off path',
      'trace.strokes': 'Strokes',
      'trace.hint': 'Hint',
      'trace.clear': 'Clear',

      // Freehand Practice
      'freehand.top_label': 'freehand',
      'freehand.char_sub': 'Write ᜆ (Ta) without guidelines',
      'freehand.hint': 'Write here using your finger or mouse',
      'freehand.tools_pen': 'Pen Tool',
      'freehand.tools_color': 'Color',
      'freehand.tools_size': 'Size',
      'freehand.btn_submit': 'Submit for AI Recognition',
      'freehand.ref_btn': 'View Reference Model',
      'freehand.overlay_title': 'Standard Form of ᜆ (Ta)',

      // feedback
      'feedback.top_label': 'Writing feedback',
      'feedback.title': 'AI Stroke Recognition Analysis',
      'feedback.overall_match': 'Overall Match',
      'feedback.your_writing': 'Your Stroke',
      'feedback.standard_char': 'Standard Form',
      'feedback.shape': 'Shape Accuracy',
      'feedback.proportion': 'Proportion',
      'feedback.flow': 'Stroke Flow',
      'feedback.lower_part': 'Lower Segment',
      'feedback.rec_title': 'AI Recommendation',
      'feedback.rec_body': 'Strengthen the bottom curve of the character. The base of "ᜆ" should be more compact and rounded for optimal character recognition.',
      'feedback.btn_retry': 'Try Writing Again',
      'feedback.btn_quiz': 'Continue to Assessment Quiz',
      'feedback.next_up': 'Next Activity: Recognition Quiz',

      // Quiz & Flashcard
      'quiz.top_label': 'Baybayin Knowledge Assessment',
      'quiz.mode_quiz': 'Quiz Mode',
      'quiz.mode_flash': 'Flashcards',
      'quiz.question_title': 'What sound does this character make?',
      'quiz.question_sub': '"What sound does this character make?"',
      'quiz.flash_hint': 'Tap the card to reveal the answer',
      'quiz.timer': 'Time',
      'quiz.correct': 'Correct',
      'quiz.wrong': 'Incorrect',
      'quiz.next': 'Next Question',
      'quiz.complete_overlay_title': 'Quiz Completed!',
      'quiz.complete_overlay_desc': 'View your final score, detailed breakdown, and earned badges.',
      'quiz.btn_see_results': 'View Detailed Results',

      // Quiz Results & Badges
      'results.top_label': 'Quiz Results & Mastery',
      'results.hero_title': 'Congratulations! 🎉',
      'results.hero_sub': 'You successfully completed the Level 3 assessment!',
      'results.score_title': 'Assessment Summary',
      'results.correct_answers': 'Correct Answers',
      'results.wrong_answers': 'Wrong Answers',
      'results.total_time': 'Total Time',
      'results.badge_earned': 'New Badge Unlocked!',
      'results.badge_name': 'Baybayin Scribe',
      'results.badge_desc': 'Achieved mastery and speed in writing and recognition.',
      'results.btn_next_level': 'Return to Dashboard',
      'results.btn_retake': 'Retake Assessment',
      'results.review_title': 'Review Missed Questions & Explanations',

      // library
      'lib.top_label': 'library',
      'lib.search_placeholder': 'Search character or romanized sound...',
      'lib.tab_all': 'All',
      'lib.tab_vowels': 'Vowels',
      'lib.tab_consonants': 'Consonants',
      'lib.tab_kudlit': 'Kudlits',
      'lib.mastered': 'Mastered',
      'lib.in_progress': 'In Progress',
      'lib.locked': 'Locked',
      'lib.sheet_kudlit_title': 'Kudlit Variations',
      'lib.sheet_example_title': 'Sample Vocabulary',
      'lib.sheet_practice_btn': 'Practice Now',

      // Student profile and settings
      'profile.preferences_title': 'Preferences',
      'profile.preferences_description': 'These settings are saved on this device.',
      'profile.language_title': 'Language',
      'profile.language_description': 'Interface language',
      'profile.sound_title': 'Sounds',
      'profile.sound_description': 'Play feedback sounds',
      'profile.motion_title': 'Reduce motion',
      'profile.motion_description': 'Limit animations',
      'profile.password_title': 'Security',
      'profile.password_description': 'Change the password you use to sign in.',
      'profile.password_open': 'Change Password',
      'profile.password_dialog_title': 'Change Password',
      'profile.password_dialog_description': 'An internet connection and your current password are required to confirm this change.',
      'profile.password_current': 'Current password',
      'profile.password_new': 'New password',
      'profile.password_confirm': 'Confirm new password',
      'profile.password_save': 'Save New Password',
      'profile.password_saving': 'Saving…',
      'profile.cancel': 'Cancel',
      'profile.offline_password': 'Password changes are unavailable offline.',
      'profile.logout_title': 'Log out',
      'profile.logout_description': 'Are you sure you want to log out of this account?',
      'profile.logout_button': 'Log out',
      'profile.logout_error': 'Could not complete server sign-out. The saved session has been removed from this device.',
      'profile.logout_local_success': 'You are signed out on this device.',
      'profile.go_to_login': 'Go to sign in',
      'practice.freehand_title': 'Freehand Practice',
      'practice.lesson_title': 'Lesson Practice',
      'practice.next_description': 'When you are ready, continue to the assessment to complete this lesson.',
      'practice.continue_assessment': 'Continue to Assessment',

      // Teacher / Admin Dashboard
      'teacher.top_label': 'Teacher / Admin Dashboard',
      'teacher.admin_badge': 'Teacher / Administrator',
      'teacher.welcome': 'Welcome, Teacher',
      'teacher.subtitle': 'Senior High School Filipino Coordinator · Class Performance Monitoring',
      'teacher.tab_overview': 'Overview',
      'teacher.tab_students': 'Students',
      'teacher.tab_quizzes': 'Assessments',
      'teacher.tab_analytics': 'Analytics',
      'teacher.tab_announcements': 'Announcements',
      'teacher.stat_total_students': 'Enrolled Students',
      'teacher.stat_completion_rate': 'Completion Rate',
      'teacher.stat_avg_score': 'Average Score',
      'teacher.stat_at_risk': 'Needs Intervention',
      'teacher.btn_export': 'Export Class Report (PDF/Excel)',
      'teacher.student_table_title': 'Student Progress Roster',
      'teacher.col_name': 'Student Name',
      'teacher.col_grade': 'Grade & Section',
      'teacher.col_progress': 'Progress',
      'teacher.col_score': 'Avg. Score',
      'teacher.col_status': 'Status',
      'teacher.status_active': 'On Track',
      'teacher.status_needs_help': 'Needs Help',
      'teacher.btn_view_student': 'View Record',
    }
  };

  const translationTextSources = new WeakMap();

  // ─────────────────────────────────────────────────────────────
  // 2. STATE & STORAGE HELPERS
  // ─────────────────────────────────────────────────────────────
  const BaybayinApp = {
    // Current Language: 'fil' or 'en'
    getLang() {
      return localStorage.getItem('baybayin_lang') || 'fil';
    },

    setLang(lang) {
      if (lang !== 'fil' && lang !== 'en') lang = 'fil';
      localStorage.setItem('baybayin_lang', lang);
      document.documentElement.setAttribute('lang', lang);
      BaybayinApp.applyTranslations();
      BaybayinApp.updateLangButtons();
    },

    toggleLang() {
      const next = BaybayinApp.getLang() === 'fil' ? 'en' : 'fil';
      BaybayinApp.setLang(next);
      BaybayinApp.playSound('click');
    },

    // Session & User
    getUser() {
      try {
        const u = localStorage.getItem('baybayin_user');
        return u ? JSON.parse(u) : null;
      } catch (e) {
        console.error('Could not read the cached profile', e);
        return null;
      }
    },

    setUser(user) {
      localStorage.setItem('baybayin_user', JSON.stringify(user));
    },

    logout() {
      BaybayinApp.playSound('click');
      const signOut = window.SulatBackend?.signOut();
      Promise.resolve(signOut)
        .catch(error => console.error('Could not sign out', error))
        .finally(() => {
          window.location.href = new URL('../login/index.html', window.location.href).href;
        });
    },

    showOfflineDialog(featureName) {
      const existing = document.getElementById('baybayin-offline-dialog');
      if (existing) existing.remove();
      const lang = BaybayinApp.getLang();
      const title = lang === 'en' ? 'Internet connection needed' : 'Kailangan ng internet';
      const description = lang === 'en'
        ? `${featureName || 'This feature'} needs an internet connection to work. Your downloaded lessons, characters, practice, and flashcards are still available.`
        : `Kailangan ng internet ang ${featureName || 'feature na ito'} upang gumana. Available pa rin ang naka-download na mga aralin, karakter, pagsasanay, at flashcard.`;
      const dialog = document.createElement('dialog');
      dialog.id = 'baybayin-offline-dialog';
      dialog.className = 'baybayin-offline-dialog';
      dialog.setAttribute('aria-labelledby', 'baybayin-offline-title');
      dialog.innerHTML = `
        <div class="baybayin-offline-card">
          <div class="baybayin-offline-icon" aria-hidden="true"><i class="fas fa-wifi"></i></div>
          <h2 id="baybayin-offline-title">${title}</h2>
          <p>${description}</p>
          <button type="button" id="baybayin-offline-close">${lang === 'en' ? 'Got it' : 'Sige'}</button>
        </div>`;
      document.body.appendChild(dialog);
      dialog.querySelector('#baybayin-offline-close').addEventListener('click', () => dialog.close());
      dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
      if (typeof dialog.showModal === 'function') dialog.showModal();
      else {
        dialog.setAttribute('open', '');
        dialog.style.display = 'grid';
      }
    },

    requireOnline(featureName) {
      if (navigator.onLine !== false) return true;
      BaybayinApp.showOfflineDialog(featureName);
      return false;
    },

    // ─────────────────────────────────────────────────────────────
    // 3. SOUND SYNTHESIZER (No external MP3 files needed!)
    // ─────────────────────────────────────────────────────────────
    audioCtx: null,
    getAudioContext() {
      if (!BaybayinApp.audioCtx) {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (AudioContext) {
          BaybayinApp.audioCtx = new AudioContext();
        }
      }
      if (BaybayinApp.audioCtx && BaybayinApp.audioCtx.state === 'suspended') {
        BaybayinApp.audioCtx.resume();
      }
      return BaybayinApp.audioCtx;
    },

    playSound(type) {
      if (localStorage.getItem('baybayin_sound_enabled') === 'false') return;
      const ctx = BaybayinApp.getAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      if (type === 'correct' || type === 'success') {
        // Cheerful ascending major chime
        [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now + i * 0.08);
          gain.gain.setValueAtTime(0.18, now + i * 0.08);
          gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.3);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + i * 0.08);
          osc.stop(now + i * 0.08 + 0.35);
        });
      } else if (type === 'error' || type === 'wrong') {
        // Low warm double-thud
        [220, 180].forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, now + i * 0.12);
          gain.gain.setValueAtTime(0.2, now + i * 0.12);
          gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.12 + 0.2);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + i * 0.12);
          osc.stop(now + i * 0.12 + 0.25);
        });
      } else if (type === 'click') {
        // Subtle crisp click
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(800, now);
        osc.frequency.exponentialRampToValueAtTime(400, now + 0.04);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.05);
      } else if (type === 'streak' || type === 'xp') {
        // Harp glitter
        [440, 554.37, 659.25, 880].forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now + i * 0.06);
          gain.gain.setValueAtTime(0.15, now + i * 0.06);
          gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.06 + 0.25);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + i * 0.06);
          osc.stop(now + i * 0.06 + 0.3);
        });
      }
    },

    // Baybayin sound / word pronunciation simulator
    speakWord(wordText, fallbackText) {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(wordText || fallbackText || 'Ta');
        utterance.rate = 0.85;
        utterance.pitch = 1.05;
        utterance.lang = BaybayinApp.getLang() === 'en' ? 'en-US' : 'fil-PH';
        window.speechSynthesis.speak(utterance);
      } else {
        BaybayinApp.playSound('correct');
      }
    },

    // ─────────────────────────────────────────────────────────────
    // 4. RELATIVE PATH RESOLVER
    // ─────────────────────────────────────────────────────────────
    resolvePath(targetRelativeFromRoot) {
      const currentPath = window.location.pathname.replace(/\\/g, '/');
      const inSubfolder = currentPath.includes('../splash/') ||
                          currentPath.includes('../login/') ||
                          currentPath.includes('../home/') ||
                          currentPath.includes('../lesson/') ||
                          currentPath.includes('../tracing/') ||
                          currentPath.includes('../freehand/') ||
                          currentPath.includes('../feedback/') ||
                          currentPath.includes('../quiz/') ||
                          currentPath.includes('../results/') ||
                          currentPath.includes('../library/') ||
                          currentPath.includes('../teacher/');
      if (inSubfolder) {
        return '../' + targetRelativeFromRoot;
      }
      return targetRelativeFromRoot;
    },

    // ─────────────────────────────────────────────────────────────
    // 5. TRANSLATION ENGINE & DOM SYNC
    // ─────────────────────────────────────────────────────────────
    applyTranslations() {
      const lang = BaybayinApp.getLang();
      const dict = I18N[lang] || I18N.fil;

      // 1. Exact data-i18n attributes
      document.querySelectorAll('[data-i18n]:not([data-i18n-ignore])').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (dict[key]) {
          if (el.dataset.i18nHtml === 'true') {
            if (el.innerHTML !== dict[key]) el.innerHTML = dict[key];
          } else if (el.textContent !== dict[key]) {
            el.textContent = dict[key];
          }
        }
      });

      // 2. Placeholder attributes
      document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
        const key = el.getAttribute('data-i18n-placeholder');
        if (dict[key] && el.getAttribute('placeholder') !== dict[key]) {
          el.setAttribute('placeholder', dict[key]);
        }
      });

      document.querySelectorAll('input[placeholder], textarea[placeholder]').forEach(el => {
        const key = el.getAttribute('data-i18n-placeholder');
        if (!key) {
          const placeholder = el.getAttribute('placeholder');
          el.dataset.baybayinPlaceholderSource ||= placeholder || '';
        }
      });

      // 3. Bidirectional text translation map for entire DOM
      const translationPairs = [
        ['Guro Dashboard', 'Teacher Dashboard'],
        ['Pumili ng papel', 'Select Role'],
        ['Mag-aaral', 'Student'],
        ['Guro / Admin', 'Teacher / Admin'],
        ['Pangalan ng Gumagamit', 'Username'],
        ['Nakalimutan ang password?', 'Forgot password?'],
        ['Mag-log in', 'Log In'],
        ['Mag-log In', 'Log In'],
        ['Pumasok', 'Sign In'],
        ['Magandang umaga! 🌅', 'Good morning! 🌅'],
        ['Magandang araw,', 'Good day,'],
        ['Patuloy nating pag-aralan ang Baybayin ngayon.', "Let's continue learning Baybayin today."],
        ['✨ Araw-araw na Hamon', '✨ Daily Challenge'],
        ["Isulat ang 'Ka'", "Write 'Ka'"],
        ['Huluin at isulat ang karakter na ito', 'Trace and write this character'],
        ['Simulan Na →', 'Start Now →'],
        ['Araw Streak', 'Day Streak'],
        ['Natutunan', 'Learned'],
        ['Mga Badge', 'Badges'],
        ['Iyong Pag-unlad', 'Your Progress'],
        ['Tingnan lahat', 'View all'],
        ['Kasalukuyang Antas', 'Current Level'],
        ['Kabuuang Pag-unlad', 'Overall Progress'],
        ['kumpleto', 'completed'],
        ['Mga Antas', 'Levels'],
        ['Natapos na!', 'Completed!'],
        ['Ipagpatuloy →', 'Continue →'],
        ['Naka-lock pa', 'Still locked'],
        ['Subukan Muli', 'Try Again'],
        ['Bumalik', 'Back'],
        ['Susunod', 'Next'],
        ['Magpatuloy', 'Continue'],
        ['Isumite', 'Submit'],
        ['I-clear', 'Clear'],
        ['I-undo', 'Undo'],
        ['Handa na Ako', "I'm Ready"],
        ['Magsanay — Practice Now', 'Practice Now'],
        ['Pumunta sa Susunod na Level', 'Proceed to Next Level'],
        ['Tingnan ang Mga Parangal', 'View Awards & Badges'],
        ['Suriin ang Mga Pagkakamali', 'Review Mistakes'],
        ['Lahat', 'All'],
        ['Patinig', 'Vowels'],
        ['Katinig', 'Consonants'],
        ['Kudlit', 'Kudlits'],
        ['Naisakatuparan', 'Mastered'],
        ['Sa Proseso', 'In Progress'],
        ['Naka-lock', 'Locked'],
        ['Araw ng Pagsasanay', 'Day Streak'],
        ['Kabuuang XP', 'Total XP'],
        ['Ranggo sa Klase', 'Class Rank'],
        ['Pangkalahatan', 'Overview'],
        ['Mga Mag-aaral', 'Students'],
        ['Pagsusuri', 'Analytics'],
        ['Mga Anunsyo', 'Announcements'],
        ['Mga Mensahe', 'Announcements'],
        ['I-export ang Ulat', 'Export Report'],
        ['I-export ang Ulat (PDF/Excel)', 'Export Report (PDF/Excel)'],
        ['Handa ka na bang subukan ang pagsulat?', 'Are you ready to practice writing?'],
        ['Iyong Sulat', 'Your Writing'],
        ['Tamang Anyo', 'Standard Form'],
        ['Isinulat mo', 'Written by you'],
        ['Inyong Guhit', 'Your Stroke'],
        ['Perpektong Sulat', 'Standard Form'],
        ['Pamantayan', 'Standard'],
        ['Detalye ng Pagsukat', 'Measurement Details'],
        ['Hugis', 'Shape'],
        ['Proporsyon', 'Proportion'],
        ['Kaayusan', 'Stroke Flow'],
        ['Ibabang Bahagi', 'Lower Segment'],
        ['Rekomendasyon', 'Recommendation'],
        ['Magpatuloy sa Quiz', 'Continue to Quiz'],
        ['Susunod Na', 'Next Up'],
        ['Pagsusulit: Pagsusulat ng "ᜆ"', 'Quiz: Writing "ᜆ"'],
        ['Anong tunog ang karakter na ito?', 'What sound does this character make?'],
        ['Pindutin ang karakter para makita ang sagot', 'Tap the character to reveal the answer'],
        ['Pagsusulit', 'Quiz'],
        ['Pagtatasa', 'Assessment'],
        ['Tama', 'Correct'],
        ['Mali', 'Incorrect'],
        ['Oras', 'Time'],
        ['Pahiwatig', 'Hint'],
        ['Buod ng Pagsubok', 'Quiz Summary'],
        ['Tamang Sagot', 'Correct Answers'],
        ['Maling Sagot', 'Wrong Answers'],
        ['Kabuuang Oras', 'Total Time'],
        ['Bagong Badge na Nakuha!', 'New Badge Unlocked!'],
        ['Bihirang Badge', 'Rare Badge'],
        ['Mga Kudlit Variation', 'Kudlit Variations'],
        ['Halimbawang Salita', 'Sample Vocabulary'],
        ['Halimbawa', 'Example'],
        ['Tahanan', 'Home'],
        ['Karakter', 'Characters'],
        ['Pagsasanay', 'Practice'],
        ['Aking Tala', 'Profile'],
        ['Pangunahing Pahina', 'Dashboard'],
        ['Bumalik sa Dashboard', 'Return to Dashboard'],
        ['Matuto, Magsulat, Maglingkod sa Kultura', 'Learn, Write, and Serve the Culture'],
        ['Matuto at sumulat ng katutubong alpabeto', 'Learn and write the indigenous alphabet'],
        ['Ilagay ang iyong username', 'Enter your username'],
        ['Ilagay ang iyong password', 'Enter your password'],
        ['Ilagay ang buong pangalan', 'Enter your full name'],
        ['Ilagay ang baitang at pangkat', 'Enter grade and section'],
        ['Ilagay ang LRN', 'Enter your LRN'],
        ['Gumawa ng password', 'Create a password'],
        ['Uliting ilagay ang password', 'Re-enter your password'],
        ['Ipakita ang password', 'Show password'],
        ['Itago ang password', 'Hide password'],
        ['Password', 'Password'],
        ['PANGALAN NG GUMAGAMIT', 'USERNAME'],
        ['Pangalan ng Gumagamit', 'Username'],
        ['Malinaw', 'Clear'],
        ['halimbawa: juan_dc', 'e.g. juan_dc'],
        ['Minimum 8 na karakter', 'Minimum 8 characters'],
        ['Ulitin ang password', 'Repeat password'],
        ['Pakiusap punan ang field na ito.', 'Please fill out this field.'],
        ['Maling password. Subukan muli.', 'Incorrect password. Try again.'],
        ['Naglo-load...', 'Loading...'],
        ['Tandaan ako', 'Remember me'],
        ['Guro / Tagapangasiwa', 'Teacher / Admin'],
        ['Sign-in', 'Sign In'],
        ['Mag-log in', 'Log In'],
        ['Bumalik sa Dashboard', 'Back to Dashboard'],
        ['Guided Tracing', 'Guided Tracing'],
        ['Antas 3 · Trace It', 'Level 3 · Trace It'],
        ['Target', 'Target'],
        ['TARGET', 'TARGET'],
        ['Pangunahing kurba', 'Main curve'],
        ['Itaas na kawit', 'Top hook'],
        ['Buntot na loop', 'Tail loop'],
        ['Pangunahing', 'Main'],
        ['Itaas', 'Top'],
        ['Buntot', 'Tail'],
        ['curve', 'curve'],
        ['hook', 'hook'],
        ['loop', 'loop'],
        ['Legend', 'Legend'],
        ['LEGEND', 'LEGEND'],
        ['Gabay / Guide', 'Guide'],
        ['Tama / Correct', 'Correct'],
        ['Correct / Correct', 'Correct'],
        ['Mga Stroke', 'Strokes'],
        ['MGA STROKE', 'STROKES'],
        ['Mga Pagsubok', 'Attempts'],
        ['MGA PAGSUBOK', 'ATTEMPTS'],
        ['Pahiwatig', 'Hint'],
        ['PAHIWATIG', 'HINT'],
        ['I-clear', 'Clear'],
        ['I-CLEAR', 'CLEAR'],
        ['Handa Na', 'Ready'],
        ['Katumpakan', 'Accuracy'],
        ['Nakuhang XP', 'XP Earned'],
        ['Susunod na Character', 'Next Character'],
        ['Susunod na Characters', 'Next Characters'],
        ['Susunod na Characters', 'Next na Characters'],
        ['Ulitin', 'Retry'],
        ['Retry', 'Ulitin'],
        ['Hakbang 2/4', 'Step 2/4'],
        ['Sundan ang gabay na linya', 'Follow the guide line'],
        ['Sundan ang gabay sa linya • Iguhit ang bawat stroke ayon sa pagkakasunod-sunod', 'Follow the guide lines • Draw each stroke in order'],
        ['Stroke 1 ng 3', 'Stroke 1 of 3'],
        ['3 / 5 Pagsubok', '3 / 5 Attempts'],
        ['Maling landas / Off path', 'Off path'],
        ['Mga Stroke', 'Strokes'],
        ['Mga Pagsubok', 'Attempts'],
        ['Ipakita ang pahiwatig', 'Show hint'],
        ['I-clear ang canvas', 'Clear canvas'],
        ['Magaling! Subukan muli.', 'Great! Try again.'],
        ['Ang bawat pagsisikap ay nagdadala sa\'yo ng mas malapit sa tagumpay!', 'Every effort brings you closer to success!'],
        ['Magaling! Patuloy ka!', 'Great! Keep going!'],
        ['Napakahusay ng iyong pagsubok — isa pang hakbang!', 'Excellent attempt — one more step!'],
        ['Subukan muli. Kaya mo ito!', 'Try again. You can do it!'],
        ['Sundan nang mabuti ang gintong gabay na linya.', 'Carefully follow the gold guide line.'],
        ['Napakagaling! 🎉', 'Excellent! 🎉'],
        ['Naitrace mo ang karakter na', 'You traced the character'],
        ['✓ Tama! Magaling!', '✓ Correct! Great!'],
        ['✗ Subukan muli!', '✗ Try again!'],
        ['Tingnan ang Detalyadong Resulta at Badges →', 'View Detailed Results & Badges →']
      ];

      // Build complete bidirectional maps from the two dictionaries and manual pairs.
      const filToEn = new Map();
      const enToFil = new Map();
      Object.keys(I18N.fil).forEach(key => {
        const filText = I18N.fil[key];
        const enText = I18N.en[key];
        if (filText && enText) {
          filToEn.set(filText, enText);
          enToFil.set(enText, filText);
        }
      });
      translationPairs.forEach(([filText, enText]) => {
        filToEn.set(filText, enText);
        enToFil.set(enText, filText);
      });

      const replacePhrase = (text, sourceMap) => {
        const phrases = [...sourceMap.keys()].sort((a, b) => b.length - a.length);
        let result = text;
        for (const phrase of phrases) {
          if (phrase && result.includes(phrase)) {
            result = result.split(phrase).join(sourceMap.get(phrase));
          }
        }
        return result;
      };

      const translateText = text => {
        if (!text) return text;
        const map = lang === 'en' ? filToEn : enToFil;

        if (map.has(text)) return map.get(text);

        // English mode may translate known phrases inside a label.
        // Filipino mode uses exact known English labels to avoid corrupting mixed Filipino text.
        if (lang === 'en') return replacePhrase(text, map);
        return text;
      };

      // Translate leaf text nodes using their original text as the stable source.
      // Elements with data-i18n are handled by the exact dictionary above.
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      let textNode;
      while ((textNode = walker.nextNode())) {
        if (!textNode.textContent.trim()) continue;
        if (textNode.parentElement?.closest('script, style, [data-i18n], [data-i18n-placeholder], [data-i18n-ignore]')) continue;

        let original = translationTextSources.get(textNode);
        if (!original) {
          original = textNode.textContent;
          translationTextSources.set(textNode, original);
        }

        const translated = translateText(original.trim());
        const leading = original.match(/^\s*/)?.[0] || '';
        const trailing = original.match(/\s*$/)?.[0] || '';
        const nextText = `${leading}${translated}${trailing}`;
        if (textNode.textContent !== nextText) textNode.textContent = nextText;
      }

      // Translate placeholders and accessibility text even when no visible text exists.
      document.querySelectorAll('[placeholder]').forEach(el => {
        if (el.closest('[data-i18n-ignore]')) return;
        const source = el.dataset.baybayinPlaceholderSource || el.getAttribute('placeholder');
        el.dataset.baybayinPlaceholderSource ||= source;
        const translated = translateText(source);
        if (el.getAttribute('placeholder') !== translated) el.setAttribute('placeholder', translated);
      });
      document.querySelectorAll('[title], [aria-label]').forEach(el => {
        if (el.closest('[data-i18n-ignore]')) return;
        ['title', 'aria-label'].forEach(attr => {
          if (!el.hasAttribute(attr)) return;
          const sourceAttr = `baybayin${attr === 'aria-label' ? 'Aria' : 'Title'}Source`;
          const source = el.dataset[sourceAttr] || el.getAttribute(attr);
          el.dataset[sourceAttr] ||= source;
          const translated = translateText(source);
          if (el.getAttribute(attr) !== translated) el.setAttribute(attr, translated);
        });
      });
    },

    // ─────────────────────────────────────────────────────────────
    // 6. INJECT BILINGUAL SELECTOR IN TOP BAR
    // ─────────────────────────────────────────────────────────────
    injectLanguageToggle() {
      // Avoid duplicate injections
      if (document.getElementById('baybayinLangSwitch')) return;

      const lang = BaybayinApp.getLang();
      const currentPath = window.location.pathname.toLowerCase();
      const isSplash = currentPath.includes('splash');

      // Create stylish toggle element
      const switchWrap = document.createElement('div');
      switchWrap.id = 'baybayinLangSwitch';
      switchWrap.className = 'baybayin-lang-switch-wrap';
      const targetLanguage = lang === 'fil' ? 'en' : 'fil';
      const targetFlag = targetLanguage === 'fil' ? '🇵🇭' : '🇺🇸';
      const targetLabel = targetLanguage === 'fil' ? 'Tagalog' : 'English';
      switchWrap.innerHTML = `
        <button type="button" class="lang-toggle-btn" id="langToggleBtn" title="Switch Language / Magpalit ng Wika">
          <span class="lang-flag">${targetFlag}</span>
          <span class="lang-label" id="langToggleText">${targetLabel}</span>
          <i class="fas fa-globe lang-globe-icon"></i>
        </button>
      `;

      // Find top-bar or header
      const topBarRight = document.querySelector('.top-bar-right');
      const topBarCenter = document.querySelector('.top-bar-center');
      const topBar = document.querySelector('.top-bar');
      const heroHeader = document.querySelector('.hero-header');
      const topArea = document.querySelector('.top-area');

      if (topBarRight) {
        topBarRight.insertBefore(switchWrap, topBarRight.firstChild);
      } else if (topBar) {
        topBar.appendChild(switchWrap);
      } else if (topArea) {
        topArea.appendChild(switchWrap);
      } else if (heroHeader) {
        heroHeader.appendChild(switchWrap);
      } else {
        // Fallback: floating pill at top right of frame
        const frame = document.querySelector('.phone-frame') || document.body;
        switchWrap.classList.add('floating-lang-switch');
        frame.appendChild(switchWrap);
      }

      // Hook click
      const btn = document.getElementById('langToggleBtn');
      if (btn) {
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          BaybayinApp.toggleLang();
        });
      }
    },

    updateLangButtons() {
      const lang = BaybayinApp.getLang();
      const textEl = document.getElementById('langToggleText');
      const btn = document.getElementById('langToggleBtn');
      if (textEl && btn) {
        const targetLanguage = lang === 'fil' ? 'en' : 'fil';
        const flag = targetLanguage === 'fil' ? '🇵🇭' : '🇺🇸';
        const label = targetLanguage === 'fil' ? 'Tagalog' : 'English';
        btn.querySelector('.lang-flag').textContent = flag;
        textEl.textContent = label;
      }
    },

    // ─────────────────────────────────────────────────────────────
    // 7. GLOBAL BOTTOM NAV ROUTER
    // ─────────────────────────────────────────────────────────────
    wireBottomNavigation() {
      const path = window.location.pathname.toLowerCase();
      if (path.includes('/teacher/') || path.endsWith('/teacher/index.html')) return;

      const navItems = document.querySelectorAll('.bottom-nav .nav-item');
      if (!navItems || navItems.length === 0) return;

      navItems.forEach((item, index) => {
        const label = item.querySelector('.nav-label')?.textContent?.trim()?.toLowerCase() || '';

        // Determine destination based on label or index
        let dest = null;
        if (label === 'home' || index === 0) {
          dest = '../home/index.html';
          if (path.includes('student home')) item.classList.add('active');
        } else if (label === 'karakter' || label === 'characters' || index === 1) {
          dest = '../library/index.html';
          if (path.includes('character library')) item.classList.add('active');
        } else if (label === 'pagsasanay' || label === 'practice' || index === 2) {
          dest = '../freehand/index.html';
          if (path.includes('guided') || path.includes('freehand') || path.includes('recognition')) {
            item.classList.add('active');
          }
        } else if (label === 'pagtatasa' || label === 'assessment' || index === 3) {
          dest = '../quiz/index.html';
          if (path.includes('quiz')) item.classList.add('active');
        } else if (label === 'profile' || label === 'dashboard' || index === 4) {
          dest = '../profile/index.html';
          if (path.includes('/profile/')) item.classList.add('active');
        }

        const pageParams = new URLSearchParams(window.location.search);
        if (dest === '../freehand/index.html') {
          if (pageParams.has('lesson')) {
            dest += `?lesson=${encodeURIComponent(pageParams.get('lesson'))}`;
          } else if (pageParams.has('symbol')) {
            dest += `?${pageParams.toString()}`;
          }
        } else if (dest === '../quiz/index.html' && pageParams.has('lesson')) {
          dest += `?lesson=${encodeURIComponent(pageParams.get('lesson'))}`;
        }

        item.style.cursor = 'pointer';
        item.addEventListener('click', (e) => {
          e.preventDefault();
          BaybayinApp.playSound('click');

          if (dest) {
            window.location.href = BaybayinApp.resolvePath(dest);
          }
        });
      });
    },

    // ─────────────────────────────────────────────────────────────
    // 8. PROFILE & ROLE MODAL
    // ─────────────────────────────────────────────────────────────
    showProfileModal() {
      let modal = document.getElementById('baybayinProfileModal');
      const user = BaybayinApp.getUser() || { name: '', role: 'student', grade: '' };
      const lang = BaybayinApp.getLang();

      if (!modal) {
        modal = document.createElement('div');
        modal.id = 'baybayinProfileModal';
        modal.className = 'baybayin-profile-modal-overlay';
        document.body.appendChild(modal);
      }

      modal.innerHTML = `
        <div class="profile-modal-sheet">
          <div class="profile-modal-header">
            <div class="profile-avatar-large">
              ${user.role === 'teacher' ? '👩‍🏫' : '🎓'}
            </div>
            <h3 class="profile-user-name">${user.name || (lang === 'fil' ? 'Gumagamit' : 'User')}</h3>
            <span class="profile-role-badge">
              ${user.role === 'teacher' ? (lang === 'fil' ? 'Guro / Tagapangasiwa' : 'Teacher / Admin') : (lang === 'fil' ? 'Mag-aaral' : 'Student')}
            </span>
            <span class="profile-section-sub">${user.grade || user.section || ''}</span>
          </div>

          <div class="profile-actions-list">
            <button class="p-action-btn" id="modalToggleLangBtn">
              <i class="fas fa-language"></i>
              <span>${lang === 'fil' ? 'Palitan ang Wika (Switch to English)' : 'Change Language (Lumipat sa Tagalog)'}</span>
              <span class="p-badge-current">${lang === 'fil' ? '🇵🇭 Tagalog' : '🇺🇸 English'}</span>
            </button>

            <button class="p-action-btn" id="modalSettingsBtn">
              <i class="fas fa-gear"></i>
              <span>${lang === 'fil' ? 'Mga Setting' : 'Settings'}</span>
            </button>

            <button class="p-action-btn logout" id="modalLogoutBtn">
              <i class="fas fa-arrow-right-from-bracket"></i>
              <span>${lang === 'fil' ? 'Lumabas / Mag-log out' : 'Log Out'}</span>
            </button>
          </div>

          <button class="profile-modal-close-btn" id="modalCloseBtn">
            ${lang === 'fil' ? 'Isara' : 'Close'}
          </button>
        </div>
      `;

      modal.classList.add('visible');

      document.getElementById('modalCloseBtn')?.addEventListener('click', () => {
        modal.classList.remove('visible');
      });
      modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.classList.remove('visible');
      });

      document.getElementById('modalToggleLangBtn')?.addEventListener('click', () => {
        BaybayinApp.toggleLang();
        BaybayinApp.showProfileModal();
      });
      document.getElementById('modalSettingsBtn')?.addEventListener('click', () => {
        window.location.href = BaybayinApp.resolvePath('../profile/index.html'); // Refresh modal
      });

      document.getElementById('modalLogoutBtn')?.addEventListener('click', () => {
        BaybayinApp.logout();
      });
    },

    // ─────────────────────────────────────────────────────────────
    // 9. WIRE TOP BACK BUTTONS AUTOMATICALLY
    // ─────────────────────────────────────────────────────────────
    wireBackButtons() {
      const backBtns = document.querySelectorAll('.back-btn, #backBtn');
      if (!backBtns || backBtns.length === 0) return;

      const path = window.location.pathname.toLowerCase();

      backBtns.forEach(btn => {
        btn.style.cursor = 'pointer';
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          BaybayinApp.playSound('click');

          if (path.includes('lesson screen')) {
            window.location.href = BaybayinApp.resolvePath('../home/index.html');
          } else if (path.includes('guided character tracing')) {
            window.location.href = BaybayinApp.resolvePath('../lesson/index.html');
          } else if (path.includes('freehand writing practice')) {
            window.location.href = BaybayinApp.resolvePath('../tracing/index.html');
          } else if (path.includes('recognition feedback')) {
            window.location.href = BaybayinApp.resolvePath('../freehand/index.html');
          } else if (path.includes('quiz _ flashcard')) {
            window.location.href = BaybayinApp.resolvePath('../home/index.html');
          } else if (path.includes('quiz results')) {
            window.location.href = BaybayinApp.resolvePath('../home/index.html');
          } else if (path.includes('character library')) {
            window.location.href = BaybayinApp.resolvePath('../home/index.html');
          } else {
            // Default browser back or home
            if (window.history.length > 1) {
              window.history.back();
            } else {
              window.location.href = BaybayinApp.resolvePath('../home/index.html');
            }
          }
        });
      });
    },

    // ─────────────────────────────────────────────────────────────
    // 10. INJECT SHARED STYLES
    // ─────────────────────────────────────────────────────────────
    injectStyles() {
      if (document.getElementById('baybayinSharedStyles')) return;
      const style = document.createElement('style');
      style.id = 'baybayinSharedStyles';
      style.textContent = `
        .baybayin-offline-dialog {
          width: min(390px, calc(100vw - 32px));
          max-width: calc(100vw - 32px);
          margin: auto;
          padding: 0;
          border: 0;
          border-radius: 20px;
          background: transparent;
          color: #1A1F4E;
          box-shadow: 0 20px 60px rgba(15,23,42,.28);
        }
        .baybayin-offline-dialog::backdrop { background: rgba(15,23,42,.55); }
        .baybayin-offline-card {
          padding: 24px;
          border: 1px solid #E5C982;
          border-radius: 20px;
          background: #FFFDF7;
          text-align: center;
        }
        .baybayin-offline-icon {
          display: grid;
          place-items: center;
          width: 54px;
          height: 54px;
          margin: 0 auto 14px;
          border: 1px solid #E5C982;
          border-radius: 17px;
          background: #FFF4D8;
          color: #76520E;
          font-size: 20px;
        }
        .baybayin-offline-card h2 { margin: 0 0 8px; font-size: 18px; }
        .baybayin-offline-card p {
          margin: 0 0 18px;
          color: #64748B;
          font-size: 13px;
          line-height: 1.55;
        }
        .baybayin-offline-card button {
          width: 100%;
          min-height: 46px;
          border: 1px solid #E5C982;
          border-radius: 11px;
          background: #FFF4D8;
          color: #76520E;
          font: 800 14px 'Poppins', sans-serif;
          cursor: pointer;
        }

        /* ── BILINGUAL TOGGLE BUTTON ── */
        .baybayin-lang-switch-wrap {
          display: inline-flex;
          align-items: center;
          margin-right: 6px;
          z-index: 1000;
        }

        .lang-toggle-btn {
          display: flex;
          align-items: center;
          gap: 3px;
          background: rgba(245, 200, 66, 0.16);
          border: 1.5px solid rgba(245, 200, 66, 0.5);
          color: #F5C842;
          padding: 5px 6px;
          border-radius: 20px;
          font-family: 'Poppins', sans-serif;
          font-size: 10px;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
          box-shadow: 0 2px 8px rgba(0,0,0,0.15);
          user-select: none;
        }

        .lang-toggle-btn:hover {
          background: rgba(245, 200, 66, 0.28);
          border-color: #F5C842;
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(245, 200, 66, 0.25);
        }

        .lang-toggle-btn:active {
          transform: scale(0.96);
        }

        .lang-flag {
          font-size: 13px;
          line-height: 1;
        }

        .lang-globe-icon {
          font-size: 10px;
          opacity: 0.85;
          margin-left: 2px;
        }

        .floating-lang-switch {
          position: absolute;
          top: 18px;
          right: 18px;
          z-index: 9999;
        }

        /* ── PROFILE MODAL ── */
        .baybayin-profile-modal-overlay {
          position: fixed;
          inset: 0;
          background: rgba(15, 18, 48, 0.7);
          backdrop-filter: blur(6px);
          z-index: 10000;
          display: flex;
          align-items: flex-end;
          justify-content: center;
          opacity: 0;
          pointer-events: none;
          transition: opacity 0.25s ease;
        }

        .baybayin-profile-modal-overlay.visible {
          opacity: 1;
          pointer-events: auto;
        }

        .profile-modal-sheet {
          width: 100%;
          max-width: 430px;
          background: #FFFFFF;
          border-radius: 24px 24px 0 0;
          padding: 24px 20px 32px;
          box-shadow: 0 -10px 40px rgba(0,0,0,0.3);
          transform: translateY(100%);
          transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1);
          color: #1A1F4E;
          font-family: 'Inter', sans-serif;
        }

        .baybayin-profile-modal-overlay.visible .profile-modal-sheet {
          transform: translateY(0);
        }

        .profile-modal-header {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          margin-bottom: 18px;
        }

        .profile-avatar-large {
          width: 68px;
          height: 68px;
          border-radius: 50%;
          background: linear-gradient(135deg, #C9972B 0%, #F5C842 100%);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 32px;
          margin-bottom: 8px;
          box-shadow: 0 4px 14px rgba(201, 151, 43, 0.35);
        }

        .profile-user-name {
          font-family: 'Poppins', sans-serif;
          font-size: 18px;
          font-weight: 800;
          color: #1A1F4E;
          margin-bottom: 4px;
        }

        .profile-role-badge {
          display: inline-block;
          background: rgba(201, 151, 43, 0.15);
          color: #9A6B0A;
          font-size: 11px;
          font-weight: 700;
          padding: 3px 12px;
          border-radius: 12px;
          margin-bottom: 4px;
        }

        .profile-section-sub {
          font-size: 11px;
          color: #64748B;
        }

        .profile-stats-row {
          display: flex;
          gap: 10px;
          margin-bottom: 20px;
        }

        .p-stat-val {
          font-family: 'Poppins', sans-serif;
          font-weight: 800;
          font-size: 14px;
          color: #1A1F4E;
        }

        .p-stat-lbl {
          font-size: 10px;
          color: #64748B;
          font-weight: 600;
        }

        .profile-actions-list {
          display: flex;
          flex-direction: column;
          gap: 10px;
          margin-bottom: 18px;
        }

        .p-action-btn {
          display: flex;
          align-items: center;
          gap: 12px;
          width: 100%;
          padding: 13px 16px;
          border-radius: 14px;
          border: 1.5px solid #E2E8F0;
          background: #F8FAFC;
          font-family: 'Poppins', sans-serif;
          font-size: 12px;
          font-weight: 600;
          color: #1A1F4E;
          cursor: pointer;
          transition: all 0.15s ease;
          text-align: left;
        }

        .p-action-btn:hover {
          background: #F1F5F9;
          border-color: #CBD5E1;
        }

        .p-action-btn i {
          font-size: 15px;
          color: #C9972B;
          width: 20px;
          text-align: center;
        }

        .p-badge-current {
          margin-left: auto;
          font-size: 11px;
          font-weight: 700;
          color: #C9972B;
        }

        .p-action-btn.logout {
          color: #EF4444;
          border-color: rgba(239, 68, 68, 0.2);
          background: #FEF2F2;
        }

        .p-action-btn.logout i {
          color: #EF4444;
        }

        .profile-modal-close-btn {
          width: 100%;
          padding: 12px;
          border-radius: 14px;
          background: #E2E8F0;
          border: none;
          font-family: 'Poppins', sans-serif;
          font-weight: 700;
          font-size: 13px;
          color: #475569;
          cursor: pointer;
        }

        .profile-modal-close-btn:hover {
          background: #CBD5E1;
        }
      `;
      document.head.appendChild(style);
    },

    // ─────────────────────────────────────────────────────────────
    // 11. INITIALIZATION
    // ─────────────────────────────────────────────────────────────
    init() {
      BaybayinApp.injectStyles();
      BaybayinApp.injectLanguageToggle();
      BaybayinApp.applyTranslations();
      document.querySelector('.phone-frame')?.classList.toggle(
        'has-bottom-nav',
        Boolean(document.querySelector('.bottom-nav'))
      );

      if (localStorage.getItem('baybayin_reduce_motion') === 'true') {
        const reducedMotionStyle = document.createElement('style');
        reducedMotionStyle.textContent = '*, *::before, *::after { scroll-behavior: auto !important; animation-duration: .01ms !important; transition-duration: .01ms !important; }';
        document.head.appendChild(reducedMotionStyle);
      }

      const path = window.location.pathname.toLowerCase();
      if (!path.includes('/login/') && !path.includes('/splash/') && !path.includes('/admin/')) {
        window.SulatBackend?.getUser().then(user => {
          if (!user) {
            window.location.replace(BaybayinApp.resolvePath('../login/index.html'));
          } else if (user.role === 'admin' && !path.includes('/teacher/')) {
            window.location.replace(BaybayinApp.resolvePath('../admin/index.html'));
          } else if (user.role === 'teacher' && !path.includes('/teacher/')) {
            window.location.replace(BaybayinApp.resolvePath('../teacher/index.html'));
          } else if (user.role === 'student' && path.includes('/teacher/')) {
            window.location.replace(BaybayinApp.resolvePath('../home/index.html'));
          }
        }).catch(error => {
          console.error('Could not validate the current session', error);
          window.location.replace(BaybayinApp.resolvePath('../login/index.html'));
        });
      }

      if (!BaybayinApp.translationObserver) {
        let translationFrame = null;
        BaybayinApp.translationObserver = new MutationObserver(() => {
          if (translationFrame) cancelAnimationFrame(translationFrame);
          translationFrame = requestAnimationFrame(() => BaybayinApp.applyTranslations());
        });
        BaybayinApp.translationObserver.observe(document.body, {
          childList: true,
          characterData: true,
          subtree: true,
        });
      }

      BaybayinApp.wireBottomNavigation();
      BaybayinApp.wireBackButtons();

      // Avatar click in top bar opens profile
      document.querySelectorAll('.avatar-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          BaybayinApp.playSound('click');
          BaybayinApp.showProfileModal();
        });
      });
    }
  };

  // Expose to window
  window.BaybayinApp = BaybayinApp;

  // Auto-run on DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', BaybayinApp.init);
  } else {
    BaybayinApp.init();
  }
})();
