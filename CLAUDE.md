# Neon Snake — 霓虹贪吃蛇 项目文档

## 技术栈

| 层 | 选型 |
|---|---|
| 游戏引擎 | Phaser.js 3.80 |
| 语言 | TypeScript 6.0 + Vite 8.0 |
| 后端 | Supabase (Auth + PostgreSQL) |
| 视觉 | 科幻霓虹风（深色背景 + 发光线条） |

## 场景流转

```
BootScene → AuthScene → MenuScene ⇄ GameScene
                           ↕            ↓
                      LeaderboardScene  VictoryScene / GameOverScene
                           ↕
                      PauseScene
```

共 8 个 Scene。

## 目录结构

```
src/
├── main.ts                # 入口 + 全局错误捕获
├── scenes/                # 8 个 Phaser Scene
│   ├── BootScene.ts       # 启动加载
│   ├── AuthScene.ts       # 登录/注册/游客（DOM 覆盖层表单）
│   ├── MenuScene.ts       # 主菜单 + 关卡选择 + 进度显示
│   ├── GameScene.ts       # 核心游戏循环
│   ├── PauseScene.ts      # 暂停覆盖层
│   ├── VictoryScene.ts    # 通关结算（星级评价）
│   ├── GameOverScene.ts   # 死亡结算
│   └── LeaderboardScene.ts# 排行榜（按最高单局分）
├── entities/              # 游戏实体
│   ├── Snake.ts           # 玩家蛇（身体段+移动+生长+绘制）
│   ├── AISnake.ts         # AI蛇（曼哈顿距离寻路+避障）
│   └── Food.ts            # 食物（普通/金色/毒）
├── systems/               # 游戏系统
│   ├── InputManager.ts    # 键盘方向键/WASD + 触摸滑动
│   ├── ScoreManager.ts    # 分数 + 倍率计时
│   ├── PowerUpSystem.ts   # 6种道具生成/激活/倒计时/过期
│   ├── CollisionSystem.ts # 碰撞检测（墙壁/蛇身/边界/AI/毒圈）
│   ├── LevelManager.ts    # 关卡配置加载 + 难度参数 + 过关判定
│   └── ShrinkZone.ts      # 毒圈收缩（第4关起）
├── services/              # 后端服务
│   ├── api.ts             # Supabase REST API（upsertProgress 三步兜底防竞态）
│   ├── auth.ts            # 邮箱注册/登录 + 游客 + Token持久化
│   └── sync.ts            # 进度拉取/推送/排行榜同步
├── config/
│   ├── levels.ts          # 20关预设 + 动态生成（6维难度递增）
│   └── powerups.ts        # 道具参数配置
└── utils/
    ├── constants.ts        # 全局常量/颜色主题/枚举
    ├── grid.ts             # 网格坐标工具
    └── storage.ts          # localStorage 封装（游客进度）
```

## 道具系统

| 道具 | 类型 | 效果 | 持续 |
|---|---|---|---|
| ⚡ SPEED | 主动 | 速度×1.5 | 8s |
| 🛡️ SHIELD | 防御 | 免疫碰撞 | 6s |
| 🧲 MAGNET | 辅助 | 吸附4格内食物 | 12s |
| ✨ SCORE_X2 | 增益 | 得分×2 | 12s |
| 👑 GOLDEN_FOOD | 稀有 | +50分 | 瞬发 |
| 💣 TRAP | 负面 | 扣分+减速 | 3s |

## 关卡难度（6维递增）

1. 蛇速度：180ms/格 → 60ms/格
2. 障碍物：0 → 40
3. 通关目标：100 → 1500+
4. AI蛇数量：0 → 4
5. 毒圈：第4关起用，收缩加速
6. 陷阱频率递增

## 计分与同步

- 分数 = 食物基础分 × 倍率（道具有效期内）
- 最高分 = max(历史最高, 本局得分)（不累加）
- 死亡时同步分数到 Supabase（不通关也保存）
- `upsertProgress` 三步兜底：PATCH → POST → 重试PATCH（防TOCTOU竞态）
- InputManager 检测 `document.activeElement`，输入框聚焦时跳过键盘处理

## 数据表

### progress
user_id(UUID PK), username, level, stars, highest_score, total_score

### level_records
user_id, level, score, stars, completed_at

## 已知注意事项

- `.env` 中的 `VITE_SUPABASE_ANON_KEY` 必须用 anon public key，不能是 service_role
- RLS 需要 `Anyone can read leaderboard` 策略允许公开读排行榜
- Auth 需关闭 "Confirm email" 否则注册后无法立即登录
- 游客进度仅存 localStorage，无跨设备同步
