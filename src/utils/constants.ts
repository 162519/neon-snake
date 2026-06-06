// 游戏全局常量
export const GAME_WIDTH = 800;
export const GAME_HEIGHT = 600;
export const GRID_SIZE = 20; // 每个格子的像素大小
export const COLS = GAME_WIDTH / GRID_SIZE; // 40
export const ROWS = GAME_HEIGHT / GRID_SIZE; // 30

// 颜色主题 - 科幻霓虹
export const COLORS = {
  background: 0x0a0a1a,
  gridLine: 0x1a1a3e,
  snakeHead: 0x00ff88,
  snakeBody: 0x00cc66,
  snakeGlow: 0x00ff88,
  aiSnakeHead: 0xff0066,
  aiSnakeBody: 0xcc0052,
  foodNormal: 0xffff00,
  foodGolden: 0xff8800,
  foodPoison: 0xff0044,
  powerUp: 0x00ffff,
  wall: 0x334466,
  shrinkZone: 0xff004488,
  uiPrimary: '#00ff88',
  uiSecondary: '#ff00ff',
  uiAccent: '#ffff00',
  uiDanger: '#ff0044',
  uiText: '#c0c0e0',
  uiDim: '#666688',
};

// 方向枚举
export enum Direction {
  UP = 'UP',
  DOWN = 'DOWN',
  LEFT = 'LEFT',
  RIGHT = 'RIGHT',
}

// 方向向量
export const DIRECTION_VECTORS: Record<Direction, { x: number; y: number }> = {
  [Direction.UP]: { x: 0, y: -1 },
  [Direction.DOWN]: { x: 0, y: 1 },
  [Direction.LEFT]: { x: -1, y: 0 },
  [Direction.RIGHT]: { x: 1, y: 0 },
};

// 反向映射
export const OPPOSITE_DIRECTION: Record<Direction, Direction> = {
  [Direction.UP]: Direction.DOWN,
  [Direction.DOWN]: Direction.UP,
  [Direction.LEFT]: Direction.RIGHT,
  [Direction.RIGHT]: Direction.LEFT,
};

// 道具类型
export enum PowerUpType {
  SPEED = 'speed',
  SHIELD = 'shield',
  MAGNET = 'magnet',
  SCORE_X2 = 'score_x2',
  GOLDEN_FOOD = 'golden_food',
  TRAP = 'trap',
}

// 食物类型
export enum FoodType {
  NORMAL = 'normal',
  GOLDEN = 'golden',
  POISON = 'poison',
}
