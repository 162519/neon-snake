import { Direction } from '../utils/constants';
import Phaser from 'phaser';

export type InputCallback = (direction: Direction) => void;

export class InputManager {
  private scene: Phaser.Scene;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd!: { W: Phaser.Input.Keyboard.Key; A: Phaser.Input.Keyboard.Key; S: Phaser.Input.Keyboard.Key; D: Phaser.Input.Keyboard.Key };
  private key1!: Phaser.Input.Keyboard.Key;
  private key2!: Phaser.Input.Keyboard.Key;
  private key3!: Phaser.Input.Keyboard.Key;
  private key4!: Phaser.Input.Keyboard.Key;
  private spaceKey!: Phaser.Input.Keyboard.Key;
  private rKey!: Phaser.Input.Keyboard.Key;
  private directionCallback: InputCallback | null = null;
  private pauseCallback: (() => void) | null = null;
  private restartCallback: (() => void) | null = null;
  private itemCallbacks: Map<number, () => void> = new Map();

  // 触摸/滑动
  private touchStartX = 0;
  private touchStartY = 0;
  private readonly SWIPE_THRESHOLD = 20;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;

    if (scene.input.keyboard) {
      this.cursors = scene.input.keyboard.createCursorKeys();
      this.wasd = {
        W: scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
        A: scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
        S: scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
        D: scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
      };
      this.key1 = scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ONE);
      this.key2 = scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.TWO);
      this.key3 = scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.THREE);
      this.key4 = scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.FOUR);
      this.spaceKey = scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
      this.rKey = scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.R);
    }

    // 触摸/滑动支持
    scene.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      this.touchStartX = pointer.x;
      this.touchStartY = pointer.y;
    });

    scene.input.on('pointerup', (pointer: Phaser.Input.Pointer) => {
      const dx = pointer.x - this.touchStartX;
      const dy = pointer.y - this.touchStartY;

      if (Math.abs(dx) < this.SWIPE_THRESHOLD && Math.abs(dy) < this.SWIPE_THRESHOLD) {
        return; // 不是滑动
      }

      if (Math.abs(dx) > Math.abs(dy)) {
        this.directionCallback?.(dx > 0 ? Direction.RIGHT : Direction.LEFT);
      } else {
        this.directionCallback?.(dy > 0 ? Direction.DOWN : Direction.UP);
      }
    });
  }

  onDirection(cb: InputCallback): void {
    this.directionCallback = cb;
  }

  onPause(cb: () => void): void {
    this.pauseCallback = cb;
  }

  onRestart(cb: () => void): void {
    this.restartCallback = cb;
  }

  onItemKey(keyIndex: number, cb: () => void): void {
    this.itemCallbacks.set(keyIndex, cb);
  }

  update(): void {
    if (!this.scene.input.keyboard) return;

    // 如果用户正在表单输入框中打字，跳过游戏键盘处理
    const activeEl = document.activeElement;
    if (activeEl && (activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA')) {
      return;
    }

    // 方向输入
    if (this.cursors.up.isDown || this.wasd.W.isDown) {
      this.directionCallback?.(Direction.UP);
    } else if (this.cursors.down.isDown || this.wasd.S.isDown) {
      this.directionCallback?.(Direction.DOWN);
    } else if (this.cursors.left.isDown || this.wasd.A.isDown) {
      this.directionCallback?.(Direction.LEFT);
    } else if (this.cursors.right.isDown || this.wasd.D.isDown) {
      this.directionCallback?.(Direction.RIGHT);
    }

    // 暂停
    if (Phaser.Input.Keyboard.JustDown(this.spaceKey)) {
      this.pauseCallback?.();
    }

    // 重试
    if (Phaser.Input.Keyboard.JustDown(this.rKey)) {
      this.restartCallback?.();
    }

    // 道具快捷键
    if (Phaser.Input.Keyboard.JustDown(this.key1)) this.itemCallbacks.get(0)?.();
    if (Phaser.Input.Keyboard.JustDown(this.key2)) this.itemCallbacks.get(1)?.();
    if (Phaser.Input.Keyboard.JustDown(this.key3)) this.itemCallbacks.get(2)?.();
    if (Phaser.Input.Keyboard.JustDown(this.key4)) this.itemCallbacks.get(3)?.();
  }

  destroy(): void {
    this.scene.input.off('pointerdown');
    this.scene.input.off('pointerup');
  }
}
