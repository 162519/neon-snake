import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../utils/constants';
import { syncService } from '../services/sync';
import { LeaderboardEntry } from '../services/api';

export class LeaderboardScene extends Phaser.Scene {
  constructor() {
    super({ key: 'LeaderboardScene' });
  }

  create(): void {
    this.cameras.main.setBackgroundColor('#0a0a1a');

    this.add
      .text(GAME_WIDTH / 2, 40, '🏅 排行榜', {
        fontFamily: 'monospace',
        fontSize: '26px',
        color: '#ff00ff',
      })
      .setOrigin(0.5);

    // 表头
    const headerY = 80;
    this.add
      .text(60, headerY, '排名', { fontFamily: 'monospace', fontSize: '12px', color: '#8888aa' });
    this.add
      .text(130, headerY, '玩家', { fontFamily: 'monospace', fontSize: '12px', color: '#8888aa' });
    this.add
      .text(340, headerY, '最高关卡', { fontFamily: 'monospace', fontSize: '12px', color: '#8888aa' });
    this.add
      .text(520, headerY, '最高分', { fontFamily: 'monospace', fontSize: '12px', color: '#8888aa' });

    // 加载数据
    syncService.pullLeaderboard().then((entries) => {
      this.renderEntries(entries);
    }).catch(() => {
      this.add
        .text(GAME_WIDTH / 2, 200, '加载排行榜失败\n请检查网络连接', {
          fontFamily: 'monospace',
          fontSize: '13px',
          color: '#ff4488',
          align: 'center',
        })
        .setOrigin(0.5);
    });

    // 返回按钮
    this.add
      .text(GAME_WIDTH / 2, GAME_HEIGHT - 50, '← 返回菜单', {
        fontFamily: 'monospace',
        fontSize: '14px',
        color: '#00ff88',
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true })
      .on('pointerdown', () => {
        this.scene.start('MenuScene');
      });
  }

  private renderEntries(entries: LeaderboardEntry[]): void {
    if (entries.length === 0) {
      this.add
        .text(GAME_WIDTH / 2, 200, '暂无排名数据', {
          fontFamily: 'monospace',
          fontSize: '14px',
          color: '#666688',
        })
        .setOrigin(0.5);
      return;
    }

    const top10 = entries.slice(0, 10);
    top10.forEach((entry, i) => {
      const y = 110 + i * 32;
      const isTop3 = i < 3;
      const medal = ['🥇', '🥈', '🥉'][i] || `${i + 1}`;
      const color = isTop3 ? '#ffff00' : '#ccccdd';

      this.add
        .text(60, y, medal, { fontFamily: 'monospace', fontSize: '14px', color });
      this.add
        .text(130, y, entry.username || `玩家_${entry.user_id.slice(0, 6)}`, {
          fontFamily: 'monospace',
          fontSize: '14px',
          color,
        });
      this.add
        .text(340, y, `${entry.level}`, { fontFamily: 'monospace', fontSize: '14px', color });
      this.add
        .text(520, y, `${entry.total_score}`, {
          fontFamily: 'monospace',
          fontSize: '14px',
          color,
        });
    });
  }
}
