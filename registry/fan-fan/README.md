# FanFan 伞状触须扇形

> [← 返回组件索引](../../docs/COMPONENTS.md)
> 状态：experimental · 框架：仅 React · 来源：自研（MoyinBot 看板抽取）· 依赖：无（只需 `react`）

一团从源点长出来的伞状触须，每条条目在触须末端挂一张卡片。自驱动 `requestAnimationFrame` 循环，**每帧直接写 DOM，不触发 React 重渲染**。所有颜色走 `--ff-*` CSS 变量，每个变量都写成 `var(宿主token, 字面默认)`。

## 效果

![FanFan 两列伞状触须，卡片挂在触须末端](../../docs/images/fan-fan.png)

可交互 demo：`pnpm dev` 后打开 `#/fan-fan`；截图模式 `?only=fan-fan`。

> 静图只能看到某一帧的几何——触须摇摆、光点沿线跑动、条目按 160 + i·90ms 依次长出，这些都得打开页面看。

Demo 里两组条目分两列，各用一个 `<FanFan>` 实例（每列 8 条，不会掉进滚动分支）。顶部按钮可以暂停、重播入场、切「减少动态效果」；点卡片会回读 `onSelect` 收到的 `item` / `index` / `column`。

## 安装

```bash
pnpm add @hyjkblji/fan-fan
```

**样式要单独引入一行。** 组件是强动效组件，样式放在独立的 `fan-fan.css` 里，而不是塞进 JS：

```ts
import { FanFan } from "@hyjkblji/fan-fan";
import "@hyjkblji/fan-fan/fan-fan.css";
```

> 为什么不改成 Tailwind：15 个 `--ff-*` 主题变量每个都要「宿主定义了就跟宿主走、没定义就用字面默认」，这种层层降级的写法用工具类表达不了。CSS 变量是它主题化能力的本体。

不想装包、只想拷源码的话，复制这四个文件，保持同目录：

```
registry/fan-fan/
├── fan-fan.tsx      ← 组件本体
├── fan-fan.css      ← .ff-* 样式 + --ff-* 变量（必须一起拷）
├── fanLayout.ts     ← 纯函数布局，可独立使用
└── fanParams.ts     ← 数值参数表，改这里等于改所有实例的观感
```

## 基础用法

```tsx
import { useState } from "react";
import { FanFan, type FanItem } from "@hyjkblji/fan-fan";
import "@hyjkblji/fan-fan/fan-fan.css";

const ITEMS: FanItem[] = [
  {
    id: "p1",
    title: "第一条作品",
    meta: [{ label: "阅读", en: "views", value: "1.2k" }],
    color: "#ecd9a6",
  },
  {
    id: "p2",
    title: "第二条作品",
    meta: [{ label: "双列", en: "mutual", value: "", mutual: true }],
  },
  { id: "p3", title: "一条很长的标题会被省略号截断，你不用担心它撑破卡片" },
];

export function FanPage() {
  const [selectedId, setSelectedId] = useState<FanItem["id"] | null>(null);

  return (
    <div style={{ width: 420 }}>
      {/* height 必须给：.ff 自身没有高度 */}
      <FanFan
        items={ITEMS}
        source={{ x: 0, y: 90 }}
        centerY={300}
        height={620}
        selectedId={selectedId}
        onSelect={(item, index) => setSelectedId(item.id)}
      />
    </div>
  );
}
```

只要贴出组件本身、不需要点击的话，`onSelect` / `selectedId` 都可以省略。

## API

### Props

| 属性 | 类型 | 默认值 | 必填 | 说明 |
| --- | --- | --- | --- | --- |
| `items` | `FanItem[]` | `[]` | 否 | 条目列表，一条一张卡片、一根触须。`items.length` 决定布局 |
| `source` | `{ x: number; y: number }` | 不传时为 `{ x: 0, y: 0 }` | **实质上必填** | 源点，容器坐标。所有触须的唯一起点 |
| `centerY` | `number` | `height / 2` | 否 | 扇形纵向中线，容器坐标。布局以它为轴上下对称展开 |
| `height` | `number` | 容器的 `clientHeight` | 否 | 容器高度 px，同时写成 `.ff` 的 `height`。传了就拿它算布局，不再听 ResizeObserver 的高度 |
| `gap` | `{ min?: number; max?: number }` | `{ min: 30, max: 54 }` | 否 | 条目间距上下限 px。够放按 `max` 均布，放不下线性压缩到 `min` |
| `selectedId` | `FanItem["id"] \| null` | `null` | 否 | 当前选中项的 `id`。选中项全亮并加粗线宽，其余按 `dimOpacity.selected` 变暗 |
| `onSelect` | `(item: FanItem, index: number) => void` | — | 否 | 点击卡片触发 |
| `onHover` | `(item: FanItem \| null) => void` | — | 否 | 指针进入传 `item`，离开传 `null` |
| `dimOpacity` | `{ selected?: number; idle?: number }` | `{ selected: 0.35, idle: 0.8 }` | 否 | 触须透明度。`selected` 用于「有选中项但没选中我」，`idle` 用于「整体没有选中项」 |
| `paused` | `boolean` | `false` | 否 | 暂停摇摆与脉冲，卡片和触须**停在目标位**（不缩回源点） |
| `reduced` | `boolean` | `undefined` | 否 | 显式指定减少动态效果。传了就完全接管；不传则自动监听 `prefers-reduced-motion` |
| `enterDelay` | `{ base?: number; per?: number; cap?: number }` | `{ base: 160, per: 90, cap: 1800 }` | 否 | 入场逐条错开的延迟 ms，`per` 会被 `cap` 按条数摊薄 |
| `enterKey` | `unknown` | `undefined` | 否 | 换一个值就重播入场计时（`items` 引用变化也会重置） |
| `className` | `string` | `""` | 否 | 追加到 `.ff` 根元素的类名 |
| `style` | `React.CSSProperties` | — | 否 | 追加到 `.ff` 的内联样式，**会覆盖组件自己写的 `--ff-thread-width` 等变量** |

### 导出类型

| 类型 | 形状 |
| --- | --- |
| `FanItem` | `{ id: string \| number; title: string; meta?: FanMeta[]; color?: string; x?: number }` |
| `FanMeta` | `{ label: string; en?: string; value?: string \| number \| null; mutual?: boolean; key?: string \| number }` |
| `FanFanProps` | 上表全部 props |
| `FanGap` / `FanDimOpacity` / `FanSource` / `EnterDelay` | 对应 props 的匿名对象拆出来的具名类型 |
| `FanLayout` / `LayoutFanOptions` | `layoutFan` 的返回值与入参 |

### 纯函数与常量

主入口一并导出，也可以从子路径取：`@hyjkblji/fan-fan/layout` / `@hyjkblji/fan-fan/params`。

```ts
import { layoutFan } from "@hyjkblji/fan-fan";
// layoutFan({count, height, centerY, gapMin, gapMax})
//   -> { ys: number[]; gap: number; scroll: boolean; totalHeight: number }

import { SPRING, THREAD, PULSE, CARD, spring, bez, enterDelayMs } from "@hyjkblji/fan-fan";
```

`layoutFan` 是纯函数，只算纵向落位，可以脱离组件单独调用（用它反推 `centerY` 很好使，见第 7 节）。

### Events / Emits / Slots

无。点击和悬停分别走 `onSelect` / `onHover`；卡片内容由 `items` 数据驱动，不支持插槽。

## 样式与主题

所有 `--ff-*` 变量都声明在 **`.ff` 选择器上**（不是 `:root`），所以作用域是单个实例，不会污染宿主全局；想改主题，在 `.ff` 或它的任意祖先上覆盖同名变量即可。

**每一行都是 `var(--宿主token, 字面默认)`**：宿主定义了同名 token 就自动跟宿主走，没定义就用字面默认。

### 颜色

| 变量 | 默认值 | 优先读宿主 token | 用到哪 |
| --- | --- | --- | --- |
| `--ff-mutual` | `#e6cf98` | `--gold` | `mutual` 徽标的字色与底色 |
| `--ff-text` | `#ecece9` | `--text` | 卡片标题 |
| `--ff-text-2` | `#a5a6a1` | `--text-2` | meta 徽标文字 |
| `--ff-line` | `rgba(228, 228, 222, .11)` | `--line` | 卡片悬停描边 |
| `--ff-bg` | `rgba(18, 19, 19, .82)` | `--glass-strong` | 选中态卡片底色（与主色混色用） |
| `--ff-pulse-out-0` | `#fffaf0` | `--pulse-out-0` | 外侧脉动光点渐变起点 |
| `--ff-pulse-out-1` | `#ecd39e` | `--pulse-out-1` | 外侧脉动光点渐变中段 |
| `--ff-pulse-in-0` | `#ffffff` | `--pulse-in-0` | 内侧脉动光点渐变起点 |
| `--ff-pulse-in-1` | `#e3b3c4` | `--pulse-in-1` | 内侧脉动光点渐变中段 |

### 派生 / 覆盖用

| 变量 | 默认值 | 说明 |
| --- | --- | --- |
| `--ff-acc` | `var(--kc, var(--ff-mutual))` | 条目主色。`--kc` 由组件按 `item.color` 写在内层 `.ff-item` 上 |
| `--ff-dot-shadow` | `0 0 0 3px color-mix(...18%..., transparent), 0 0 14px var(--ff-acc)` | 圆点光晕 |
| `--ff-item-hover-bg` | `rgba(255, 255, 255, .05)` | 悬停底色 |
| `--ff-chip-bg` | `rgba(255, 255, 255, .06)` | meta 徽标底色 |
| `--ff-mutual-chip-bg` | `color-mix(in srgb, var(--ff-mutual) 14%, transparent)` | mutual 徽标底色 |

### 尺寸 / 动效

| 变量 | 默认值 | 说明 |
| --- | --- | --- |
| `--ff-item-h` | `30px` | 卡片行高 |
| `--ff-enter-duration` | `.42s` | 入场淡入时长 |
| `--ff-enter-ease` | `cubic-bezier(.22, 1, .36, 1)` | 入场缓动 |
| `--ff-thread-width` | 由 JS 注入（`1`） | 触须线宽，来自 `THREAD.strokeWidth` |
| `--ff-thread-width-on` | 由 JS 注入（`1.8`） | 选中触须线宽，来自 `THREAD.strokeWidthOn` |

> 最后两个由组件从 `fanParams.ts` 注入，CSS 里只是兜底。想改线宽请改 `fanParams.ts`，**不要**在 CSS 里另写一份，否则两处会漂移。

**动效强度也全在 `fanParams.ts`**。当前默认值已按"通用组件"调过一轮：光点半径 `6.5/5`、往返速度 `.45/.33`（约 2.2s/3.0s）、触须摇摆振幅 `14`、卡片抖动 `±4`。原看板使用的是更克制的 `4.5/3.5`、`.36/.27`、`7`、`±2`——那套在深色大面积背景里是"氛围"，单独展示时几乎看不出在动。需要更安静的效果，改这四个值即可。

### 重设主题

宿主定义好那几个 token，`--ff-*` 会自动跟随：

```css
:root {
  --gold: #f0d79b;
  --text: #f5f5f2;
  --text-2: #9a9b95;
  --line: rgba(230, 230, 224, .14);
  --glass-strong: rgba(16, 17, 17, .88);
  --pulse-out-0: #fffdf7;
  --pulse-out-1: #f0dcaa;
  --pulse-in-0: #ffffff;
  --pulse-in-1: #e8c0cd;
}
```

只想改一个实例，就地覆盖：

```tsx
<FanFan style={{ "--ff-mutual": "#7fd6ff", "--ff-item-h": "34px" } as React.CSSProperties} … />
```

## 注意事项

### (a) 高度必须由宿主提供

`.ff` 自身的 CSS 只有 `position: relative; overflow: hidden`，**没有任何高度**。组件靠 `height` prop 或 `ResizeObserver` 量到的 `clientHeight` 算布局；高度为 0（首帧、隐藏容器、`display: none` 的父级）时会退化成「按 `gapMax` 布、不置滚动」，等真实高度回来再重算——**但如果你一直不给高度，它就一直是退化的样子**。

三种都行：传 `height={820}`、用 `style={{ height: 820 }}`、或外面包一层有高度的父元素。

### (b) 源点的三个常用位置（伞柄在上 / 中 / 下）

组件只认 `source.y`，对它在扇形的哪个高度没有任何假设。常见的三种「伞状收束」位置，取卡片跨度的一半即可反推：

```ts
// 假设 n 条、gapMax = 54、centerY 已定：
const span = (n - 1) * 54;          // 卡片总跨度
const top = centerY - span / 2;     // 最高一张卡片的 y
const bottom = centerY + span / 2;  // 最低一张卡片的 y

const placement = {
  top:    { y: top - 21 },     // 柄在扇面之上，触须自顶落下
  middle: { y: centerY },      // 柄与中线重合，触须上下对称发散
  bottom: { y: bottom + 21 },  // 柄在扇面之下，触须自底托起
};
```

留 21px 余量是为了让源点落在扇面**外面**一点点：贴着最外一条卡片会让触须弧度过平，看不出「托」的形状。demo 里 8 条、`centerY = 300` 时对应 `90 / 300 / 510`，控制条上的「上 / 中 / 下」就是在切这三个值。

### (c) 布局锚在 `centerY` 上，左右上下对称，无法钉住固定上边缘

`layoutFan` 的返回值永远「以 `centerY` 为轴、上下对称展开」。你没法说「第一张卡片固定在容器顶部 40px」——能控制的只有中线。要让首条卡片不出界，自己反推中线：

```ts
// 想让首条卡片（上移 15px 后）落在 topY 之上，中线至少要：
const cy = topY + 15 + ((count - 1) * gapMax) / 2;
```

### (d) 条目很多时会切成「滚动列」，不再是伞状

当 `gapMin * (n - 1) > height`——压到最小间距也塞不进容器——layout 返回 `scroll: true`，`.ff` 变成 `overflow-y: auto` 的滚动容器，横向也不再是伞状绽开，而是一条竖直滚动列。

**想要伞状，就控制每个实例的条目数。** 组件用**自己收到的 `items.length`** 算布局，所以每列必须各用一个 `<FanFan>`；把总数塞进一个实例再靠 `item.x` 分列会掉进滚动分支。

### (e) 入场错开按条数算，跟视口无关

`enterDelayMs(i, count, { base = 160, per = 90, cap = 1800 })` 只吃 `i` 和 `count`，`cap` 被 `count` 摊薄，最后一条的延迟封顶在 `base + cap ≈ 1960ms`。**这不是自适应节奏**，别指望它随视口缩放；要换节奏请传 `enterDelay`。

### (f) `prefers-reduced-motion` 默认自动检测，除非你传 `reduced`

不传 `reduced` 时组件自己 `matchMedia` 并持续监听变化；传了布尔值就完全接管（**传 `false` 会强行开动效，即使系统设了减少动态效果**）。CSS 侧还有一层 `@media (prefers-reduced-motion: reduce)` 兜底：关掉入场动画与过渡、`display: none` 掉光点。`paused` 与 `reduced` 效果一致：脉冲熄灭、无摇摆，但触须和卡片停在目标位、不缩回源点。

### (g) 动画循环本身没有任何自动化测试

`fanLayout` 与 `fanParams` 是纯函数，可以单独测；但组件里的 `requestAnimationFrame` 循环（弹簧推进、触须路径、脉动光点、逐条入场错开）**一行测试都没有**。改 `fan-fan.tsx` 的 tick 逻辑时，请自己开页面看，别指望跑测试能拦住回归。

### (h) 只适合做视觉层，不适合承载业务交互

它不做路由、不发请求、不碰业务数据。卡片就是「标题 + 若干 meta 标签」的展示单元，不支持自定义子节点。需要富交互的内容请另做浮层，别往卡片里塞。

### (i) 不做响应式重排

窄屏没有专门的布局分支，只有一条 `@media (max-width: 760px)` 把标题最大宽度从 `230px` 放宽到 `calc(100vw - 110px)`。横向位置完全由 `source.x` / `item.x` 决定，不传 `item.x` 时取容器中线 `W / 2`。

## 变更记录

| 版本 | 变更 |
| --- | --- |
| 0.1.1 | 放大默认动效：光点半径 4.5/3.5 → 6.5/5、速度 .36/.27 → .45/.33、触须摇摆 7 → 14、卡片抖动 2 → 4；渐变亮核停点 .4 → .6。另外 `enterKey` 现在会真正重播入场（此前只重置计时器，弹簧已停在终位，点了没反应） |
| 0.1.0 | 从 MoyinBot `neural-creator-dashboard` 的 `src/neural/fan/` 收录；源码 JSX → TSX 并导出类型；样式改为随包分发 `fan-fan.css`（不再由组件内部 import）；脉动光点渐变 id 加 `useId` 实例前缀 |

## 出处

- 原始实现：MoyinBot `ui/neural-creator-dashboard` 的 `src/neural/fan/`（扇形段最早内联在 `Home.jsx`，后提取为独立目录）
- 收录方式：按 Hycomponents 收录标准落地到 `registry/`，补 demo、八节文档与效果图
- 改动：**HY-MODIFIED**
  1. `FanFan.jsx` → `fan-fan.tsx`，导出 `FanFanProps` / `FanItem` / `FanMeta` 等类型；`fanLayout` / `fanParams` → `.ts`
  2. 去掉 `import './fan.css'`——tsup 不处理 CSS，改由消费方显式引入 `fan-fan.css`
  3. `<radialGradient>` 的 `id` 由硬编码改为 `useId()` 加实例前缀，同页多个实例不再互相串色（`useId` 的 `«r0»` 带特殊字符，已清洗后再拼进 `url(#…)`）
- 未改动：`.ff-*` 样式逐字节保留，坐标契约（容器坐标、`ys` 是触须端点、卡片由组件上移 15px）保持不变
