# Memory Card Game - 记忆翻牌配对游戏

一个经典的记忆翻牌配对游戏，使用 HTML5 + JavaScript 开发。

## 功能特性

- 🎮 经典翻牌配对玩法
- ⏱️ 计时功能
- 🎯 步数统计
- 📱 响应式设计（支持移动端）
- 🎨 精美卡片动画效果

## 游戏规则

1. 点击卡片翻转
2. 每次翻开两张卡片
3. 如果图案相同，卡片保持翻开状态
4. 如果图案不同，卡片自动翻回
5. 翻开所有配对即获胜

## 技术栈

- HTML5
- CSS3 (动画 + 响应式)
- Vanilla JavaScript (ES6+)

## 安装运行

```bash
# 进入项目目录
cd memory-card-game

# 使用本地服务器运行
python3 -m http.server 8000

# 浏览器访问
open http://localhost:8000
```

## 项目结构

```
memory-card-game/
├── index.html      # 主页面
├── css/
│   └── style.css   # 样式文件
├── js/
│   └── game.js     # 游戏逻辑
└── README.md       # 项目说明
```

## 版本历史

- v1.0.0 - 初始版本，基础功能实现
