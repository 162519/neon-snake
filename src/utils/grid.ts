import { GRID_SIZE, COLS, ROWS } from './constants';

/** 像素坐标转网格坐标 */
export function pixelToGrid(px: number, py: number): { x: number; y: number } {
  return {
    x: Math.floor(px / GRID_SIZE),
    y: Math.floor(py / GRID_SIZE),
  };
}

/** 网格坐标转像素坐标（格子中心） */
export function gridToPixel(gx: number, gy: number): { x: number; y: number } {
  return {
    x: gx * GRID_SIZE + GRID_SIZE / 2,
    y: gy * GRID_SIZE + GRID_SIZE / 2,
  };
}

/** 生成随机网格位置（避开给定列表） */
export function randomGridPosition(
  exclude: { x: number; y: number }[] = [],
  margin = 0
): { x: number; y: number } {
  const excludeSet = new Set(exclude.map((p) => `${p.x},${p.y}`));
  let pos: { x: number; y: number };
  let attempts = 0;
  do {
    pos = {
      x: Math.floor(Math.random() * (COLS - margin * 2)) + margin,
      y: Math.floor(Math.random() * (ROWS - margin * 2)) + margin,
    };
    attempts++;
    if (attempts > 1000) break; // 安全上限
  } while (excludeSet.has(`${pos.x},${pos.y}`));
  return pos;
}

/** 判断两个网格位置是否相同 */
export function isSamePosition(
  a: { x: number; y: number },
  b: { x: number; y: number }
): boolean {
  return a.x === b.x && a.y === b.y;
}

/** 曼哈顿距离 */
export function manhattanDistance(
  a: { x: number; y: number },
  b: { x: number; y: number }
): number {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}

/** 检查位置是否在边界内 */
export function isInBounds(x: number, y: number): boolean {
  return x >= 0 && x < COLS && y >= 0 && y < ROWS;
}
