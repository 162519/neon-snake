import { FoodType, GRID_SIZE, COLORS } from '../utils/constants';
import { gridToPixel } from '../utils/grid';
import Phaser from 'phaser';

export interface FoodItem {
  x: number;
  y: number;
  type: FoodType;
  scoreValue: number;
}

export class Food {
  private scene: Phaser.Scene;
  private graphics: Phaser.GameObjects.Graphics;
  foods: FoodItem[];

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    this.graphics = scene.add.graphics();
    this.foods = [];
  }

  spawn(x: number, y: number, type: FoodType = FoodType.NORMAL): void {
    const scoreMap = {
      [FoodType.NORMAL]: 10,
      [FoodType.GOLDEN]: 50,
      [FoodType.POISON]: -20,
    };
    this.foods.push({ x, y, type, scoreValue: scoreMap[type] });
  }

  removeAt(x: number, y: number): FoodItem | undefined {
    const idx = this.foods.findIndex((f) => f.x === x && f.y === y);
    if (idx >= 0) {
      const [removed] = this.foods.splice(idx, 1);
      return removed;
    }
    return undefined;
  }

  getAllPositions(): { x: number; y: number }[] {
    return this.foods.map((f) => ({ x: f.x, y: f.y }));
  }

  draw(): void {
    this.graphics.clear();

    for (const food of this.foods) {
      const pixel = gridToPixel(food.x, food.y);
      const size = GRID_SIZE - 4;

      let color: number;
      let glowColor: number;

      switch (food.type) {
        case FoodType.GOLDEN:
          color = COLORS.foodGolden;
          glowColor = COLORS.foodGolden;
          break;
        case FoodType.POISON:
          color = COLORS.foodPoison;
          glowColor = COLORS.foodPoison;
          break;
        default:
          color = COLORS.foodNormal;
          glowColor = COLORS.foodNormal;
      }

      // 光晕
      this.graphics.fillStyle(glowColor, 0.15);
      this.graphics.fillCircle(pixel.x, pixel.y, size / 2 + 3);

      // 食物本体
      this.graphics.fillStyle(color, 1);
      this.graphics.fillCircle(pixel.x, pixel.y, size / 2);

      // 高光
      this.graphics.fillStyle(0xffffff, 0.3);
      this.graphics.fillCircle(pixel.x - 1, pixel.y - 2, size / 6);

      // 闪烁动画（用 phase 实现周期性发光）
      const time = this.scene.time.now / 500;
      const pulse = 0.6 + 0.4 * Math.sin(time + food.x + food.y);
      this.graphics.lineStyle(1, glowColor, pulse * 0.5);
      this.graphics.strokeCircle(pixel.x, pixel.y, size / 2 + 4);
    }
  }

  destroy(): void {
    this.graphics.destroy();
  }
}
