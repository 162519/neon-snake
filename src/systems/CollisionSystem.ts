import { isInBounds } from '../utils/grid';

export interface CollisionResult {
  wall: boolean;
  self: boolean;
  boundary: boolean;
  aiSnake: boolean;
  shrinkZone: boolean;
}

export class CollisionSystem {
  /**
   * 检测蛇头碰撞
   */
  static check(
    headX: number,
    headY: number,
    bodySegments: { x: number; y: number }[],
    walls: { x: number; y: number }[],
    aiSegmentsList: { x: number; y: number }[][],
    shrinkRect?: { x: number; y: number; w: number; h: number } | null
  ): CollisionResult {
    const result: CollisionResult = {
      wall: false,
      self: false,
      boundary: false,
      aiSnake: false,
      shrinkZone: false,
    };

    // 边界碰撞
    if (!isInBounds(headX, headY)) {
      result.boundary = true;
    }

    // 墙壁碰撞
    const wallSet = new Set(walls.map((w) => `${w.x},${w.y}`));
    if (wallSet.has(`${headX},${headY}`)) {
      result.wall = true;
    }

    // 自身碰撞（跳过头部，从索引1开始）
    for (let i = 1; i < bodySegments.length; i++) {
      if (bodySegments[i].x === headX && bodySegments[i].y === headY) {
        result.self = true;
        break;
      }
    }

    // AI蛇碰撞
    for (const aiSegments of aiSegmentsList) {
      for (const seg of aiSegments) {
        if (seg.x === headX && seg.y === headY) {
          result.aiSnake = true;
          break;
        }
      }
      if (result.aiSnake) break;
    }

    // 毒圈碰撞
    if (shrinkRect) {
      if (
        headX < shrinkRect.x ||
        headX >= shrinkRect.x + shrinkRect.w ||
        headY < shrinkRect.y ||
        headY >= shrinkRect.y + shrinkRect.h
      ) {
        result.shrinkZone = true;
      }
    }

    return result;
  }

  static isDead(result: CollisionResult): boolean {
    return result.wall || result.self || result.boundary || result.aiSnake || result.shrinkZone;
  }
}
