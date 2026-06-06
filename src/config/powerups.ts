import { PowerUpType } from '../utils/constants';

export interface PowerUpConfig {
  type: PowerUpType;
  label: string;
  description: string;
  duration: number; // 毫秒，0 表示瞬发
  spawnChance: number; // 0-1
  color: number;
  effectParams?: Record<string, number>;
}

export const POWERUP_CONFIGS: Record<PowerUpType, PowerUpConfig> = {
  [PowerUpType.SPEED]: {
    type: PowerUpType.SPEED,
    label: '⚡ 加速',
    description: '移动速度提升 50%',
    duration: 8000,
    spawnChance: 0.15,
    color: 0x00ffff,
    effectParams: { speedMultiplier: 1.5 },
  },
  [PowerUpType.SHIELD]: {
    type: PowerUpType.SHIELD,
    label: '🛡️ 护盾',
    description: '免疫所有碰撞伤害',
    duration: 6000,
    spawnChance: 0.1,
    color: 0x4488ff,
  },
  [PowerUpType.MAGNET]: {
    type: PowerUpType.MAGNET,
    label: '🧲 磁铁',
    description: '自动吸附附近食物',
    duration: 12000,
    spawnChance: 0.12,
    color: 0xff88ff,
    effectParams: { magnetRadius: 4 },
  },
  [PowerUpType.SCORE_X2]: {
    type: PowerUpType.SCORE_X2,
    label: '✨ 双倍分',
    description: '所有得分翻倍',
    duration: 12000,
    spawnChance: 0.18,
    color: 0xffff00,
    effectParams: { scoreMultiplier: 2 },
  },
  [PowerUpType.GOLDEN_FOOD]: {
    type: PowerUpType.GOLDEN_FOOD,
    label: '👑 金色食物',
    description: '高价值稀有食物',
    duration: 0,
    spawnChance: 0.08,
    color: 0xff8800,
    effectParams: { scoreValue: 50 },
  },
  [PowerUpType.TRAP]: {
    type: PowerUpType.TRAP,
    label: '💣 陷阱',
    description: '吃到会扣分减速',
    duration: 3000,
    spawnChance: 0.12,
    color: 0xff0044,
    effectParams: { speedMultiplier: 0.5, scorePenalty: 20 },
  },
};
