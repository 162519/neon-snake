import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../utils/constants';

export class PauseScene extends Phaser.Scene {
  private currentLevel = 1;

  constructor() {
    super({ key: 'PauseScene' });
  }

  init(data: { level?: number }): void {
    this.currentLevel = data.level || 1;
  }

  create(): void {
    // 半透明遮罩
    this.add.rectangle(
      GAME_WIDTH / 2,
      GAME_HEIGHT / 2,
      GAME_WIDTH,
      GAME_HEIGHT,
      0x000000,
      0.7
    );

    this.add
      .text(GAME_WIDTH / 2, GAME_HEIGHT / 2 - 40, '⏸ 游戏暂停', {
        fontFamily: 'monospace',
        fontSize: '28px',
        color: '#00ff88',
      })
      .setOrigin(0.5);

    // 继续按钮
    this.createButton(GAME_WIDTH / 2, GAME_HEIGHT / 2 + 30, '▶ 继续', () => {
      this.scene.resume('GameScene');
      this.scene.stop();
    });

    // 重试
    this.createButton(GAME_WIDTH / 2, GAME_HEIGHT / 2 + 80, '🔄 重试', () => {
      this.scene.stop('GameScene');
      this.scene.stop();
      this.scene.start('GameScene', { level: this.currentLevel });
    });

    // 返回菜单
    this.createButton(GAME_WIDTH / 2, GAME_HEIGHT / 2 + 130, '🏠 返回菜单', () => {
      this.scene.stop('GameScene');
      this.scene.stop();
      this.scene.start('MenuScene');
    });

    // 按 Space 继续
    if (this.input.keyboard) {
      this.input.keyboard.on('keydown-SPACE', () => {
        this.scene.resume('GameScene');
        this.scene.stop();
      });
    }
  }

  private createButton(x: number, y: number, label: string, onClick: () => void): void {
    this.add
      .text(x, y, label, {
        fontFamily: 'monospace',
        fontSize: '16px',
        color: '#00ff88',
        backgroundColor: '#1a1a3e',
        padding: { x: 20, y: 8 },
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true })
      .on('pointerdown', onClick);
  }
}
