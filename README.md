# 🐍 Neon Snake — 霓虹贪吃蛇

科幻霓虹风格的闯关型贪吃蛇游戏，支持 PC 端和移动端。

![Tech Stack](https://img.shields.io/badge/Phaser-3.80-00ff88?style=flat-square)
![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178c6?style=flat-square)
![Vite](https://img.shields.io/badge/Vite-8.0-646cff?style=flat-square)
![Supabase](https://img.shields.io/badge/Supabase-BaaS-3ecf8e?style=flat-square)

## ✨ 特性

- 🎮 **闯关模式** — 20+ 关卡，难度逐级递增
- ⚡ **6 种道具** — 加速、护盾、磁铁、倍分、金色食物、陷阱
- 🐍 **AI 敌方蛇** — 智能寻路，与你抢夺食物
- 🕳️ **毒圈收缩** — 后期关卡安全区逐渐缩小
- 🔐 **账号系统** — 邮箱注册/登录 + 游客模式
- ☁️ **云端同步** — 进度、分数自动同步到 Supabase
- 🏅 **排行榜** — 按最高单局分排名
- 📱 **双端适配** — PC 键盘 + 移动端触屏滑动
- 🌃 **赛博霓虹美学** — 深色背景、发光线条、脉冲动画

## 🎯 道具系统

| 道具 | 效果 | 持续 |
|---|---|---|
| ⚡ 加速 | 移动速度提升 50% | 8s |
| 🛡️ 护盾 | 免疫所有碰撞伤害 | 6s |
| 🧲 磁铁 | 自动吸附 4 格内食物 | 12s |
| ✨ 双倍分 | 所有得分翻倍 | 12s |
| 👑 金色食物 | 稀有高价值（50分） | 单次 |
| 💣 陷阱 | 扣分减速 | 3s |

## 📈 难度曲线

| 维度 | 递增方式 |
|---|---|
| 🏃 蛇速度 | 180ms/格 → 60ms/格 |
| 🧱 障碍物 | 0 → 40 堵墙 |
| 🎯 通关目标 | 100 → 1500+ 分 |
| 🐍 AI 蛇 | 0 → 4 条 |
| 🕳️ 毒圈 | 第四关起启用，收缩越来越快 |

## 🚀 快速开始

### 前提条件

- [Node.js](https://nodejs.org/) >= 18
- [Supabase](https://supabase.com) 账号（可选，仅登录功能需要）

### 安装与运行

```bash
# 1. 克隆/进入项目
cd snake-game

# 2. 安装依赖
npm install

# 3. 启动开发服务器
npm run dev
```

浏览器打开 **http://localhost:3000** 即可游玩。

### 配置登录功能

1. 前往 [supabase.com](https://supabase.com) 创建免费项目
2. 在项目 **Settings → API** 获取 `Project URL` 和 `anon public` key
3. 创建 `.env` 文件：

```bash
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=你的anon-key
```

4. 在 Supabase **SQL Editor** 执行初始化 SQL（见下方）
5. 在 Supabase **Authentication → Settings** 关闭 **Confirm email**

### 初始化数据库

```sql
-- 用户进度表
CREATE TABLE progress (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
  username TEXT,
  level INT DEFAULT 1,
  stars INT DEFAULT 0,
  highest_score INT DEFAULT 0,
  total_score INT DEFAULT 0,
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 关卡记录表
CREATE TABLE level_records (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  level INT NOT NULL,
  score INT DEFAULT 0,
  stars INT DEFAULT 1,
  completed_at TIMESTAMPTZ DEFAULT now()
);

-- RLS 策略
ALTER TABLE progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE level_records ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own progress"
  ON progress FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Anyone can read leaderboard"
  ON progress FOR SELECT USING (true);

CREATE POLICY "Users can manage own records"
  ON level_records FOR ALL USING (auth.uid() = user_id);
```

## 🎮 操作方式

### PC 端

| 按键 | 功能 |
|---|---|
| ⬆⬇⬅➡ / WASD | 控制方向 |
| Space | 暂停/继续 |
| R | 重试当前关卡 |
| 1-4 | 使用道具 |

### 移动端

- **滑动手势** — 在屏幕上滑动改变方向
- **虚拟方向键** — 设置中可切换
- 自动响应式布局

## 📂 项目结构

```
snake-game/
├── index.html              # 入口 HTML + CSS 表单样式
├── vite.config.ts          # Vite 构建配置
├── tsconfig.json           # TypeScript 配置
└── src/
    ├── main.ts             # Phaser 游戏入口 + 全局错误捕获
    ├── vite-env.d.ts       # Vite 类型声明
    ├── scenes/             # 8 个游戏场景
    │   ├── BootScene.ts    # 启动加载
    │   ├── AuthScene.ts    # 登录/注册/游客
    │   ├── MenuScene.ts    # 主菜单 + 关卡选择
    │   ├── GameScene.ts    # 核心游戏循环
    │   ├── PauseScene.ts   # 暂停覆盖层
    │   ├── VictoryScene.ts # 通关结算
    │   ├── GameOverScene.ts# 死亡重试
    │   └── LeaderboardScene.ts # 排行榜
    ├── entities/           # 游戏实体
    │   ├── Snake.ts        # 玩家蛇
    │   ├── AISnake.ts      # AI 敌方蛇
    │   └── Food.ts         # 食物
    ├── systems/            # 游戏系统
    │   ├── InputManager.ts # 键盘 + 触摸输入
    │   ├── ScoreManager.ts # 分数 + 倍率
    │   ├── PowerUpSystem.ts# 道具管理
    │   ├── CollisionSystem.ts # 碰撞检测
    │   ├── LevelManager.ts # 关卡 + 难度
    │   └── ShrinkZone.ts   # 毒圈收缩
    ├── services/           # 后端服务
    │   ├── api.ts          # Supabase REST API
    │   ├── auth.ts         # 认证服务
    │   └── sync.ts         # 进度同步
    ├── config/             # 配置文件
    │   ├── levels.ts       # 20 关配置 + 动态生成
    │   └── powerups.ts     # 道具参数配置
    └── utils/              # 工具函数
        ├── constants.ts    # 全局常量 + 颜色主题
        ├── grid.ts         # 网格坐标计算
        └── storage.ts      # 本地存储
```

## 🛠️ 技术栈

| 层 | 技术 |
|---|---|
| 游戏引擎 | Phaser 3.80 |
| 语言 | TypeScript 6.0 |
| 构建 | Vite 8.0 |
| 后端 | Supabase (Auth + PostgreSQL) |
| 认证 | Supabase Auth (JWT) |
| 目标平台 | Web (PC + Mobile) |

## 📦 构建部署

```bash
# 生产构建
npm run build

# 预览构建产物
npm run preview
```

`dist/` 目录可直接部署到任意静态托管服务（Vercel、Netlify、GitHub Pages 等）。

## 📝 License

ISC
