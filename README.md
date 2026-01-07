# Super Mario - Cocos Creator 3.8

一个使用 Cocos Creator 3.8 开发的超级玛丽风格平台跳跃游戏。

## 🎮 游戏特性

- **经典玩法**: 还原超级玛丽的经典平台跳跃玩法
- **物理系统**: 使用 Cocos Creator 内置 2D 物理引擎
- **道具系统**: 蘑菇、火焰花、无敌星、1UP蘑菇
- **敌人AI**: Goomba (蘑菇怪) 和 Koopa (乌龟) 敌人
- **关卡系统**: 支持多关卡设计
- **UI系统**: 分数、金币、生命、时间显示

## 📁 项目结构

```
super-mario-cocos/
├── assets/
│   ├── scripts/          # TypeScript 脚本
│   │   ├── Player.ts     # 玩家控制器
│   │   ├── GameManager.ts # 游戏管理器
│   │   ├── Enemy.ts      # 敌人AI
│   │   ├── PowerUp.ts    # 道具系统
│   │   ├── QuestionBlock.ts # 问号砖块
│   │   ├── Brick.ts      # 普通砖块
│   │   ├── Coin.ts       # 金币
│   │   ├── CameraFollow.ts # 相机跟随
│   │   ├── MovingPlatform.ts # 移动平台
│   │   ├── Pipe.ts       # 管道传送
│   │   ├── FlagPole.ts   # 旗杆（过关）
│   │   ├── MainMenu.ts   # 主菜单
│   │   └── LevelManager.ts # 关卡管理
│   ├── scenes/           # 场景文件
│   │   ├── MainMenu.scene
│   │   └── Level1.scene
│   ├── textures/         # 图片资源
│   ├── prefabs/          # 预制体
│   ├── animations/       # 动画
│   └── sounds/           # 音效
├── settings/             # 项目设置
├── package.json          # 项目配置
├── tsconfig.json         # TypeScript配置
└── README.md
```

## 🎯 操作说明

| 按键 | 操作 |
|------|------|
| A / ← | 向左移动 |
| D / → | 向右移动 |
| W / ↑ / Space | 跳跃 |
| S / ↓ | 进入管道 / 蹲下 |

## 🚀 开始使用

### 环境要求

- Cocos Creator 3.8.x
- Node.js 14+

### 安装步骤

1. 克隆仓库
```bash
git clone https://github.com/yourusername/super-mario-cocos.git
```

2. 使用 Cocos Creator 打开项目

3. 在 Cocos Creator 中打开 `assets/scenes/MainMenu.scene`

4. 点击运行按钮预览游戏

## 🛠 开发指南

### 添加新关卡

1. 复制 `Level1.scene` 作为模板
2. 在 `LevelManager.ts` 中添加关卡数据
3. 或创建 JSON 关卡文件放入 `assets/resources/levels/`

### 添加新敌人

1. 在 `scripts/` 中创建新的敌人脚本
2. 创建敌人预制体并添加脚本组件
3. 在 `LevelManager.ts` 中注册新敌人类型

### 自定义道具

1. 在 `PowerUp.ts` 的 `PowerUpType` 枚举中添加新类型
2. 实现道具效果逻辑
3. 创建道具预制体

## 📝 脚本说明

### Player.ts
玩家控制脚本，处理移动、跳跃、碰撞检测等。

### GameManager.ts
游戏管理器，单例模式，管理分数、金币、生命、游戏状态。

### Enemy.ts
敌人基类，实现基本的 AI 巡逻和死亡逻辑。

### QuestionBlock.ts
问号砖块，被撞击后产生金币或道具。

## 🎨 资源说明

游戏需要以下资源（需自行添加）：

- **角色贴图**: Mario 的各种状态动画
- **地形贴图**: 地面、砖块、管道等
- **敌人贴图**: Goomba、Koopa 等
- **道具贴图**: 蘑菇、火焰花、星星、金币
- **背景贴图**: 天空、云朵、山丘等
- **音效**: 跳跃、金币、道具、死亡等

## 📄 许可证

本项目仅供学习交流使用。
超级玛丽是任天堂的注册商标和版权。

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

---

Made with ❤️ using Cocos Creator 3.8
