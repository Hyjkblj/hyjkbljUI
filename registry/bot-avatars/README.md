# BotAvatars 智能体表情头像

> [← 返回组件索引](../../docs/COMPONENTS.md)
> 状态：experimental · 框架：React（另有 Vue / Svelte / Solid / Preact / Vanilla 入口）· 来源：自研 · 依赖：无

十八个 Canvas 2D 画出来的智能体头像，排成一面会呼吸的墙。它们跟着光标**张望**，切到**工作**就低头忙、眼下扫过一条进度光带，切到**睡眠**眼皮合上、头也歪一点。六种造型 × 三种材质 × 三种状态，全在底部一条浅灰线下面调。

## 效果

张望（默认）：

![BotAvatars 张望](images/bot-avatars.png)

睡眠（眼皮合成细线、头部倾斜）：

![BotAvatars 睡眠](images/bot-avatars-sleep.png)

陶土材质：

![BotAvatars 陶土](images/bot-avatars-clay.png)

可交互 demo：`pnpm dev` 后打开 `#/bot-avatars`；截图模式 `?only=bot-avatars`。

## 安装

```bash
pnpm add @hyjkblji/bot-avatars
```

**四个文件**：

```text
registry/bot-avatars/
├── BotAvatars.tsx          React 入口
├── BotAvatarsEngine.js     完整核心（563 行，框架无关）
├── BotAvatarsEngine.d.ts   类型声明
└── motion-runtime.ts       生命周期适配器
```

Vue / Svelte / Solid / Preact / Vanilla 各有一个入口文件，共享同一个引擎。

## 基础用法

```tsx
import { BotAvatars } from "@hyjkblji/bot-avatars";

export default function App() {
  return <BotAvatars />;
}
```

固定高度、强制关掉动效：

```tsx
<BotAvatars height={480} reducedMotion />
```

## API

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `height` | `number` | — | 舞台高度 px；不传则由父容器撑开 |
| `reducedMotion` | `boolean` | — | 覆盖系统偏好。`true` 时只静态重绘，控件仍全部可用 |

**引擎句柄**（`createBotAvatars` / `mountBotAvatars` 返回）：

| 成员 | 说明 |
| --- | --- |
| `update(opts)` | 就地更新，不重建 DOM |
| `destroy()` | 取消 RAF、断开两个 Observer、移除全部监听、清空 canvas |
| `canvas` | 实际使用的 canvas |

导出的常量：`SHAPES`、`MATERIALS`、`MOODS`、`SIZES`。

## 样式与主题

CSS 全在引擎的 `STYLES` 里，`injectStyles()` 注入一次（幂等，同页多实例共享）。

| 想改的 | 在哪里 |
| --- | --- |
| 三种材质的底色 | `PALETTE` 的 `body / inner / rim / ink` |
| 舞台底色 | `.bav` 的 `background`（当前纯白 `#fff`） |
| 分隔线 | `.bav-divider` 的 `background`（`#ececee`） |
| 分段控件 | `.bav-seg` / `.bav-seg-btn` |
| 尺寸列表弹层 | `.bav-pop` / `.bav-pop-item` |
| 滑杆 | `.bav-range` |

**字体**：系统字体栈，不加载任何远程字体。

## 注意事项

- **"十八种"是设计目标，不是排列组合**：六造型 × 三材质 × 三状态 = 54 种组合，画面上同时只显示一种组合的十八个实例。它们各自有相位偏移，所以看起来是十八个个体而不是一张图重复十八次。
- **造型切换是即时替换**，没有 morph 过渡——形状走的是不同的路径构造函数，插值需要另做。
- **睡眠态的眼皮**是 0.12 的开合度而不是 0，刻意留一条细缝，全闭看起来像失明而不是睡着。
- **网格随宽度重排**：≥720 六列，≥420 四列，更窄三列。18 个格子会因此变成 3×6 或 6×3。
- **减少动态效果下只画静态帧**，不跑 RAF；但切换控件仍会立即重绘，交互是完整的。
- 舞台监听 `pointermove` 做注视，鼠标离开时视线回到正中；触屏没有 hover，视线固定。
- **RAF 会自己停车**：张望态静止后不再跑帧，直到下一次指针移动或切换状态。

## 变更记录

| 版本 | 变更 |
| --- | --- |
| 0.1.0 | 自研首版：十八头像、六造型、三材质、三状态，六框架入口 |

## 出处

自研。Canvas 2D 绘制，无第三方组件依赖。
