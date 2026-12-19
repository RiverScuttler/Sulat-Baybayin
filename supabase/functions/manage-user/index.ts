import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (request.method !== 'POST') return jsonResponse({ error: 'Method not allowed' }, 405);

  const authorization = request.headers.get('Authorization');
  if (!authorization?.startsWith('Bearer ')) return jsonResponse({ error: 'Authentication required' }, 401);

  const url = Deno.env.get('SUPABASE_URL');
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY');
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!url || !anonKey || !serviceRoleKey) {
    console.error('Supabase function secrets are not configured');
    return jsonResponse({ error: 'The account service is not configured.' }, 500);
  }

  const token = authorization.slice('Bearer '.length);
  const authClient = createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { Authorization: `Bearer ${token}` } },
  });
  const adminClient = createClient(url, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: authData, error: authError } = await authClient.auth.getUser(token);
  if (authError || !authData.user) return jsonResponse({ error: 'Your session is invalid or expired.' }, 401);

  const { data: caller, error: callerError } = await adminClient
    .from('profiles')
    .select('role,status')
    .eq('id', authData.user.id)
    .maybeSingle();
  if (callerError) {
    console.error('Could not verify administrator role:', callerError.message);
    return jsonResponse({ error: 'Could not verify administrator access.' }, 500);
  }
  if (caller?.role !== 'admin' || caller.status !== 'active') {
    return jsonResponse({ error: 'Administrator access is required.' }, 403);
  }

  let input: Record<string, unknown>;
  try {
    input = await request.json();
  } catch {
    return jsonResponse({ error: 'Request body must be valid JSON.' }, 400);
  }

  const action = input.action;

  if (action === 'list') {
    const { data, error } = await adminClient
      .from('profiles')
      .select('id,username,full_name,role,grade,section,status,created_at')
      .in('role', ['student', 'teacher'])
      .order('created_at', { ascending: false });
    if (error) {
      console.error('Could not list managed users:', error.message);
      return jsonResponse({ error: 'Could not load user accounts.' }, 500);
    }
    return jsonResponse({ users: data });
  }

  if (action === 'create') {
    const username = typeof input.username === 'string' ? input.username.trim().toLowerCase() : '';
    const fullName = typeof input.full_name === 'string' ? input.full_name.trim() : '';
    const password = typeof input.password === 'string' ? input.password : '';
    const role = input.role;
    if (!/^[a-z0-9._-]{3,30}$/.test(username)) {
      return jsonResponse({ error: 'Username must be 3–30 characters: letters, numbers, dot, underscore, or hyphen.' }, 400);
    }
    if (fullName.length < 2 || fullName.length > 100) {
      return jsonResponse({ error: 'Enter a name between 2 and 100 characters.' }, 400);
    }
    if (password.length < 8) return jsonResponse({ error: 'Temporary password must be at least 8 characters.' }, 400);
    if (role !== 'student' && role !== 'teacher') return jsonResponse({ error: 'Choose a student or teacher role.' }, 400);

    const email = `${username}@accounts.sulat-baybayin.invalid`;
    const { data: created, error: createError } = await adminClient.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { username, full_name: fullName },
    });
    if (createError || !created.user) {
      if (createError?.message.toLowerCase().includes('already')) {
        return jsonResponse({ error: 'That username is already in use.' }, 409);
      }
      console.error('Could not create managed auth user:', createError?.message);
      return jsonResponse({ error: 'Could not create this account.' }, 500);
    }

    const { data: profile, error: profileError } = await adminClient
      .from('profiles')
      .update({
        username,
        full_name: fullName,
        role,
        grade: typeof input.grade === 'string' ? input.grade.trim() : '',
        section: typeof input.section === 'string' ? input.section.trim() : '',
        status: 'active',
        updated_at: new Date().toISOString(),
      })
      .eq('id', created.user.id)
      .select('id,username,full_name,role,grade,section,status,created_at')
      .single();

    if (profileError || !profile) {
      const { error: rollbackError } = await adminClient.auth.admin.deleteUser(created.user.id);
      if (rollbackError) console.error('Could not clean up incomplete user:', rollbackError.message);
      console.error('Could not create user profile:', profileError?.message);
      return jsonResponse({ error: 'Could not finish setting up this account.' }, 500);
    }
    return jsonResponse({ user: profile }, 201);
  }

  const userId = typeof input.id === 'string' ? input.id : '';
  if (!userId) return jsonResponse({ error: 'A user ID is required.' }, 400);
  if (userId === authData.user.id) return jsonResponse({ error: 'You cannot modify your own administrator account here.' }, 400);

  if (action === 'update') {
    const patch: Record<string, string> = { updated_at: new Date().toISOString() };
    if (typeof input.password === 'string' && input.password) {
      if (input.password.length < 8) return jsonResponse({ error: 'Temporary password must be at least 8 characters.' }, 400);
      const { error: passwordError } = await adminClient.auth.admin.updateUserById(userId, { password: input.password });
      if (passwordError) {
        console.error('Could not reset managed account password:', passwordError.message);
        return jsonResponse({ error: 'Could not reset this account password.' }, 500);
      }
    }
    if (typeof input.full_name === 'string') {
      const fullName = input.full_name.trim();
      if (fullName.length < 2 || fullName.length > 100) return jsonResponse({ error: 'Enter a name between 2 and 100 characters.' }, 400);
      patch.full_name = fullName;
    }
    if (typeof input.username === 'string') {
      const username = input.username.trim().toLowerCase();
      if (!/^[a-z0-9._-]{3,30}$/.test(username)) return jsonResponse({ error: 'Enter a valid username.' }, 400);
      patch.username = username;
      const { error: authUpdateError } = await adminClient.auth.admin.updateUserById(userId, {
        email: `${username}@accounts.sulat-baybayin.invalid`,
        user_metadata: { username },
      });
      if (authUpdateError) {
        return jsonResponse({ error: authUpdateError.message.toLowerCase().includes('already') ? 'That username is already in use.' : 'Could not update the username.' }, 409);
      }
    }
    if (input.role === 'student' || input.role === 'teacher') patch.role = input.role;
    if (typeof input.grade === 'string') patch.grade = input.grade.trim();
    if (typeof input.section === 'string') patch.section = input.section.trim();
    const { data, error } = await adminClient.from('profiles')
      .update(patch).eq('id', userId)
      .in('role', ['student', 'teacher'])
      .select('id,username,full_name,role,grade,section,status,created_at')
      .maybeSingle();
    if (error) {
      console.error('Could not update managed profile:', error.message);
      return jsonResponse({ error: error.message.toLowerCase().includes('duplicate') ? 'That username is already in use.' : 'Could not update this account.' }, 409);
    }
    if (!data) return jsonResponse({ error: 'Account not found.' }, 404);
    return jsonResponse({ user: data });
  }

  if (action === 'set_status') {
    if (input.status !== 'active' && input.status !== 'suspended') return jsonResponse({ error: 'Invalid account status.' }, 400);
    const { data, error } = await adminClient.from('profiles')
      .update({ status: input.status, updated_at: new Date().toISOString() })
      .eq('id', userId).in('role', ['student', 'teacher'])
      .select('id,status').maybeSingle();
    if (error) {
      console.error('Could not update account status:', error.message);
      return jsonResponse({ error: 'Could not update account status.' }, 500);
    }
    if (!data) return jsonResponse({ error: 'Account not found.' }, 404);
    return jsonResponse({ user: data });
  }

  if (action === 'delete') {
    const { data: target, error: targetError } = await adminClient
      .from('profiles').select('id,role').eq('id', userId).maybeSingle();
    if (targetError) {
      console.error('Could not verify account before deleting:', targetError.message);
      return jsonResponse({ error: 'Could not verify this account.' }, 500);
    }
    if (!target || (target.role !== 'student' && target.role !== 'teacher')) return jsonResponse({ error: 'Account not found.' }, 404);
    const { error } = await adminClient.auth.admin.deleteUser(userId);
    if (error) {
      console.error('Could not delete managed account:', error.message);
      return jsonResponse({ error: 'Could not delete this account.' }, 500);
    }
    return jsonResponse({ success: true });
  }

  return jsonResponse({ error: 'Unsupported account action.' }, 400);
});
