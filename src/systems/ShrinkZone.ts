import { COLS, ROWS, COLORS } from '../utils/constants';
import Phaser from 'phaser';

export class ShrinkZone {
  scene: Phaser.Scene;
  graphics: Phaser.GameObjects.Graphics;
  enabled: boolean;
  rect: { x: number; y: number; w: number; h: number }; // 安全区
  private shrinkTimer: number;
  private startDelay: number;
  private shrinkDuration: number;
  private isShrinking: boolean;
  private readonly shrinkTarget = 0.3; // 缩小到的比例
  private phase: number; // 用于视觉脉冲

  constructor(
    scene: Phaser.Scene,
    startDelay: number,
    shrinkDuration: number
  ) {
    this.scene = scene;
    this.graphics = scene.add.graphics();
    this.enabled = startDelay > 0 && shrinkDuration > 0;
    this.startDelay = startDelay * 1000; // 转毫秒
    this.shrinkDuration = shrinkDuration * 1000;
    this.shrinkTimer = 0;
    this.isShrinking = false;
    this.phase = 0;
    this.rect = { x: 0, y: 0, w: COLS, h: ROWS };
  }

  get safeRect(): { x: number; y: number; w: number; h: number } | null {
    return this.enabled ? this.rect : null;
  }

  update(delta: number): void {
    if (!this.enabled) return;

    this.shrinkTimer += delta;
    this.phase += delta * 0.002;

    if (!this.isShrinking && this.shrinkTimer >= this.startDelay) {
      this.isShrinking = true;
      this.shrinkTimer = 0;
    }

    if (this.isShrinking) {
      const progress = Math.min(1, this.shrinkTimer / this.shrinkDuration);
      const targetW = Math.ceil(COLS * this.shrinkTarget);
      const targetH = Math.ceil(ROWS * this.shrinkTarget);
      const currentW = Math.ceil(COLS - (COLS - targetW) * progress);
      const currentH = Math.ceil(ROWS - (ROWS - targetH) * progress);
      const offsetX = Math.floor((COLS - currentW) / 2);
      const offsetY = Math.floor((ROWS - currentH) / 2);

      this.rect = { x: offsetX, y: offsetY, w: currentW, h: currentH };
    }
  }

  draw(): void {
    this.graphics.clear();
    if (!this.enabled && !this.isShrinking) return;

    // 先显示倒计时预警线
    if (!this.isShrinking && this.enabled) {
      const remaining = Math.ceil((this.startDelay - this.shrinkTimer) / 1000);
      if (remaining <= 5 && remaining > 0) {
        // 闪烁边框
        const alpha = 0.3 + 0.3 * Math.sin(this.phase * 3);
        this.graphics.lineStyle(2, 0xff0044, alpha);
        this.graphics.strokeRect(0, 0, COLS * 20, ROWS * 20);
      }
      return;
    }

    // 毒圈外变暗
    const fullW = COLS * 20;
    const fullH = ROWS * 20;
    const safeX = this.rect.x * 20;
    const safeY = this.rect.y * 20;
    const safeW = this.rect.w * 20;
    const safeH = this.rect.h * 20;

    // 四边暗色覆盖
    const pulseAlpha = 0.35 + 0.1 * Math.sin(this.phase);
    this.graphics.fillStyle(0xff0044, pulseAlpha);

    // 上
    if (safeY > 0) this.graphics.fillRect(0, 0, fullW, safeY);
    // 下
    if (safeY + safeH < fullH) this.graphics.fillRect(0, safeY + safeH, fullW, fullH - safeY - safeH);
    // 左
    if (safeX > 0) this.graphics.fillRect(0, safeY, safeX, safeH);
    // 右
    if (safeX + safeW < fullW) this.graphics.fillRect(safeX + safeW, safeY, fullW - safeX - safeW, safeH);

    // 毒圈边界
    this.graphics.lineStyle(2, 0xff0044, 0.8);
    this.graphics.strokeRect(safeX, safeY, safeW, safeH);
  }

  destroy(): void {
    this.graphics.destroy();
  }
}
