const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL || '').replace(/\/+$/, '');
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || '';
export const DEFAULT_GROUP_CODE = import.meta.env.VITE_DEFAULT_GROUP_CODE || 'vibe-friends';

export function isCloudConfigured() {
  return Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
}

export function normalizeHandle(raw = '') {
  return String(raw || '')
    .trim()
    .toLowerCase()
    .replace(/^@+/, '')
    .replace(/[^a-z0-9_.-]/g, '');
}

export async function hashSecret(secret = '', handle = '') {
  const clean = String(secret || '').trim();
  if (!clean) return null;
  const data = new TextEncoder().encode(`${normalizeHandle(handle)}:${clean}`);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function buildHeaders(prefer = 'return=representation') {
  return {
    apikey: SUPABASE_ANON_KEY,
    Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
    'Content-Type': 'application/json',
    Prefer: prefer,
  };
}

async function findProfileByHandle(cleanHandle) {
  const url =
    `${SUPABASE_URL}/rest/v1/user_profiles` +
    `?handle=eq.${encodeURIComponent(cleanHandle)}&select=*&limit=1`;
  const res = await fetch(url, { headers: buildHeaders() });
  if (!res.ok) throw new Error(`Supabase lookup error: ${res.status}`);
  const rows = await res.json();
  return rows[0] || null;
}

export async function registerAccount({
  name,
  handle,
  pin = '',
  password = '',
  level = 'B1',
  avatar = '✦',
  groupCode = DEFAULT_GROUP_CODE,
  payload = {},
}) {
  if (!isCloudConfigured()) throw new Error('Cloud sync is not configured');

  const cleanHandle = normalizeHandle(handle);
  if (cleanHandle.length < 2) {
    throw new Error('Укажи корректный @username (минимум 2 символа)');
  }
  const secret = String(password || pin || '').trim();
  if (!secret) {
    throw new Error('Задай PIN-код или пароль');
  }

  const existing = await findProfileByHandle(cleanHandle);
  if (existing) {
    const err = new Error('Этот @username уже занят. Перейди на вкладку «Войти».');
    err.code = 'HANDLE_TAKEN';
    throw err;
  }

  const id = crypto.randomUUID();
  const secretHash = await hashSecret(secret, cleanHandle);
  const pinHash = pin.trim() ? await hashSecret(pin, cleanHandle) : secretHash;
  const passwordHash = password.trim() ? await hashSecret(password, cleanHandle) : null;

  const body = [
    {
      id,
      group_code: groupCode || DEFAULT_GROUP_CODE,
      handle: cleanHandle,
      name: String(name || cleanHandle).trim(),
      display_name: String(name || cleanHandle).trim(),
      level,
      avatar: avatar || '✦',
      pin_hash: pinHash,
      password_hash: passwordHash,
      payload,
      updated_at: new Date().toISOString(),
    },
  ];

  const res = await fetch(`${SUPABASE_URL}/rest/v1/user_profiles`, {
    method: 'POST',
    headers: buildHeaders('return=representation'),
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const txt = await res.text().catch(() => '');
    throw new Error(`Ошибка регистрации: ${res.status} ${txt}`);
  }
  const rows = await res.json();
  return rows[0];
}

export async function loginAccount({ handle, pin = '', password = '' }) {
  if (!isCloudConfigured()) throw new Error('Cloud sync is not configured');

  const cleanHandle = normalizeHandle(handle);
  if (!cleanHandle) throw new Error('Введи @username');

  const rawSecret = String(password || pin || '').trim();
  if (!rawSecret) {
    const err = new Error('Введи PIN-код или пароль');
    err.code = 'SECRET_REQUIRED';
    throw err;
  }

  const profile = await findProfileByHandle(cleanHandle);
  if (!profile) {
    const err = new Error('Аккаунт не найден');
    err.code = 'NOT_FOUND';
    throw err;
  }

  const expectedHash = profile.password_hash || profile.pin_hash;
  if (!expectedHash) {
    const err = new Error('У этого аккаунта не задан PIN/пароль. Обратись к администратору или задай его в базе.');
    err.code = 'NO_SECRET_SET';
    throw err;
  }

  const actualHash = await hashSecret(rawSecret, cleanHandle);
  if (actualHash !== expectedHash) {
    const err = new Error('Неверный PIN-код или пароль');
    err.code = 'INVALID_SECRET';
    throw err;
  }

  return profile;
}

export async function fetchRemoteProfileById(id) {
  if (!isCloudConfigured() || !id) return null;
  const url =
    `${SUPABASE_URL}/rest/v1/user_profiles` +
    `?id=eq.${encodeURIComponent(id)}&select=*&limit=1`;
  const res = await fetch(url, { headers: buildHeaders() });
  if (!res.ok) throw new Error(`Supabase fetch error: ${res.status}`);
  const rows = await res.json();
  return rows[0] || null;
}

export async function saveRemotePayload({ id, payload, level, displayName }) {
  if (!isCloudConfigured() || !id) return null;
  const url = `${SUPABASE_URL}/rest/v1/user_profiles?id=eq.${encodeURIComponent(id)}`;
  const body = {
    payload: payload || {},
    ...(level ? { level } : {}),
    ...(displayName ? { display_name: displayName, name: displayName } : {}),
    updated_at: new Date().toISOString(),
  };
  const res = await fetch(url, {
    method: 'PATCH',
    headers: buildHeaders('return=representation'),
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const txt = await res.text().catch(() => '');
    throw new Error(`Supabase save error: ${res.status} ${txt}`);
  }
  const rows = await res.json();
  return rows[0] || null;
}
