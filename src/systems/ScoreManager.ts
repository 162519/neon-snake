export class ScoreManager {
  score: number;
  multiplier: number;
  foodEaten: number;
  private multiplierTimer: number;
  private multiplierDuration: number;
  highScores: number[];

  constructor() {
    this.score = 0;
    this.multiplier = 1;
    this.foodEaten = 0;
    this.multiplierTimer = 0;
    this.multiplierDuration = 0;
    this.highScores = [];
  }

  addScore(baseScore: number): void {
    this.score += baseScore * this.multiplier;
    if (baseScore > 0) {
      this.foodEaten++;
    }
  }

  setMultiplier(mult: number, duration: number): void {
    this.multiplier = mult;
    this.multiplierDuration = duration;
    this.multiplierTimer = duration;
  }

  update(delta: number): void {
    if (this.multiplier > 1) {
      this.multiplierTimer -= delta;
      if (this.multiplierTimer <= 0) {
        this.multiplier = 1;
        this.multiplierTimer = 0;
      }
    }
  }

  getMultiplierRemaining(): number {
    return this.multiplier > 1 ? Math.ceil(this.multiplierTimer / 1000) : 0;
  }

  reset(): void {
    this.score = 0;
    this.multiplier = 1;
    this.foodEaten = 0;
    this.multiplierTimer = 0;
  }
}
