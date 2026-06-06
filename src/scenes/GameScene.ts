import Phaser from 'phaser';
import {
  GAME_WIDTH,
  GAME_HEIGHT,
  GRID_SIZE,
  COLS,
  ROWS,
  COLORS,
  PowerUpType,
  FoodType,
} from '../utils/constants';
import { randomGridPosition } from '../utils/grid';
import { Snake } from '../entities/Snake';
import { AISnake } from '../entities/AISnake';
import { Food } from '../entities/Food';
import { InputManager } from '../systems/InputManager';
import { ScoreManager } from '../systems/ScoreManager';
import { PowerUpSystem } from '../systems/PowerUpSystem';
import { CollisionSystem } from '../systems/CollisionSystem';
import { LevelManager } from '../systems/LevelManager';
import { ShrinkZone } from '../systems/ShrinkZone';
import { authService } from '../services/auth';
import { syncService } from '../services/sync';
import { saveLocalProgress, loadLocalProgress } from '../utils/storage';

export class GameScene extends Phaser.Scene {
  private snake!: Snake;
  private aiSnakes: AISnake[] = [];
  private food!: Food;
  private inputManager!: InputManager;
  private scoreManager!: ScoreManager;
  private powerUpSystem!: PowerUpSystem;
  private levelManager!: LevelManager;
  private shrinkZone!: ShrinkZone;

  private walls: { x: number; y: number }[] = [];
  private levelText!: Phaser.GameObjects.Text;
  private scoreText!: Phaser.GameObjects.Text;
  private targetText!: Phaser.GameObjects.Text;
  private buffsText!: Phaser.GameObjects.Text;
  private isPaused = false;
  private gameOver = false;
  private currentLevel = 1;

  constructor() {
    super({ key: 'GameScene' });
  }

  init(data: { level?: number }): void {
    this.currentLevel = data.level || 1;
  }

  create(): void {
    this.cameras.main.setBackgroundColor(COLORS.background);
    this.walls = [];
    this.aiSnakes = [];
    this.gameOver = false;
    this.isPaused = false;

    // 画网格背景
    this.drawGrid();

    // 初始化系统
    this.levelManager = new LevelManager(this.currentLevel);
    this.scoreManager = new ScoreManager();
    this.powerUpSystem = new PowerUpSystem(this);

    const config = this.levelManager.config;

    // 蛇
    const startX = Math.floor(COLS / 4);
    const startY = Math.floor(ROWS / 2);
    this.snake = new Snake(this, startX, startY, config.snakeSpeed);

    // 食物
    this.food = new Food(this);
    this.spawnFoods(config);

    // 墙壁
    this.generateWalls(config.wallCount);

    // AI蛇
    for (let i = 0; i < config.aiSnakeCount; i++) {
      const aiX = COLS - Math.floor(COLS / 4) + i * 5;
      const aiY = Math.floor(ROWS / 3) + i * 8;
      const ai = new AISnake(this, aiX, aiY, config.snakeSpeed + 20);
      this.aiSnakes.push(ai);
    }

    // 毒圈
    this.shrinkZone = new ShrinkZone(
      this,
      config.shrinkStartDelay,
      config.shrinkDuration
    );

    // 输入
    this.inputManager = new InputManager(this);
    this.inputManager.onDirection((dir) => this.snake.setDirection(dir));
    this.inputManager.onPause(() => this.togglePause());
    this.inputManager.onRestart(() => this.restartLevel());

    // 道具回调
    this.powerUpSystem.onPickup = (type, config) => {
      this.applyPowerUp(type, config);
    };
    this.powerUpSystem.onExpire = (type) => {
      this.removePowerUp(type);
    };

    // UI
    this.createUI();

    // 初始化
    this.levelManager.start();
  }

  private drawGrid(): void {
    const g = this.add.graphics();
    g.lineStyle(1, COLORS.gridLine, 0.3);
    for (let x = 0; x <= GAME_WIDTH; x += GRID_SIZE) {
      g.lineBetween(x, 0, x, GAME_HEIGHT);
    }
    for (let y = 0; y <= GAME_HEIGHT; y += GRID_SIZE) {
      g.lineBetween(0, y, GAME_WIDTH, y);
    }
  }

  private spawnFoods(config: { goldenFoodChance: number; trapFrequency: number }): void {
    // 清除旧食物
    this.food.foods = [];

    // 普通食物：保持3-5个
    const normalCount = 3 + Math.floor(Math.random() * 3);
    for (let i = 0; i < normalCount; i++) {
      const pos = randomGridPosition(this.getAllOccupiedPositions(), 1);
      this.food.spawn(pos.x, pos.y, FoodType.NORMAL);
    }

    // 金色食物
    if (Math.random() < config.goldenFoodChance) {
      const pos = randomGridPosition(this.getAllOccupiedPositions(), 1);
      this.food.spawn(pos.x, pos.y, FoodType.GOLDEN);
    }

    // 毒食物（随陷阱频率）
    if (Math.random() < config.trapFrequency) {
      const pos = randomGridPosition(this.getAllOccupiedPositions(), 1);
      this.food.spawn(pos.x, pos.y, FoodType.POISON);
    }
  }

  private generateWalls(count: number): void {
    this.walls = [];
    const margin = 3;
    for (let i = 0; i < count; i++) {
      const pos = randomGridPosition(this.getAllOccupiedPositions(), margin);
      this.walls.push(pos);
    }
  }

  private getAllOccupiedPositions(): { x: number; y: number }[] {
    const positions: { x: number; y: number }[] = [];
    positions.push(...this.snake.segments);
    positions.push(...this.walls);
    positions.push(...this.food.getAllPositions());
    positions.push(...this.powerUpSystem.getAllPositions());
    for (const ai of this.aiSnakes) {
      positions.push(...ai.segments);
    }
    return positions;
  }

  private createUI(): void {
    // 顶部信息栏背景
    const uiBg = this.add.graphics();
    uiBg.fillStyle(0x0a0a1a, 0.85);
    uiBg.fillRect(0, 0, GAME_WIDTH, 40);
    uiBg.lineStyle(1, 0x00ff88, 0.3);
    uiBg.lineBetween(0, 40, GAME_WIDTH, 40);

    const config = this.levelManager.config;
    const textStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: 'monospace',
      fontSize: '13px',
      color: COLORS.uiText,
    };

    this.levelText = this.add.text(10, 12, `关卡 ${config.level}: ${config.name}`, textStyle);
    this.scoreText = this.add.text(250, 12, `分数: 0`, textStyle);
    this.targetText = this.add.text(480, 12, `目标: ${config.targetScore}`, textStyle);
    this.buffsText = this.add.text(10, 44, '', {
      fontFamily: 'monospace',
      fontSize: '11px',
      color: '#00ffff',
    });
  }

  update(time: number, delta: number): void {
    if (this.gameOver || this.isPaused) return;

    // 更新系统
    this.inputManager.update();
    this.levelManager.update();

    if (!this.snake.alive) return;

    // 蛇移动
    this.snake.update(delta);

    // AI蛇移动与寻路
    for (const ai of this.aiSnakes) {
      if (!ai.alive) continue;
      const otherAISegments = this.aiSnakes
        .filter((a) => a !== ai)
        .map((a) => a.segments);
      ai.direction = ai.computeDirection(
        this.food.getAllPositions(),
        this.walls,
        this.snake.segments,
        otherAISegments
      );
      ai.update(delta);
    }

    // 道具更新
    this.powerUpSystem.update(delta);
    this.powerUpSystem.trySpawn(
      delta,
      this.getAllOccupiedPositions(),
      this.levelManager.config.trapFrequency
    );

    // 分数管理
    this.scoreManager.update(delta);

    // 毒圈
    this.shrinkZone.update(delta);

    // 碰撞检测
    this.checkCollisions();

    // AI蛇吃食物
    for (const ai of this.aiSnakes) {
      if (!ai.alive) continue;
      const food = this.food.removeAt(ai.head.x, ai.head.y);
      if (food) {
        ai.grow();
        if (food.type === FoodType.POISON) {
          ai.alive = false;
        }
      }
    }

    // 检测通关
    if (this.levelManager.checkComplete(this.scoreManager.score)) {
      this.onLevelComplete();
    }

    // 保持食物数量
    this.maintainFoodCount();

    // 绘制
    this.drawWalls();
    this.food.draw();
    this.snake.draw();
    this.powerUpSystem.draw();
    for (const ai of this.aiSnakes) ai.draw();
    this.shrinkZone.draw();
    this.updateUI();
  }

  private checkCollisions(): void {
    const head = this.snake.head;

    // AI蛇段
    const aiSegments = this.aiSnakes
      .filter((a) => a.alive)
      .map((a) => a.segments);

    const result = CollisionSystem.check(
      head.x,
      head.y,
      this.snake.segments,
      this.walls,
      aiSegments,
      this.shrinkZone.safeRect
    );

    // 护盾免疫
    if (this.powerUpSystem.hasBuff(PowerUpType.SHIELD)) return;

    if (CollisionSystem.isDead(result)) {
      this.onGameOver();
      return;
    }

    // 食物碰撞
    const foodItem = this.food.removeAt(head.x, head.y);
    if (foodItem) {
      if (foodItem.type === FoodType.POISON) {
        // 毒食物：扣分 + 缩短
        this.scoreManager.addScore(foodItem.scoreValue);
        this.snake.shrink(3);
        // 减速
        if (!this.powerUpSystem.hasBuff(PowerUpType.SPEED)) {
          this.snake.setSpeed(this.levelManager.config.snakeSpeed * 0.6);
          this.time.delayedCall(3000, () => {
            this.snake.setSpeed(this.levelManager.config.snakeSpeed);
          });
        }
      } else {
        // 正常/金色食物
        this.scoreManager.addScore(foodItem.scoreValue);
        this.snake.grow();
      }
    }

    // 道具拾取
    const pickup = this.powerUpSystem.checkPickup(head.x, head.y);
    if (pickup) {
      // 回调会自动处理
    }

    // 磁铁效果：自动吸附
    if (this.powerUpSystem.hasBuff(PowerUpType.MAGNET)) {
      const magnetRadius = 4;
      for (let i = this.food.foods.length - 1; i >= 0; i--) {
        const f = this.food.foods[i];
        const dx = Math.abs(f.x - head.x);
        const dy = Math.abs(f.y - head.y);
        if (dx <= magnetRadius && dy <= magnetRadius && f.type !== FoodType.POISON) {
          // 直接吃掉
          this.food.removeAt(f.x, f.y);
          this.scoreManager.addScore(f.scoreValue);
          this.snake.grow();
        }
      }
    }
  }

  private applyPowerUp(type: PowerUpType, config: { effectParams?: Record<string, number> }): void {
    const params = config.effectParams || {};

    switch (type) {
      case PowerUpType.SPEED:
        this.snake.setSpeed(
          this.levelManager.config.snakeSpeed / (params.speedMultiplier || 1.5)
        );
        break;
      case PowerUpType.SCORE_X2:
        this.scoreManager.setMultiplier(
          params.scoreMultiplier || 2,
          12000
        );
        break;
      case PowerUpType.GOLDEN_FOOD:
        // 瞬发：立即加分
        this.scoreManager.addScore(params.scoreValue || 50);
        break;
      default:
        break;
    }
  }

  private removePowerUp(type: PowerUpType): void {
    switch (type) {
      case PowerUpType.SPEED:
        this.snake.setSpeed(this.levelManager.config.snakeSpeed);
        break;
      case PowerUpType.SCORE_X2:
        this.scoreManager.setMultiplier(1, 0);
        break;
      default:
        break;
    }
  }

  private maintainFoodCount(): void {
    const normalFoods = this.food.foods.filter((f) => f.type === FoodType.NORMAL).length;
    if (normalFoods < 2) {
      const pos = randomGridPosition(this.getAllOccupiedPositions(), 1);
      this.food.spawn(pos.x, pos.y, FoodType.NORMAL);
    }
  }

  private drawWalls(): void {
    // 墙壁由静态 graphics 绘制一次即可，放在 create 中更合适
    const wallGraphics = this.children.getByName('wallGraphics') as Phaser.GameObjects.Graphics;
    if (wallGraphics) wallGraphics.destroy();

    const g = this.add.graphics();
    g.setName('wallGraphics');
    for (const w of this.walls) {
      g.fillStyle(COLORS.wall, 0.8);
      g.fillRoundedRect(
        w.x * GRID_SIZE + 1,
        w.y * GRID_SIZE + 1,
        GRID_SIZE - 2,
        GRID_SIZE - 2,
        2
      );
      g.lineStyle(1, COLORS.wall, 0.4);
      g.strokeRoundedRect(
        w.x * GRID_SIZE + 1,
        w.y * GRID_SIZE + 1,
        GRID_SIZE - 2,
        GRID_SIZE - 2,
        2
      );
    }
  }

  private updateUI(): void {
    this.scoreText.setText(`分数: ${this.scoreManager.score}`);
    if (this.scoreManager.multiplier > 1) {
      this.scoreText.setText(
        `分数: ${this.scoreManager.score} (x${this.scoreManager.multiplier})`
      );
    }

    // Buff 显示
    const activeBuffs = this.powerUpSystem.activeBuffs;
    if (activeBuffs.length > 0) {
      const buffLabels = activeBuffs.map(
        (b) => `${b.config.label} ${Math.ceil(b.remaining / 1000)}s`
      );
      this.buffsText.setText(buffLabels.join(' | '));
      this.buffsText.setVisible(true);
    } else {
      this.buffsText.setVisible(false);
    }
  }

  private onLevelComplete(): void {
    this.gameOver = true;
    const stars = this.levelManager.getStars(this.scoreManager.score);

    // 快照当前数据（避免场景切换后 this 状态丢失）
    const snapshot = {
      level: this.levelManager.currentLevel,
      score: this.scoreManager.score,
      elapsed: Math.floor(this.levelManager.elapsedTime),
    };

    // 后台保存，不阻塞界面跳转
    this.saveProgress(stars);

    this.time.delayedCall(500, () => {
      this.scene.start('VictoryScene', {
        level: snapshot.level,
        score: snapshot.score,
        stars,
        time: snapshot.elapsed,
      });
    });
  }

  private onGameOver(): void {
    this.snake.alive = false;
    this.gameOver = true;

    // 死亡时也保存进度（仅同步分数，不通关解锁）
    if (authService.isLoggedIn && !authService.isGuest) {
      const finalScore = this.scoreManager.score;
      (async () => {
        try {
          const existing = await syncService.pullProgress();
          await syncService.pushProgress({
            level: existing?.level || 1,
            stars: existing?.stars || 0,
            highestScore: Math.max(existing?.highest_score || 0, finalScore),
            totalScore: Math.max(existing?.total_score || 0, finalScore),
          });
        } catch (err) { console.warn('同步失败:', err); }
      })();
    }

    this.time.delayedCall(800, () => {
      this.scene.start('GameOverScene', {
        level: this.levelManager.currentLevel,
        score: this.scoreManager.score,
        reason: '碰撞死亡',
      });
    });
  }

  private saveProgress(stars: number): void {
    const newLevel = this.levelManager.currentLevel + 1;
    const finalScore = this.scoreManager.score;

    if (authService.isLoggedIn && !authService.isGuest) {
      // 后台异步同步，不阻塞 UI
      (async () => {
        try {
          const existing = await syncService.pullProgress();
          const currentMax = existing?.level || 1;
          await syncService.pushProgress({
            level: Math.max(currentMax, newLevel),
            stars: (existing?.stars || 0) + stars,
            highestScore: Math.max(existing?.highest_score || 0, finalScore),
            totalScore: Math.max(existing?.total_score || 0, finalScore),
          });
          await syncService.recordLevel(
            this.levelManager.currentLevel,
            finalScore,
            stars
          );
        } catch (err) {
          console.warn('进度同步失败:', err);
        }
      })();
    } else {
      const local = loadLocalProgress();
      saveLocalProgress({
        level: Math.max(local.level, newLevel),
        stars: local.stars + stars,
        highestScore: Math.max(local.highestScore, finalScore),
        totalScore: local.totalScore + finalScore,
      });
    }
  }

  private togglePause(): void {
    this.isPaused = !this.isPaused;
    if (this.isPaused) {
      this.scene.launch('PauseScene', { level: this.currentLevel });
      this.scene.pause();
    }
  }

  private restartLevel(): void {
    this.scene.restart({ level: this.currentLevel });
  }

  shutdown(): void {
    this.inputManager?.destroy();
    this.snake?.destroy();
    this.food?.destroy();
    this.powerUpSystem?.destroy();
    this.shrinkZone?.destroy();
    for (const ai of this.aiSnakes) ai.destroy();
  }
}
