import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../utils/constants';
import { authService } from '../services/auth';
import { syncService } from '../services/sync';
import { loadLocalProgress, LocalProgress } from '../utils/storage';

export class MenuScene extends Phaser.Scene {
  private progress: LocalProgress = { level: 1, stars: 0, highestScore: 0, totalScore: 0 };
  private levelLabel!: Phaser.GameObjects.Text;
  private starLabel!: Phaser.GameObjects.Text;
  private scoreLabel!: Phaser.GameObjects.Text;

  constructor() {
    super({ key: 'MenuScene' });
  }

  create(): void {
    this.cameras.main.setBackgroundColor('#0a0a1a');

    // 网格背景
    const bg = this.add.graphics();
    bg.lineStyle(1, 0x1a1a3e, 0.3);
    for (let x = 0; x < GAME_WIDTH; x += 40) bg.lineBetween(x, 0, x, GAME_HEIGHT);
    for (let y = 0; y < GAME_HEIGHT; y += 40) bg.lineBetween(0, y, GAME_WIDTH, y);

    // 标题
    this.add.text(GAME_WIDTH / 2, 50, 'NEON SNAKE', {
      fontFamily: 'monospace', fontSize: '36px', color: '#00ff88',
    }).setOrigin(0.5);

    // 用户
    const user = authService.currentUser;
    const userLabel = user ? (authService.isGuest ? '👤 游客模式' : `👤 ${user.username}`) : '👤 未登录';
    this.add.text(GAME_WIDTH / 2, 90, userLabel, {
      fontFamily: 'monospace', fontSize: '12px', color: '#8888aa',
    }).setOrigin(0.5);

    // 占位文字（异步加载完成后会更新）
    this.levelLabel = this.add.text(60, 140, '最高关卡: 加载中...', {
      fontFamily: 'monospace', fontSize: '13px', color: '#ccccdd',
    });
    this.starLabel = this.add.text(60, 160, '累计星数: 加载中...', {
      fontFamily: 'monospace', fontSize: '13px', color: '#ccccdd',
    });
    this.scoreLabel = this.add.text(60, 180, '最高得分: 加载中...', {
      fontFamily: 'monospace', fontSize: '13px', color: '#ccccdd',
    });

    // 加载进度数据
    this.loadProgressData();

    // 开始游戏
    this.createNeonButton(GAME_WIDTH / 2, 260, '▶ 开始游戏', () => {
      this.scene.start('GameScene', { level: this.progress.level });
    });

    // 关卡选择
    this.createNeonButton(GAME_WIDTH / 2, 320, '📋 选择关卡', () => this.showLevelSelect());

    // 排行榜
    this.createNeonButton(GAME_WIDTH / 2, 380, '🏅 排行榜', () => {
      this.scene.start('LeaderboardScene');
    });

    // 登出
    if (!authService.isGuest && authService.isLoggedIn) {
      this.add.text(GAME_WIDTH / 2, GAME_HEIGHT - 50, '退出登录', {
        fontFamily: 'monospace', fontSize: '12px', color: '#ff4488',
      }).setOrigin(0.5).setInteractive({ useHandCursor: true })
        .on('pointerdown', () => { authService.signOut(); this.scene.start('AuthScene'); });
    }
  }

  private async loadProgressData(): Promise<void> {
    if (authService.isLoggedIn && !authService.isGuest) {
      try {
        const p = await syncService.pullProgress();
        if (p) {
          this.progress = {
            level: p.level,
            stars: p.stars,
            highestScore: p.highest_score,
            totalScore: p.total_score,
          };
          // 同时更新本地缓存
          const { saveLocalProgress } = await import('../utils/storage');
          saveLocalProgress(this.progress);
        }
      } catch { /* fall through to local */ }
    }
    // 游客或加载失败：用本地
    if (!authService.isLoggedIn || authService.isGuest) {
      this.progress = loadLocalProgress();
    }

    // 刷新 UI
    this.levelLabel.setText(`最高关卡: ${this.progress.level}`);
    this.starLabel.setText(`累计星数: ${'⭐'.repeat(Math.min(this.progress.stars, 20))}`);
    this.scoreLabel.setText(`最高得分: ${this.progress.highestScore}`);
  }

  private showLevelSelect(): void {
    const maxLevel = Math.max(this.progress.level, 1);
    const startY = 260;
    const itemsPerRow = 5;

    const overlay = this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0x0a0a1a, 0.95);
    overlay.setInteractive();
    overlay.on('pointerdown', () => this.scene.restart());

    this.add.text(GAME_WIDTH / 2, 80, '选择关卡', {
      fontFamily: 'monospace', fontSize: '22px', color: '#ff00ff',
    }).setOrigin(0.5);

    for (let i = 1; i <= Math.min(maxLevel + 1, 20); i++) {
      const col = (i - 1) % itemsPerRow;
      const row = Math.floor((i - 1) / itemsPerRow);
      const x = 120 + col * 65;
      const y = startY + row * 65;
      const locked = i > maxLevel;

      this.add.text(x, y, `${i}`, {
        fontFamily: 'monospace', fontSize: '20px',
        color: locked ? '#444466' : '#00ff88',
        backgroundColor: locked ? '#111122' : '#1a1a3e',
        padding: { x: 12, y: 8 },
      }).setOrigin(0.5).setInteractive({ useHandCursor: !locked })
        .on('pointerdown', () => { if (!locked) this.scene.start('GameScene', { level: i }); });
    }
  }

  private createNeonButton(x: number, y: number, label: string, onClick: () => void): void {
    const btn = this.add.text(x, y, label, {
      fontFamily: 'monospace', fontSize: '16px',
      color: '#00ff88', backgroundColor: '#1a1a3e',
      padding: { x: 28, y: 10 },
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });
    btn.on('pointerover', () => { btn.setColor('#ffff00'); btn.setScale(1.05); });
    btn.on('pointerout', () => { btn.setColor('#00ff88'); btn.setScale(1); });
    btn.on('pointerdown', onClick);
  }
}
