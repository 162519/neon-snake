import { PowerUpType, GRID_SIZE, COLORS } from '../utils/constants';
import { gridToPixel, randomGridPosition } from '../utils/grid';
import { POWERUP_CONFIGS, PowerUpConfig } from '../config/powerups';
import Phaser from 'phaser';

export interface ActiveBuff {
  type: PowerUpType;
  config: PowerUpConfig;
  remaining: number; // 剩余毫秒
}

interface PickupItem {
  x: number;
  y: number;
  type: PowerUpType;
  config: PowerUpConfig;
}

export class PowerUpSystem {
  private scene: Phaser.Scene;
  private graphics: Phaser.GameObjects.Graphics;
  pickups: PickupItem[];
  activeBuffs: ActiveBuff[];
  private spawnTimer: number;
  private spawnInterval: number = 5000; // 每5秒尝试生成

  // 效果回调
  onPickup?: (type: PowerUpType, config: PowerUpConfig) => void;
  onExpire?: (type: PowerUpType) => void;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    this.graphics = scene.add.graphics();
    this.pickups = [];
    this.activeBuffs = [];
    this.spawnTimer = 0;
  }

  trySpawn(
    delta: number,
    occupiedPositions: { x: number; y: number }[],
    trapFrequencyBonus: number = 0
  ): void {
    this.spawnTimer += delta;
    if (this.spawnTimer < this.spawnInterval) return;
    this.spawnTimer = 0;

    // 随机选一个道具类型（基于概率）
    const types = Object.values(PowerUpType);
    const roll = Math.random();
    let cumulative = 0;

    for (const type of types) {
      const config = POWERUP_CONFIGS[type];
      let chance = config.spawnChance;
      if (type === PowerUpType.TRAP) {
        chance += trapFrequencyBonus;
      }
      cumulative += chance;

      if (roll < cumulative) {
        const pos = randomGridPosition(occupiedPositions, 1);
        this.pickups.push({
          x: pos.x,
          y: pos.y,
          type,
          config,
        });
        // 限制场上道具数
        if (this.pickups.length > 3) {
          this.pickups.shift();
        }
        break;
      }
    }
  }

  checkPickup(x: number, y: number): PickupItem | null {
    const idx = this.pickups.findIndex((p) => p.x === x && p.y === y);
    if (idx >= 0) {
      const [item] = this.pickups.splice(idx, 1);
      // 激活 buff（有时长的）
      if (item.config.duration > 0) {
        // 同类型buff刷新时间
        const existing = this.activeBuffs.findIndex((b) => b.type === item.type);
        if (existing >= 0) {
          this.activeBuffs[existing].remaining = item.config.duration;
        } else {
          this.activeBuffs.push({
            type: item.type,
            config: item.config,
            remaining: item.config.duration,
          });
        }
      }
      this.onPickup?.(item.type, item.config);
      return item;
    }
    return null;
  }

  hasBuff(type: PowerUpType): boolean {
    return this.activeBuffs.some((b) => b.type === type);
  }

  getBuffRemaining(type: PowerUpType): number {
    const buff = this.activeBuffs.find((b) => b.type === type);
    return buff ? Math.ceil(buff.remaining / 1000) : 0;
  }

  getAllPositions(): { x: number; y: number }[] {
    return this.pickups.map((p) => ({ x: p.x, y: p.y }));
  }

  update(delta: number): void {
    // 更新 buff 倒计时
    for (let i = this.activeBuffs.length - 1; i >= 0; i--) {
      this.activeBuffs[i].remaining -= delta;
      if (this.activeBuffs[i].remaining <= 0) {
        this.onExpire?.(this.activeBuffs[i].type);
        this.activeBuffs.splice(i, 1);
      }
    }
  }

  draw(): void {
    this.graphics.clear();

    for (const pickup of this.pickups) {
      const pixel = gridToPixel(pickup.x, pickup.y);
      const size = GRID_SIZE - 2;

      // 发光底座
      this.graphics.fillStyle(pickup.config.color, 0.15);
      this.graphics.fillCircle(pixel.x, pixel.y, size / 2 + 4);

      // 道具方块
      this.graphics.fillStyle(pickup.config.color, 0.8);
      this.graphics.fillRoundedRect(
        pixel.x - size / 2,
        pixel.y - size / 2,
        size,
        size,
        3
      );

      // 边框脉冲
      const time = this.scene.time.now / 400;
      const pulse = 0.4 + 0.6 * Math.sin(time + pickup.x);
      this.graphics.lineStyle(1, pickup.config.color, pulse);
      this.graphics.strokeRoundedRect(
        pixel.x - size / 2,
        pixel.y - size / 2,
        size,
        size,
        3
      );
    }
  }

  destroy(): void {
    this.graphics.destroy();
  }
}
