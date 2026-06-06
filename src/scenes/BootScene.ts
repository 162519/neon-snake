import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../utils/constants';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  create(): void {
    this.cameras.main.setBackgroundColor('#0a0a1a');

    // 标题
    this.add
      .text(GAME_WIDTH / 2, GAME_HEIGHT / 2 - 20, 'NEON SNAKE', {
        fontFamily: 'monospace',
        fontSize: '32px',
        color: '#00ff88',
      })
      .setOrigin(0.5);

    // 加载提示
    const statusText = this.add
      .text(GAME_WIDTH / 2, GAME_HEIGHT / 2 + 20, '载入中...', {
        fontFamily: 'monospace',
        fontSize: '12px',
        color: '#666688',
      })
      .setOrigin(0.5);

    // 模拟加载动画
    let dots = 0;
    this.time.addEvent({
      delay: 150,
      repeat: 3,
      callback: () => {
        dots++;
        statusText.setText('载入中' + '.'.repeat(dots));
      },
    });

    // 短暂延迟后跳转到认证场景
    this.time.delayedCall(600, () => {
      this.scene.start('AuthScene');
    });
  }
}
