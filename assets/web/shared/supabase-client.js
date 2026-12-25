(function () {
  'use strict';

  const config = window.SULAT_BAYBAYIN_SUPABASE;
  const SESSION_KEY = 'baybayin_auth_session';
  const USER_KEY = 'baybayin_user';
  const COURSE_CACHE_KEY = 'baybayin_course_cache';
  const LESSON_DETAILS = Object.freeze({
    'how-baybayin-works': { symbol: 'ᜊ', reading: 'BA', detail: 'Ang katinig na walang kudlit ay may likas na tunog na A. Halimbawa, ang ᜊ ay binabasa bilang BA.', variant: 'ᜊᜒ', variantReading: 'BI / BE', example: 'ᜊᜓ', exampleReading: 'BO / BU' },
    'vowel-characters': { symbol: 'ᜀ ᜁ ᜂ', reading: 'A · I/E · U/O', detail: 'May tatlong patinig na karakter: ᜀ para sa A, ᜁ para sa I/E, at ᜂ para sa U/O.', variant: 'ᜁ', variantReading: 'I / E', example: 'ᜂ', exampleReading: 'U / O' },
    'ta-sound': { symbol: 'ᜆ', reading: 'TA', detail: 'Ang ᜆ ay katinig na TA kapag walang kudlit. Ang tunog nito ay nagbabago kapag nilagyan ng kudlit.', variant: 'ᜆᜒ', variantReading: 'TI / TE', example: 'ᜆᜓ', exampleReading: 'TU / TO' },
    'first-syllables': { symbol: 'ᜊᜒ', reading: 'BI / BE', detail: 'Pagsamahin ang katinig at kudlit sa itaas upang basahin ang pantig na may I/E.', variant: 'ᜊ', variantReading: 'BA', example: 'ᜊᜓ', exampleReading: 'BU / BO' },
    'first-sounds-checkpoint': { symbol: 'ᜀ ᜊ ᜃ', reading: 'A · BA · KA', detail: 'Balikan ang mga patinig at unang katinig na napag-aralan.', variant: 'ᜆ', variantReading: 'TA', example: 'ᜄ', exampleReading: 'GA' },
    'ba-sound': { symbol: 'ᜊ', reading: 'BA', detail: 'Ang ᜊ ay katinig na BA kapag walang kudlit.', variant: 'ᜊᜒ', variantReading: 'BI / BE', example: 'ᜊᜓ', exampleReading: 'BU / BO' },
    'ka-sound': { symbol: 'ᜃ', reading: 'KA', detail: 'Ang ᜃ ay katinig na KA kapag walang kudlit.', variant: 'ᜃᜒ', variantReading: 'KI / KE', example: 'ᜃᜓ', exampleReading: 'KU / KO' },
    'da-sound': { symbol: 'ᜇ', reading: 'DA / RA', detail: 'Ang ᜇ ay ginagamit para sa DA o RA; ang pagbasa ay nakabatay sa salita at bigkas.', variant: 'ᜇᜒ', variantReading: 'DI / RI', example: 'ᜇᜓ', exampleReading: 'DU / RU' },
    'nga-sound': { symbol: 'ᜅ', reading: 'NGA', detail: 'Ang ᜅ ay isang katinig para sa tunog na NGA.', variant: 'ᜅᜒ', variantReading: 'NGI / NGE', example: 'ᜅᜓ', exampleReading: 'NGU / NGO' },
    'consonant-checkpoint': { symbol: 'ᜊ ᜃ ᜇ ᜄ', reading: 'BA · KA · DA/RA · GA', detail: 'Kilalanin at paghambingin ang iba’t ibang katinig ayon sa kanilang tunog.', variant: 'ᜉ', variantReading: 'PA', example: 'ᜐ', exampleReading: 'SA' },
    'kudlit-upper': { symbol: 'ᜊᜒ', reading: 'BI / BE', detail: 'Ang kudlit sa itaas ng katinig ay nagpapalit ng likas na A tungo sa I/E.', variant: 'ᜃᜒ', variantReading: 'KI / KE', example: 'ᜇᜒ', exampleReading: 'DI / RI' },
    'kudlit-lower': { symbol: 'ᜊᜓ', reading: 'BU / BO', detail: 'Ang kudlit sa ibaba ng katinig ay nagpapalit ng likas na A tungo sa U/O.', variant: 'ᜃᜓ', variantReading: 'KU / KO', example: 'ᜇᜓ', exampleReading: 'DU / RU' },
    'place-the-kudlit': { symbol: 'ᜊᜒ ᜊᜓ', reading: 'BI/BE · BU/BO', detail: 'Piliin ang wastong posisyon ng kudlit: sa itaas para sa I/E at sa ibaba para sa U/O.', variant: 'ᜄᜒ', variantReading: 'GI / GE', example: 'ᜄᜓ', exampleReading: 'GU / GO' },
    'marked-syllables': { symbol: 'ᜃᜒ ᜃᜓ', reading: 'KI/KE · KU/KO', detail: 'Basahin ang mga pantig at pansinin kung nasa itaas o ibaba ang kudlit.', variant: 'ᜉᜒ', variantReading: 'PI / PE', example: 'ᜉᜓ', exampleReading: 'PU / PO' },
    'vowel-checkpoint': { symbol: 'ᜊ ᜊᜒ ᜊᜓ', reading: 'BA · BI/BE · BU/BO', detail: 'Ihambing ang likas na A sa mga pantig na binago ng kudlit.', variant: 'ᜋᜒ', variantReading: 'MI / ME', example: 'ᜋᜓ', exampleReading: 'MU / MO' },
    'blend-syllables': { symbol: 'ᜊᜒ ᜃ', reading: 'BI/BE · KA', detail: 'Pagdugtungin ang mga pantig sa tamang pagkakasunod upang makabuo ng tunog.', variant: 'ᜃᜒ', variantReading: 'KI / KE', example: 'ᜊᜓ', exampleReading: 'BU / BO' },
    'first-word': { symbol: 'ᜊᜆ', reading: 'BA · TA', detail: 'Hatiin ang salita sa mga pantig at basahin ang bawat karakter nang sunod-sunod.', variant: 'ᜊ', variantReading: 'BA', example: 'ᜆ', exampleReading: 'TA' },
    'words-with-kudlit': { symbol: 'ᜊᜒ ᜃᜓ', reading: 'BI/BE · KU/KO', detail: 'Gamitin ang kudlit para matukoy ang patinig sa bawat pantig ng salita.', variant: 'ᜊᜒ', variantReading: 'I / E', example: 'ᜃᜓ', exampleReading: 'U / O' },
    'build-a-word': { symbol: 'ᜃᜋ', reading: 'KA · MA', detail: 'Ayusin ang mga pantig upang mabuo at mabasa ang salita.', variant: 'ᜋᜒ', variantReading: 'MI / ME', example: 'ᜋᜓ', exampleReading: 'MU / MO' },
    'word-reading-checkpoint': { symbol: 'ᜊᜆ ᜃᜋ', reading: 'BA-TA · KA-MA', detail: 'Balikan ang pagbasa at pagbuo ng maiikling salita gamit ang mga kilalang karakter.', variant: 'ᜊᜒ', variantReading: 'BI / BE', example: 'ᜃᜓ', exampleReading: 'KU / KO' },
    'plan-sounds': { symbol: 'ᜊᜌ᜔ᜊᜌᜒᜈ᜔', reading: 'BAYBAYIN', detail: 'Pakinggan at hatiin muna ang salita sa mga tunog bago ito isulat.', variant: 'ᜊ', variantReading: 'BA', example: 'ᜌ', exampleReading: 'YA' },
    'write-word-from-memory': { symbol: 'ᜃᜋ', reading: 'KA · MA', detail: 'Isulat mula sa memorya ang mga pantig na natutuhan. Ihambing ang sariling sulat sa sanggunian.', variant: 'ᜃ', variantReading: 'KA', example: 'ᜋ', exampleReading: 'MA' },
    'read-short-phrase': { symbol: 'ᜊᜓᜃᜒᜇ᜔', reading: 'BUKID', detail: 'Basahin ang maiikling parirala nang pantig-pantig at gamitin ang konteksto.', variant: 'ᜊᜓ', variantReading: 'BU / BO', example: 'ᜃᜒ', exampleReading: 'KI / KE' },
    'write-a-phrase': { symbol: 'ᜊᜆ ᜐ ᜊᜑᜌ᜔', reading: 'BATA SA BAHAY', detail: 'Pag-aralan ang pantig-pantig na baybay ng pariralang “bata sa bahay.”', variant: 'ᜊ', variantReading: 'BA', example: 'ᜐ', exampleReading: 'SA' },
    'sentence-challenge': { symbol: 'ᜊᜆ ᜀᜌ᜔ ᜋᜊᜁᜆ᜔', reading: 'BATA AY MABAIT', detail: 'Basahin ang maikling pangungusap na “Bata ay mabait” at tukuyin ang mga pantig at pamudpod.', variant: 'ᜀᜌ᜔', variantReading: 'AY', example: 'ᜋᜊᜁᜆ᜔', exampleReading: 'MABAIT' },
    pamudpod: { symbol: 'ᜊ᜔', reading: 'B (WALANG PATINIG)', detail: 'Ang pamudpod o virama ay maaaring magtanggal sa likas na patinig A ng katinig.', variant: 'ᜃ᜔', variantReading: 'K (WALANG PATINIG)', example: 'ᜇ᜔', exampleReading: 'D/R (WALANG PATINIG)' },
    'baybayin-through-time': { symbol: 'ᜊᜌ᜔ᜊᜌᜒᜈ᜔', reading: 'BAYBAYIN', detail: 'Pag-aralan ang kasaysayan ng Baybayin at ang paggamit nito sa kasalukuyan.', variant: 'ᜀ', variantReading: 'A', example: 'ᜊ', exampleReading: 'BA' },
    'read-short-passage': { symbol: 'ᜎᜓᜉ', reading: 'LU-PA', detail: 'Gamitin ang mga tunog at konteksto upang basahin ang magkakaugnay na teksto.', variant: 'ᜎᜓ', variantReading: 'LU / LO', example: 'ᜉ', exampleReading: 'PA' },
    'decode-mixed-text': { symbol: 'ᜊᜒ ᜃᜓ ᜇ᜔', reading: 'I/E · U/O · PAMUDPOD', detail: 'Kilalanin ang mga katinig, kudlit, at pamudpod sa iisang gawain.', variant: 'ᜊᜒ', variantReading: 'BI / BE', example: 'ᜊᜓ', exampleReading: 'BU / BO' },
    'final-review': { symbol: 'ᜀ ᜊᜒ ᜃᜓ', reading: 'A · BI/BE · KU/KO', detail: 'Pagsamahin ang pagkilala, pagbasa, pagbuo, at pagsulat sa panghuling pagbalik-aral.', variant: 'ᜊᜒ', variantReading: 'BI / BE', example: 'ᜃᜓ', exampleReading: 'KU / KO' },
  });
  let session = null;
  let refreshPromise = null;

  function isConfigured() {
    return Boolean(
      config &&
      /^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(config.url) &&
      config.anonKey &&
      config.anonKey !== 'YOUR_SUPABASE_ANON_KEY'
    );
  }

  function requireConfig() {
    if (!isConfigured()) {
      throw new Error('Backend is not configured yet. Add the Supabase project URL and anon key in supabase-config.js.');
    }
  }

  function saveSession(value) {
    session = value;
    if (value) localStorage.setItem(SESSION_KEY, JSON.stringify(value));
    else localStorage.removeItem(SESSION_KEY);
  }

  function readSession() {
    if (session) return session;
    try {
      session = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');
    } catch (error) {
      console.error('Could not restore the Supabase session', error);
      localStorage.removeItem(SESSION_KEY);
      session = null;
    }
    return session;
  }

  async function responseError(response) {
    let payload;
    try {
      payload = await response.json();
    } catch (error) {
      console.error('Could not parse backend error response', error);
      return new Error(`Backend request failed (${response.status}).`);
    }
    return new Error(payload.msg || payload.message || payload.error_description || payload.error || `Backend request failed (${response.status}).`);
  }

  async function request(path, options = {}, accessToken = null) {
    requireConfig();
    const response = await fetch(`${config.url}${path}`, {
      ...options,
      headers: {
        apikey: config.anonKey,
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...options.headers,
      },
    });
    if (!response.ok) throw await responseError(response);
    if (response.status === 204) return null;
    return response.json();
  }

  async function currentSession() {
    const stored = readSession();
    if (!stored?.access_token) return null;
    if (stored.expires_at && stored.expires_at * 1000 > Date.now() + 30000) return stored;
    if (!stored.refresh_token) {
      saveSession(null);
      return null;
    }
    if (!refreshPromise) {
      refreshPromise = request('/auth/v1/token?grant_type=refresh_token', {
        method: 'POST',
        body: JSON.stringify({ refresh_token: stored.refresh_token }),
      }).then(next => {
        saveSession({ ...next, expires_at: Math.floor(Date.now() / 1000) + next.expires_in });
        return readSession();
      }).catch(error => {
        if (!(error instanceof TypeError)) {
          saveSession(null);
          localStorage.removeItem(USER_KEY);
        }
        throw error;
      }).finally(() => { refreshPromise = null; });
    }
    return refreshPromise;
  }

  async function profileFor(accessToken, userId) {
    const rows = await request(
      `/rest/v1/profiles?select=id,username,full_name,role,grade,section,status&id=eq.${encodeURIComponent(userId)}&limit=1`,
      {},
      accessToken
    );
    if (!Array.isArray(rows) || !rows[0]) throw new Error('No profile is attached to this account. Contact an administrator.');
    if (rows[0].status !== 'active') throw new Error('This account is suspended. Contact an administrator.');
    return {
      id: rows[0].id,
      name: rows[0].full_name,
      username: rows[0].username,
      role: rows[0].role,
      grade: rows[0].grade,
      section: rows[0].section,
    };
  }

  async function signIn(username, password) {
    requireConfig();
    const login = username.trim().toLowerCase();
    const email = login.includes('@')
      ? login
      : `${login}@accounts.sulat-baybayin.invalid`;
    const tokens = await request('/auth/v1/token?grant_type=password', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    const nextSession = { ...tokens, expires_at: Math.floor(Date.now() / 1000) + tokens.expires_in };
    saveSession(nextSession);
    try {
      const user = await profileFor(nextSession.access_token, tokens.user.id);
      localStorage.setItem(USER_KEY, JSON.stringify(user));
      return user;
    } catch (error) {
      await signOut();
      throw error;
    }
  }

  async function getUser() {
    const stored = readSession();
    if (!stored?.user?.id) return null;
    const cachedUser = () => {
      try {
        const user = JSON.parse(localStorage.getItem(USER_KEY) || 'null');
        return user?.id === stored.user.id ? user : null;
      } catch (error) {
        console.error('Could not read the cached profile', error);
        return null;
      }
    };
    if (navigator.onLine === false) {
      return cachedUser();
    }
    try {
      const active = await currentSession();
      if (!active?.user?.id) return null;
      const user = await profileFor(active.access_token, active.user.id);
      localStorage.setItem(USER_KEY, JSON.stringify(user));
      return user;
    } catch (error) {
      if (error instanceof TypeError && cachedUser()) return cachedUser();
      throw error;
    }
  }

  async function signOut() {
    const stored = readSession();
    try {
      if (stored?.access_token && isConfigured() && navigator.onLine !== false) {
        await request('/auth/v1/logout', { method: 'POST' }, stored.access_token);
      }
    } finally {
      saveSession(null);
      localStorage.removeItem(USER_KEY);
    }
  }

  async function adminAction(payload) {
    const active = await currentSession();
    if (!active?.access_token) throw new Error('Your session expired. Sign in again.');
    return request('/functions/v1/manage-user', {
      method: 'POST',
      body: JSON.stringify(payload),
    }, active.access_token);
  }

  function readCourseCache() {
    try {
      return JSON.parse(localStorage.getItem(COURSE_CACHE_KEY) || 'null');
    } catch (error) {
      console.error('Could not read cached course', error);
      return null;
    }
  }

  async function loadCourse() {
    const cached = readCourseCache();
    if (navigator.onLine === false) {
      if (cached) return cached;
      throw new Error('Kailangan ng internet sa unang pag-load ng landas ng pagkatuto.');
    }
    const user = await getUser();
    if (!user || user.role !== 'student') throw new Error('Student access is required.');
    const active = await currentSession();
    const token = active.access_token;
    let units, lessons, progress, attempts;
    try {
      [units, lessons, progress, attempts] = await Promise.all([
        request('/rest/v1/course_units?select=id,title,description,position&published=eq.true&order=position.asc', {}, token),
        request('/rest/v1/lessons?select=id,unit_id,title,activity_type,duration_minutes,description,position&published=eq.true&order=position.asc', {}, token),
        request(`/rest/v1/lesson_progress?select=lesson_id,completed_at,best_score,attempts,updated_at&user_id=eq.${encodeURIComponent(user.id)}`, {}, token),
        request(`/rest/v1/activity_attempts?select=lesson_id,score,correct_answers,total_questions,duration_seconds,created_at&user_id=eq.${encodeURIComponent(user.id)}&order=created_at.desc`, {}, token),
      ]);
    } catch (error) {
      if (cached) return { ...cached, offlineCached: true };
      throw error;
    }
    const course = { user, units, lessons, progress, attempts };
    try {
      localStorage.setItem(COURSE_CACHE_KEY, JSON.stringify(course));
    } catch (error) {
      console.error('Could not cache course', error);
    }
    return course;
  }

  function lessonDetails(lessonId) {
    return LESSON_DETAILS[lessonId] || null;
  }

  async function changePassword(currentPassword, newPassword) {
    if (typeof currentPassword !== 'string' || !currentPassword) {
      throw new Error('Ilagay ang kasalukuyang password para makumpirma ang iyong pagkakakilanlan.');
    }
    if (typeof newPassword !== 'string' || newPassword.length < 8) {
      throw new Error('Password must be at least 8 characters.');
    }
    const active = await currentSession();
    if (!active?.access_token) throw new Error('Sign in to change your password.');
    const verification = await request('/auth/v1/token?grant_type=password', {
      method: 'POST',
      body: JSON.stringify({ email: active.user.email, password: currentPassword }),
    });
    if (verification.user?.id !== active.user.id) {
      throw new Error('Hindi tumutugma ang kasalukuyang password sa naka-sign in na account.');
    }
    await request('/auth/v1/user', {
      method: 'PUT',
      body: JSON.stringify({ password: newPassword }),
    }, verification.access_token);
  }

  async function loadTeacherData() {
    const user = await getUser();
    if (!user || user.role !== 'teacher') throw new Error('Teacher access is required.');
    const active = await currentSession();
    const token = active.access_token;
    const [students, progress, attempts, units, lessons] = await Promise.all([
      request('/rest/v1/profiles?select=id,full_name,grade,section&role=eq.student&status=eq.active&order=full_name.asc', {}, token),
      request('/rest/v1/lesson_progress?select=user_id,lesson_id,best_score,completed_at', {}, token),
      request('/rest/v1/activity_attempts?select=user_id,score,created_at,duration_seconds', {}, token),
      request('/rest/v1/course_units?select=id,title,position&published=eq.true&order=position.asc', {}, token),
      request('/rest/v1/lessons?select=id,unit_id,position&published=eq.true&order=position.asc', {}, token),
    ]);
    return { user, students, progress, attempts, units, lessons };
  }

  async function recordAttempt(result) {
    const active = await currentSession();
    if (!active?.access_token) throw new Error('Sign in to save your lesson progress.');
    return request('/rest/v1/rpc/record_lesson_attempt', {
      method: 'POST',
      body: JSON.stringify({
        p_lesson_id: result.lessonId,
        p_activity_type: result.activityType,
        p_score: result.score,
        p_correct_answers: result.correct,
        p_total_questions: result.total,
        p_duration_seconds: result.durationSeconds || 0,
      }),
    }, active.access_token);
  }

  async function completeLesson(lessonId) {
    if (typeof lessonId !== 'string' || !lessonId) {
      throw new Error('A lesson is required to record completion.');
    }
    const active = await currentSession();
    if (!active?.access_token) throw new Error('Sign in to save lesson completion.');
    return request('/rest/v1/rpc/complete_lesson', {
      method: 'POST',
      body: JSON.stringify({ p_lesson_id: lessonId }),
    }, active.access_token);
  }

  window.SulatBackend = Object.freeze({
    isConfigured,
    signIn,
    signOut,
    getUser,
    currentSession,
    adminAction,
    loadCourse,
    lessonDetails,
    loadTeacherData,
    recordAttempt,
    completeLesson,
    changePassword,
  });
})();
