(function () {
  'use strict';

  const config = window.SULAT_BAYBAYIN_SUPABASE;
  const SESSION_KEY = 'baybayin_auth_session';
  const USER_KEY = 'baybayin_user';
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
        saveSession(null);
        localStorage.removeItem(USER_KEY);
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
    const active = await currentSession();
    if (!active?.user?.id) return null;
    const user = await profileFor(active.access_token, active.user.id);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    return user;
  }

  async function signOut() {
    const stored = readSession();
    try {
      if (stored?.access_token && isConfigured()) {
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

  async function loadCourse() {
    const user = await getUser();
    if (!user || user.role !== 'student') throw new Error('Student access is required.');
    const active = await currentSession();
    const token = active.access_token;
    const [units, lessons, progress, attempts] = await Promise.all([
      request('/rest/v1/course_units?select=id,title,description,position&published=eq.true&order=position.asc', {}, token),
      request('/rest/v1/lessons?select=id,unit_id,title,activity_type,duration_minutes,description,position&published=eq.true&order=position.asc', {}, token),
      request(`/rest/v1/lesson_progress?select=lesson_id,completed_at,best_score,attempts,updated_at&user_id=eq.${encodeURIComponent(user.id)}`, {}, token),
      request(`/rest/v1/activity_attempts?select=lesson_id,score,correct_answers,total_questions,duration_seconds,created_at&user_id=eq.${encodeURIComponent(user.id)}&order=created_at.desc`, {}, token),
    ]);
    return { user, units, lessons, progress, attempts };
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

  window.SulatBackend = Object.freeze({
    isConfigured,
    signIn,
    signOut,
    getUser,
    currentSession,
    adminAction,
    loadCourse,
    loadTeacherData,
    recordAttempt,
  });
})();
