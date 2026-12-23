const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL || '').replace(/\/+$/, '');
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || '';
export const DEFAULT_GROUP_CODE = import.meta.env.VITE_DEFAULT_GROUP_CODE || 'vibe-friends';

export function isCloudConfigured() {
  return Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
}

function buildHeaders(prefer = 'return=representation') {
  return {
    apikey: SUPABASE_ANON_KEY,
    Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
    'Content-Type': 'application/json',
    Prefer: prefer,
  };
}

export function normalizeHandle(raw = '') {
  const cleaned = String(raw || '')
    .trim()
    .toLowerCase()
    .replace(/^@+/, '')
    .replace(/[^a-z0-9_.-]/g, '');
  return cleaned ? `@${cleaned}` : '';
}

export async function listGroupProfiles(groupCode = DEFAULT_GROUP_CODE) {
  if (!isCloudConfigured()) return [];
  const q = encodeURIComponent(groupCode || DEFAULT_GROUP_CODE);
  const url = `${SUPABASE_URL}/rest/v1/user_profiles?group_code=eq.${q}&select=id,group_code,handle,name,avatar,pin,updated_at&order=updated_at.desc`;
  const res = await fetch(url, { headers: buildHeaders() });
  if (!res.ok) throw new Error(`Supabase list error: ${res.status}`);
  return res.json();
}

export async function fetchRemoteProfile(id) {
  if (!isCloudConfigured() || !id) return null;
  const url = `${SUPABASE_URL}/rest/v1/user_profiles?id=eq.${encodeURIComponent(id)}&select=*`;
  const res = await fetch(url, { headers: buildHeaders() });
  if (!res.ok) throw new Error(`Supabase fetch error: ${res.status}`);
  const rows = await res.json();
  return rows[0] || null;
}

export async function upsertRemoteProfile({
  id,
  groupCode = DEFAULT_GROUP_CODE,
  handle,
  name,
  avatar = '✦',
  pin = '',
  payload,
  updatedAt = new Date().toISOString(),
}) {
  if (!isCloudConfigured()) return null;
  const url = `${SUPABASE_URL}/rest/v1/user_profiles?on_conflict=id`;
  const body = [
    {
      id,
      group_code: groupCode || DEFAULT_GROUP_CODE,
      handle: normalizeHandle(handle) || `@${id}`,
      name: String(name || 'User').trim(),
      avatar: avatar || '✦',
      pin: String(pin || '').trim(),
      payload: payload || {},
      updated_at: updatedAt,
    },
  ];
  const res = await fetch(url, {
    method: 'POST',
    headers: buildHeaders('resolution=merge-duplicates,return=representation'),
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const txt = await res.text().catch(() => '');
    throw new Error(`Supabase upsert error: ${res.status} ${txt}`);
  }
  const rows = await res.json();
  return rows[0] || null;
}
