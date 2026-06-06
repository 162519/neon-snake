import { authService } from './auth';
import {
  fetchProgress,
  upsertProgress,
  saveLevelRecord,
  fetchLeaderboard,
  ProgressData,
  LeaderboardEntry,
} from './api';

export class SyncService {
  private cachedProgress: ProgressData | null = null;
  private cachedLeaderboard: LeaderboardEntry[] = [];

  async pullProgress(): Promise<ProgressData | null> {
    if (!authService.isLoggedIn || !authService.currentUser) return null;
    try {
      this.cachedProgress = await fetchProgress(authService.currentUser.id);
      return this.cachedProgress;
    } catch {
      return null;
    }
  }

  /** 推送进度 — api.ts 内部处理增量合并 */
  async pushProgress(p: {
    level: number;
    stars: number;
    highestScore: number;
    totalScore: number;
  }): Promise<void> {
    if (!authService.isLoggedIn || !authService.currentUser) return;
    try {
      await upsertProgress({
        user_id: authService.currentUser.id,
        username: authService.currentUser.username,
        level: p.level,
        stars: p.stars,
        highest_score: p.highestScore,
        total_score: p.totalScore,
      });
    } catch {
      // 不阻塞游戏
    }
  }

  async recordLevel(level: number, score: number, stars: number): Promise<void> {
    if (!authService.isLoggedIn || !authService.currentUser) return;
    try {
      await saveLevelRecord({
        user_id: authService.currentUser.id,
        level,
        score,
        stars,
        completed_at: new Date().toISOString(),
      });
    } catch {
      // ignore
    }
  }

  async pullLeaderboard(): Promise<LeaderboardEntry[]> {
    try {
      this.cachedLeaderboard = await fetchLeaderboard();
    } catch { /* keep old cache */ }
    return this.cachedLeaderboard;
  }

  getCachedLeaderboard(): LeaderboardEntry[] {
    return this.cachedLeaderboard;
  }
}

export const syncService = new SyncService();
