/**
 * Supabase REST API 封装
 */

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || '';
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

interface FetchOptions {
  method?: string;
  body?: unknown;
  headers?: Record<string, string>;
}

async function supabaseRequest<T>(
  path: string,
  options: FetchOptions = {}
): Promise<T> {
  const token = localStorage.getItem('neon_snake_token');
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    apikey: SUPABASE_ANON_KEY,
    Authorization: token ? `Bearer ${token}` : '',
    ...options.headers,
  };
  if (!headers['Authorization']) delete headers['Authorization'];

  const res = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    method: options.method || 'GET',
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`API Error ${res.status}: ${text}`);
  }

  if (res.status === 204) return undefined as T;
  return res.json();
}

// ---- 用户进度 ----
export interface ProgressData {
  id?: string;
  user_id: string;
  username?: string;
  level: number;
  stars: number;
  highest_score: number;
  total_score: number;
}

export async function fetchProgress(userId: string): Promise<ProgressData | null> {
  try {
    const data = await supabaseRequest<ProgressData[]>(
      `progress?user_id=eq.${userId}&limit=1`
    );
    return data[0] || null;
  } catch {
    return null;
  }
}

/**
 * 可靠的 upsert — 根治 TOCTOU 竞态
 *
 * 流程：先尝试 PATCH（带查询条件）→ 如果没命中则 POST → 如果 POST 409 则重试 PATCH
 */
export async function upsertProgress(progress: ProgressData): Promise<void> {
  // Step 1：先尝试 PATCH（不查，直接改 — 不存在也不会报错，只是没行被改）
  try {
    const patchRes = await fetch(
      `${SUPABASE_URL}/rest/v1/progress?user_id=eq.${progress.user_id}`,
      {
        method: 'PATCH',
        headers: buildHeaders({ Prefer: 'return=representation' }),
        body: JSON.stringify({
          level: progress.level,
          stars: progress.stars,
          highest_score: progress.highest_score,
          total_score: progress.total_score,
          username: progress.username || null,
          updated_at: new Date().toISOString(),
        }),
      }
    );

    if (patchRes.ok) {
      const patched = await patchRes.json();
      if (patched.length > 0) return; // PATCH 成功命中
    }
  } catch { /* fall through to POST */ }

  // Step 2：行不存在，尝试 POST
  try {
    const postRes = await fetch(`${SUPABASE_URL}/rest/v1/progress`, {
      method: 'POST',
      headers: buildHeaders({ Prefer: 'return=minimal' }),
      body: JSON.stringify({ ...progress, username: progress.username || null }),
    });
    if (postRes.ok) return;
  } catch { /* fall through */ }

  // Step 3：POST 失败（可能是 409 冲突）— 重试 PATCH
  try {
    await fetch(
      `${SUPABASE_URL}/rest/v1/progress?user_id=eq.${progress.user_id}`,
      {
        method: 'PATCH',
        headers: buildHeaders({}),
        body: JSON.stringify({
          level: progress.level,
          stars: progress.stars,
          highest_score: progress.highest_score,
          total_score: progress.total_score,
          username: progress.username || null,
          updated_at: new Date().toISOString(),
        }),
      }
    );
  } catch {
    console.error('upsertProgress: all attempts failed');
  }
}

function buildHeaders(extra: Record<string, string>): Record<string, string> {
  const token = localStorage.getItem('neon_snake_token');
  const h: Record<string, string> = {
    'Content-Type': 'application/json',
    apikey: SUPABASE_ANON_KEY,
    ...extra,
  };
  if (token) h['Authorization'] = `Bearer ${token}`;
  return h;
}

// ---- 关卡记录 ----
export interface LevelRecordData {
  user_id: string;
  level: number;
  score: number;
  stars: number;
  completed_at: string;
}

export async function saveLevelRecord(record: LevelRecordData): Promise<void> {
  try {
    // 先 PATCH
    const patchRes = await fetch(
      `${SUPABASE_URL}/rest/v1/level_records?user_id=eq.${record.user_id}&level=eq.${record.level}`,
      {
        method: 'PATCH',
        headers: buildHeaders({ Prefer: 'return=representation' }),
        body: JSON.stringify({
          score: record.score,
          stars: record.stars,
          completed_at: record.completed_at,
        }),
      }
    );
    if (patchRes.ok) {
      const patched = await patchRes.json();
      if (patched.length > 0) return;
    }
  } catch { /* try POST below */ }

  // POST 兜底
  try {
    await fetch(`${SUPABASE_URL}/rest/v1/level_records`, {
      method: 'POST',
      headers: buildHeaders({}),
      body: JSON.stringify(record),
    });
  } catch {
    // 不阻塞游戏
  }
}

// ---- 排行榜 ----
export interface LeaderboardEntry {
  user_id: string;
  username?: string;
  level: number;
  total_score: number;
}

export async function fetchLeaderboard(): Promise<LeaderboardEntry[]> {
  try {
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/progress?select=user_id,username,level,total_score&order=total_score.desc&limit=20`,
      { headers: buildHeaders({}) }
    );
    if (!res.ok) return [];
    return res.json();
  } catch {
    return [];
  }
}
