export interface LevelConfig {
  level: number;
  name: string;
  targetScore: number; // 过关所需分数
  snakeSpeed: number; // 移动间隔（毫秒），越小越快
  wallCount: number; // 障碍物数量
  aiSnakeCount: number; // AI蛇数量
  shrinkEnabled: boolean; // 是否启用毒圈
  shrinkStartDelay: number; // 毒圈开始收缩延迟（秒）
  shrinkDuration: number; // 毒圈收缩总时长（秒）
  trapFrequency: number; // 陷阱出现概率加成（0-1）
  goldenFoodChance: number; // 金色食物概率
}

/**
 * 关卡配置表
 * 难度随关卡递增：速度↑ 障碍物↑ 目标↑ AI蛇↑ 毒圈收缩
 */
export const LEVEL_CONFIGS: LevelConfig[] = [
  // 第1关 - 新手入门
  {
    level: 1,
    name: '霓虹初现',
    targetScore: 100,
    snakeSpeed: 180,
    wallCount: 0,
    aiSnakeCount: 0,
    shrinkEnabled: false,
    shrinkStartDelay: 0,
    shrinkDuration: 0,
    trapFrequency: 0,
    goldenFoodChance: 0.05,
  },
  // 第2关
  {
    level: 2,
    name: '电路迷宫',
    targetScore: 200,
    snakeSpeed: 160,
    wallCount: 5,
    aiSnakeCount: 0,
    shrinkEnabled: false,
    shrinkStartDelay: 0,
    shrinkDuration: 0,
    trapFrequency: 0.05,
    goldenFoodChance: 0.08,
  },
  // 第3关
  {
    level: 3,
    name: '脉冲加速',
    targetScore: 350,
    snakeSpeed: 140,
    wallCount: 10,
    aiSnakeCount: 1,
    shrinkEnabled: false,
    shrinkStartDelay: 0,
    shrinkDuration: 0,
    trapFrequency: 0.1,
    goldenFoodChance: 0.1,
  },
  // 第4关
  {
    level: 4,
    name: '数据风暴',
    targetScore: 500,
    snakeSpeed: 120,
    wallCount: 15,
    aiSnakeCount: 1,
    shrinkEnabled: true,
    shrinkStartDelay: 15,
    shrinkDuration: 60,
    trapFrequency: 0.15,
    goldenFoodChance: 0.12,
  },
  // 第5关
  {
    level: 5,
    name: '赛博围城',
    targetScore: 700,
    snakeSpeed: 110,
    wallCount: 20,
    aiSnakeCount: 2,
    shrinkEnabled: true,
    shrinkStartDelay: 12,
    shrinkDuration: 50,
    trapFrequency: 0.2,
    goldenFoodChance: 0.15,
  },
  // 第6关起 — 动态生成
  ...generateDynamicLevels(6, 20),
];

function generateDynamicLevels(start: number, count: number): LevelConfig[] {
  const levels: LevelConfig[] = [];
  for (let i = 0; i < count; i++) {
    const lv = start + i;
    levels.push({
      level: lv,
      name: `深度 ${lv}`,
      targetScore: 700 + (lv - 5) * 200,
      snakeSpeed: Math.max(60, 110 - (lv - 5) * 5),
      wallCount: Math.min(40, 20 + (lv - 5) * 3),
      aiSnakeCount: Math.min(4, 2 + Math.floor((lv - 5) / 3)),
      shrinkEnabled: lv >= 4,
      shrinkStartDelay: Math.max(5, 12 - (lv - 5)),
      shrinkDuration: Math.max(25, 50 - (lv - 5) * 3),
      trapFrequency: Math.min(0.4, 0.2 + (lv - 5) * 0.03),
      goldenFoodChance: Math.min(0.25, 0.15 + (lv - 5) * 0.02),
    });
  }
  return levels;
}

/** 获取关卡配置 */
export function getLevelConfig(level: number): LevelConfig {
  const config = LEVEL_CONFIGS.find((c) => c.level === level);
  if (config) return config;
  // 超出预设，动态生成
  return {
    level,
    name: `无尽 ${level}`,
    targetScore: 700 + (level - 5) * 200,
    snakeSpeed: Math.max(60, 110 - (level - 5) * 5),
    wallCount: Math.min(40, 20 + (level - 5) * 3),
    aiSnakeCount: Math.min(4, 2 + Math.floor((level - 5) / 3)),
    shrinkEnabled: level >= 4,
    shrinkStartDelay: Math.max(5, 12 - (level - 5)),
    shrinkDuration: Math.max(25, 50 - (level - 5) * 3),
    trapFrequency: Math.min(0.4, 0.2 + (level - 5) * 0.03),
    goldenFoodChance: Math.min(0.25, 0.15 + (level - 5) * 0.02),
  };
}

/** 计算星级评价 (1-3) */
export function calculateStars(score: number, targetScore: number): number {
  const ratio = score / targetScore;
  if (ratio >= 2.5) return 3;
  if (ratio >= 1.5) return 2;
  return 1;
}
