import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../utils/constants';

interface GameOverData {
  level: number;
  score: number;
  reason: string;
}

export class GameOverScene extends Phaser.Scene {
  constructor() {
    super({ key: 'GameOverScene' });
  }

  create(data: GameOverData): void {
    this.cameras.main.setBackgroundColor('#0a0010');

    const { level, score, reason } = data;

    this.add
      .text(GAME_WIDTH / 2, 80, '💀 游戏结束', {
        fontFamily: 'monospace',
        fontSize: '30px',
        color: '#ff0044',
      })
      .setOrigin(0.5);

    this.add
      .text(GAME_WIDTH / 2, 140, reason, {
        fontFamily: 'monospace',
        fontSize: '14px',
        color: '#ff6688',
      })
      .setOrigin(0.5);

    this.add
      .text(GAME_WIDTH / 2, 190, `关卡 ${level}`, {
        fontFamily: 'monospace',
        fontSize: '16px',
        color: '#ccccdd',
      })
      .setOrigin(0.5);

    this.add
      .text(GAME_WIDTH / 2, 220, `最终得分: ${score}`, {
        fontFamily: 'monospace',
        fontSize: '18px',
        color: '#ffff00',
      })
      .setOrigin(0.5);

    // 重试
    this.createButton(GAME_WIDTH / 2, 310, '🔄 再来一次', () => {
      this.scene.start('GameScene', { level });
    });

    // 返回菜单
    this.createButton(GAME_WIDTH / 2, 370, '🏠 返回菜单', () => {
      this.scene.start('MenuScene');
    });
  }

  private createButton(x: number, y: number, label: string, onClick: () => void): void {
    this.add
      .text(x, y, label, {
        fontFamily: 'monospace',
        fontSize: '16px',
        color: '#ff0044',
        backgroundColor: '#1a0a1a',
        padding: { x: 24, y: 10 },
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true })
      .on('pointerdown', onClick);
  }
}
