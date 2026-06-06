import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from './utils/constants';
import { BootScene } from './scenes/BootScene';
import { AuthScene } from './scenes/AuthScene';
import { MenuScene } from './scenes/MenuScene';
import { GameScene } from './scenes/GameScene';
import { PauseScene } from './scenes/PauseScene';
import { VictoryScene } from './scenes/VictoryScene';
import { GameOverScene } from './scenes/GameOverScene';
import { LeaderboardScene } from './scenes/LeaderboardScene';

// 全局错误捕获 — 方便定位问题
window.addEventListener('error', (e) => {
  console.error('🌍 Global Error:', e.message, e.filename, e.lineno, e.colno, e.error);
  const el = document.getElementById('error-debug');
  if (el) {
    el.textContent = `Error: ${e.message}\n${e.filename}:${e.lineno}`;
    el.style.display = 'block';
  }
});

window.addEventListener('unhandledrejection', (e) => {
  console.error('🌍 Unhandled Rejection:', e.reason);
  const el = document.getElementById('error-debug');
  if (el) {
    el.textContent = `Rejection: ${e.reason}`;
    el.style.display = 'block';
  }
});

// 调试错误显示区
const debugEl = document.createElement('div');
debugEl.id = 'error-debug';
debugEl.style.cssText =
  'display:none;position:fixed;bottom:0;left:0;right:0;background:#300;color:#f66;padding:12px;font-family:monospace;font-size:11px;z-index:999;white-space:pre-wrap;';
document.body.appendChild(debugEl);

try {
  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: 'game-container',
    width: GAME_WIDTH,
    height: GAME_HEIGHT,
    backgroundColor: '#0a0a1a',
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
      min: { width: 320, height: 240 },
      max: { width: 1600, height: 1200 },
    },
    input: { keyboard: true, touch: true },
    scene: [BootScene, AuthScene, MenuScene, GameScene, PauseScene, VictoryScene, GameOverScene, LeaderboardScene],
  };

  new Phaser.Game(config);
  console.log('🎮 Neon Snake initialized successfully');
} catch (err) {
  console.error('🎮 Failed to start game:', err);
  debugEl.textContent = `Start Error: ${err}`;
  debugEl.style.display = 'block';
}
