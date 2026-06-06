/** 本地存储封装 — 用于游客模式和离线缓存 */
const PREFIX = 'neon_snake_';

export function saveLocal(key: string, data: unknown): void {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(data));
  } catch {
    // storage full or unavailable
  }
}

export function loadLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    if (raw === null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function removeLocal(key: string): void {
  try {
    localStorage.removeItem(PREFIX + key);
  } catch {
    // ignore
  }
}

// 游客进度相关
export interface LocalProgress {
  level: number;
  stars: number;
  highestScore: number;
  totalScore: number;
}

export function saveLocalProgress(progress: LocalProgress): void {
  saveLocal('progress', progress);
}

export function loadLocalProgress(): LocalProgress {
  return loadLocal<LocalProgress>('progress', {
    level: 1,
    stars: 0,
    highestScore: 0,
    totalScore: 0,
  });
}
