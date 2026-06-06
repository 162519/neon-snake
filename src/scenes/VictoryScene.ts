import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../utils/constants';

interface VictoryData {
  level: number;
  score: number;
  stars: number;
  time: number;
}

export class VictoryScene extends Phaser.Scene {
  constructor() {
    super({ key: 'VictoryScene' });
  }

  create(data: VictoryData): void {
    this.cameras.main.setBackgroundColor('#0a0a1a');

    const { level, score, stars, time } = data;

    // 胜利特效背景
    this.add
      .text(GAME_WIDTH / 2, 60, '🏆 关卡通过！', {
        fontFamily: 'monospace',
        fontSize: '32px',
        color: '#ffff00',
      })
      .setOrigin(0.5);

    // 星级
    const starStr = '⭐'.repeat(stars) + '☆'.repeat(3 - stars);
    this.add
      .text(GAME_WIDTH / 2, 120, starStr, {
        fontFamily: 'monospace',
        fontSize: '36px',
        color: '#ff8800',
      })
      .setOrigin(0.5);

    // 统计
    const stats = [
      `关卡: ${level}`,
      `得分: ${score}`,
      `用时: ${time}秒`,
      `评价: ${stars === 3 ? '完美！' : stars === 2 ? '优秀' : '通关'}`,
    ];

    stats.forEach((text, i) => {
      this.add
        .text(GAME_WIDTH / 2, 190 + i * 30, text, {
          fontFamily: 'monospace',
          fontSize: '15px',
          color: '#ccccdd',
        })
        .setOrigin(0.5);
    });

    // 下一关
    this.createButton(GAME_WIDTH / 2, 350, '▶ 下一关', () => {
      this.scene.start('GameScene', { level: level + 1 });
    });

    // 重试本关
    this.createButton(GAME_WIDTH / 2, 410, '🔄 重新挑战', () => {
      this.scene.start('GameScene', { level });
    });

    // 返回菜单
    this.createButton(GAME_WIDTH / 2, 470, '🏠 返回菜单', () => {
      this.scene.start('MenuScene');
    });
  }

  private createButton(x: number, y: number, label: string, onClick: () => void): void {
    this.add
      .text(x, y, label, {
        fontFamily: 'monospace',
        fontSize: '16px',
        color: '#00ff88',
        backgroundColor: '#1a1a3e',
        padding: { x: 24, y: 10 },
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true })
      .on('pointerdown', onClick);
  }
}
