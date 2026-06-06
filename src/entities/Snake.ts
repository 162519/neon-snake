import { Direction, DIRECTION_VECTORS, GRID_SIZE, COLORS } from '../utils/constants';
import { gridToPixel } from '../utils/grid';
import Phaser from 'phaser';

export interface SnakeSegment {
  x: number;
  y: number;
}

export class Snake {
  segments: SnakeSegment[];
  direction: Direction;
  nextDirection: Direction;
  graphics: Phaser.GameObjects.Graphics;
  scene: Phaser.Scene;
  alive: boolean;
  private moveTimer: number;
  speed: number; // 移动间隔（毫秒）

  constructor(scene: Phaser.Scene, startX: number, startY: number, speed: number) {
    this.scene = scene;
    this.speed = speed;
    this.moveTimer = 0;
    this.alive = true;
    this.direction = Direction.RIGHT;
    this.nextDirection = Direction.RIGHT;

    // 初始身体：3格
    this.segments = [
      { x: startX, y: startY },
      { x: startX - 1, y: startY },
      { x: startX - 2, y: startY },
    ];

    this.graphics = scene.add.graphics();
  }

  get head(): SnakeSegment {
    return this.segments[0];
  }

  get length(): number {
    return this.segments.length;
  }

  setDirection(dir: Direction): void {
    // 防止反向（如正在向右走，不能立刻向左）
    const opposite: Record<Direction, Direction> = {
      [Direction.UP]: Direction.DOWN,
      [Direction.DOWN]: Direction.UP,
      [Direction.LEFT]: Direction.RIGHT,
      [Direction.RIGHT]: Direction.LEFT,
    };
    if (opposite[dir] !== this.direction) {
      this.nextDirection = dir;
    }
  }

  update(delta: number): void {
    if (!this.alive) return;

    this.moveTimer += delta;
    if (this.moveTimer < this.speed) return;
    this.moveTimer -= this.speed;

    // 执行移动
    this.direction = this.nextDirection;
    const vec = DIRECTION_VECTORS[this.direction];
    const newHead = {
      x: this.head.x + vec.x,
      y: this.head.y + vec.y,
    };

    // 插入新头部，移除尾部
    this.segments.unshift(newHead);
    this.segments.pop();
  }

  grow(): void {
    // 在尾部增加一格（复制最后一格）
    const tail = this.segments[this.segments.length - 1];
    this.segments.push({ x: tail.x, y: tail.y });
  }

  shrink(count: number = 2): void {
    const minLength = 3;
    for (let i = 0; i < count; i++) {
      if (this.segments.length > minLength) {
        this.segments.pop();
      }
    }
  }

  draw(): void {
    this.graphics.clear();
    if (!this.alive) return;

    // 绘制身体
    for (let i = this.segments.length - 1; i >= 0; i--) {
      const seg = this.segments[i];
      const pixel = gridToPixel(seg.x, seg.y);
      const size = GRID_SIZE - 1;

      if (i === 0) {
        // 头部 - 发光效果
        this.graphics.fillStyle(COLORS.snakeHead, 1);
        this.graphics.fillRoundedRect(
          pixel.x - GRID_SIZE / 2,
          pixel.y - GRID_SIZE / 2,
          size,
          size,
          4
        );
        // 光晕
        this.graphics.lineStyle(2, COLORS.snakeGlow, 0.3);
        this.graphics.strokeRoundedRect(
          pixel.x - GRID_SIZE / 2 - 2,
          pixel.y - GRID_SIZE / 2 - 2,
          size + 4,
          size + 4,
          6
        );
      } else {
        const alpha = 1 - i / (this.segments.length + 8) * 0.6;
        this.graphics.fillStyle(COLORS.snakeBody, alpha);
        this.graphics.fillRoundedRect(
          pixel.x - GRID_SIZE / 2,
          pixel.y - GRID_SIZE / 2,
          size,
          size,
          3
        );
      }
    }
  }

  destroy(): void {
    this.graphics.destroy();
  }

  setSpeed(speed: number): void {
    this.speed = speed;
  }
}
