import { LevelConfig, getLevelConfig, calculateStars } from '../config/levels';

export class LevelManager {
  currentLevel: number;
  config: LevelConfig;
  private startTime: number;
  elapsedTime: number;
  completed: boolean;

  constructor(level: number) {
    this.currentLevel = level;
    this.config = getLevelConfig(level);
    this.startTime = 0;
    this.elapsedTime = 0;
    this.completed = false;
  }

  start(): void {
    this.startTime = Date.now();
    this.completed = false;
  }

  update(): void {
    if (!this.completed) {
      this.elapsedTime = (Date.now() - this.startTime) / 1000;
    }
  }

  checkComplete(score: number): boolean {
    if (score >= this.config.targetScore) {
      this.completed = true;
      return true;
    }
    return false;
  }

  getStars(score: number): number {
    return calculateStars(score, this.config.targetScore);
  }

  nextLevel(): void {
    this.currentLevel++;
    this.config = getLevelConfig(this.currentLevel);
    this.startTime = Date.now();
    this.elapsedTime = 0;
    this.completed = false;
  }

  reset(): void {
    this.config = getLevelConfig(this.currentLevel);
    this.startTime = Date.now();
    this.elapsedTime = 0;
    this.completed = false;
  }
}
