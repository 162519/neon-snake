import { Direction, DIRECTION_VECTORS, GRID_SIZE, COLS, ROWS, COLORS, OPPOSITE_DIRECTION } from '../utils/constants';
import { gridToPixel, manhattanDistance, isInBounds } from '../utils/grid';
import Phaser from 'phaser';

interface AISegment {
  x: number;
  y: number;
}

export class AISnake {
  segments: AISegment[];
  direction: Direction;
  graphics: Phaser.GameObjects.Graphics;
  scene: Phaser.Scene;
  alive: boolean;
  private moveTimer: number;
  speed: number; // 移动间隔

  constructor(scene: Phaser.Scene, startX: number, startY: number, speed: number) {
    this.scene = scene;
    this.speed = speed;
    this.moveTimer = 0;
    this.alive = true;
    this.direction = Direction.LEFT;

    this.segments = [
      { x: startX, y: startY },
      { x: startX + 1, y: startY },
      { x: startX + 2, y: startY },
    ];

    this.graphics = scene.add.graphics();
  }

  get head(): AISegment {
    return this.segments[0];
  }

  /**
   * AI 寻路逻辑：
   * 1. 优先朝最近的食物方向移动
   * 2. 避障：避免撞墙、撞自身、撞玩家蛇
   */
  computeDirection(
    foods: { x: number; y: number }[],
    walls: { x: number; y: number }[],
    playerSegments: { x: number; y: number }[],
    otherAISnakes: AISegment[][]
  ): Direction {
    const head = this.head;
    const allObstacles = new Set<string>();

    // 添加墙壁
    for (const w of walls) allObstacles.add(`${w.x},${w.y}`);
    // 添加自身（除头部）
    for (let i = 0; i < this.segments.length; i++) {
      allObstacles.add(`${this.segments[i].x},${this.segments[i].y}`);
    }
    // 添加玩家蛇
    for (const s of playerSegments) allObstacles.add(`${s.x},${s.y}`);
    // 添加其他AI蛇
    for (const ai of otherAISnakes) {
      for (const s of ai) allObstacles.add(`${s.x},${s.y}`);
    }

    const directions = [Direction.UP, Direction.DOWN, Direction.LEFT, Direction.RIGHT];
    const opposite = OPPOSITE_DIRECTION[this.direction];

    // 评分每个方向
    let bestDir = this.direction;
    let bestScore = -Infinity;

    for (const dir of directions) {
      if (dir === opposite) continue; // 不反向

      const vec = DIRECTION_VECTORS[dir];
      const nx = head.x + vec.x;
      const ny = head.y + vec.y;

      // 边界外或障碍物 → 跳过
      if (!isInBounds(nx, ny)) continue;
      if (allObstacles.has(`${nx},${ny}`)) continue;

      let score = 0;

      // 离最近食物越近越好
      if (foods.length > 0) {
        let minDist = Infinity;
        for (const f of foods) {
          const dist = manhattanDistance({ x: nx, y: ny }, f);
          if (dist < minDist) minDist = dist;
        }
        score += (COLS + ROWS - minDist) * 10;
      }

      // 偏好空旷区域（周围格子可用数越多越好）
      let freeNeighbors = 0;
      for (const d2 of directions) {
        const v2 = DIRECTION_VECTORS[d2];
        const nnx = nx + v2.x;
        const nny = ny + v2.y;
        if (isInBounds(nnx, nny) && !allObstacles.has(`${nnx},${nny}`)) {
          freeNeighbors++;
        }
      }
      score += freeNeighbors * 5;

      // 小随机扰动避免多AI蛇走同一条路
      score += Math.random() * 3;

      if (score > bestScore) {
        bestScore = score;
        bestDir = dir;
      }
    }

    return bestDir;
  }

  update(delta: number): void {
    if (!this.alive) return;

    this.moveTimer += delta;
    if (this.moveTimer < this.speed) return;
    this.moveTimer -= this.speed;

    const vec = DIRECTION_VECTORS[this.direction];
    const newHead = {
      x: this.head.x + vec.x,
      y: this.head.y + vec.y,
    };

    this.segments.unshift(newHead);
    this.segments.pop();
  }

  grow(): void {
    const tail = this.segments[this.segments.length - 1];
    this.segments.push({ x: tail.x, y: tail.y });
  }

  draw(): void {
    this.graphics.clear();
    if (!this.alive) return;

    for (let i = this.segments.length - 1; i >= 0; i--) {
      const seg = this.segments[i];
      const pixel = gridToPixel(seg.x, seg.y);
      const size = GRID_SIZE - 1;
      const alpha = 1 - i / (this.segments.length + 6) * 0.4;

      if (i === 0) {
        this.graphics.fillStyle(COLORS.aiSnakeHead, 1);
        this.graphics.fillRoundedRect(
          pixel.x - GRID_SIZE / 2,
          pixel.y - GRID_SIZE / 2,
          size,
          size,
          3
        );
        this.graphics.lineStyle(1, COLORS.aiSnakeHead, 0.3);
        this.graphics.strokeRoundedRect(
          pixel.x - GRID_SIZE / 2 - 1,
          pixel.y - GRID_SIZE / 2 - 1,
          size + 2,
          size + 2,
          4
        );
      } else {
        this.graphics.fillStyle(COLORS.aiSnakeBody, alpha);
        this.graphics.fillRoundedRect(
          pixel.x - GRID_SIZE / 2,
          pixel.y - GRID_SIZE / 2,
          size,
          size,
          2
        );
      }
    }
  }

  destroy(): void {
    this.graphics.destroy();
  }
}
