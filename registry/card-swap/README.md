# CardSwap 卡片交换

> [← 返回组件索引](../../docs/COMPONENTS.md)
> 状态：experimental · 框架：React · 来源：收录（LeiShiBox 原版）· 依赖：无（只需 react）

四张卡片叠成一摞，每张都稍微旋转、错位；新卡片从底部滑入并顶掉最上面的一张。可以自动交换，也可以直接拖拽卡片。

## 效果

![CardSwap 效果图](../../docs/images/card-swap.png)

可交互 demo：`playground/src/demos/card-swap.tsx`，或 `?only=card-swap`

## 安装

```bash
pnpm add @hyjkblji/card-swap
```

或者把 `registry/card-swap/` 下的四个文件放到同一目录：
`CardSwap.tsx`、`CardSwapEngine.js`、`CardSwapEngine.d.ts`、`motion-runtime.ts`。

## 基础用法

```tsx
import { CardSwap } from "@hyjkblji/card-swap";

export function Cards() {
  return <CardSwap options={{ height: 420, auto: true, every: 4 }} />;
}
```

## API

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| options | `CardSwapOptions` | `{}` | 场景配置，见下表 |
| className | `string` | — | 宿主 div 的 class |

### CardSwapOptions

| 字段 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| auto | `boolean` | `false` | 自动交换 |
| every | `number` | `4` | 自动交换间隔（秒） |
| cards | `{ title: string; src: string }[]` | 4 张内置示例 | 必须正好 4 张，否则退回内置 |
| height | `number` | `350` | 舞台高度（px），来自 MotionOptions |
| reducedMotion | `boolean` | 跟随系统 | 减弱动态 |

### 交互

| 操作 | 效果 |
| --- | --- |
| 拖拽卡片 | 手动交换位置 |
| 自动模式 | 每 `every` 秒交换一次 |

## 样式与主题

- 整个场景跑在自己的 Shadow DOM 里，宿主样式不会干扰它。
- 浅灰背景（`#f4f4f4`），卡片是 DOM + CSS 3D，不是 canvas。
- 内置 4 张示例图（base64 内嵌），不请求网络图片。

## 注意事项

- `cards` 必须正好 4 张；多传或少传都会使用内置示例。
- 设计宽度 360 px，容器更宽时居中显示。
- 没有选中回调，也没有点击事件。

## 变更记录

| 版本 | 变更 |
| --- | --- |
| 0.1.0 | 收录原版：四张卡片叠放、自动 / 拖拽交换 |

## 出处

LeiShiBox 原版交互。
