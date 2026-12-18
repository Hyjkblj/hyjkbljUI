# DeadwaxVinylShelf 黑胶唱片货架

> [← 返回组件索引](../../docs/COMPONENTS.md)
> 状态：experimental · 框架：仅 React · 来源：Filatov Design（移植）· 依赖：gsap

一个完整的唱片店场景：货架上立着一排黑胶唱片脊，点任意一张就把它抽出来，封套翻转为正面、唱片盘滑出，背景随专辑主色过渡；顶部可切换成横向堆叠的 Pile 视图，唱片盘能切唱针并旋转。整个场景跑在自己的 Shadow DOM 里，不会和宿主的样式互相污染。

## 效果

![黑胶唱片货架](../../docs/images/deadwax-vinyl-shelf.png)

可交互 demo：`pnpm dev` 后打开 `#/deadwax-vinyl-shelf`；截图模式 `?only=deadwax-vinyl-shelf`。

> 静图只能看到某一帧。抽出唱片、翻转封套、唱片盘滑出与旋转、背景变色这些都是 GSAP 时间线驱动的，得打开页面看。

## 安装

```bash
pnpm add @hyjkblji/deadwax-vinyl-shelf gsap
```

peer 依赖是 `react >= 18` 与 `react-dom >= 18`。gsap 用了 `CustomEase` 插件，它随 gsap 主体分发、不需要额外付费。

**不需要引入任何 CSS。** 组件把样式塞进自己的 shadow root，样式不会外泄，宿主也不需要预置变量。

## 基础用法

```tsx
import { DeadwaxVinylShelf } from "@hyjkblji/deadwax-vinyl-shelf";

export default function Page() {
  return <DeadwaxVinylShelf options={{ height: 720 }} />;
}
```

传入自己的唱片数据：

```tsx
import { DeadwaxVinylShelf, type DeadwaxRecord } from "@hyjkblji/deadwax-vinyl-shelf";

const records: DeadwaxRecord[] = [
  {
    id: "p1",
    title: "Night Ferry",
    artist: "Marlow Kite",
    cover: "/covers/night-ferry.jpg",
    color: "rgb(228, 166, 185)",
    meta: "NM · LP",
    price: "¥248",
  },
];

<DeadwaxVinylShelf
  options={{
    height: 720,
    records,
    brand: "MY SHOP",
    status: "New arrivals",
    onSelect: (record) => console.log(record.id),
  }}
/>;
```

## API

### Props

外层组件只有一个 props：

| 属性 | 类型 | 默认值 | 必填 | 说明 |
| --- | --- | --- | --- | --- |
| `options` | `DeadwaxVinylShelfOptions` | `{}` | 否 | 场景配置，**浅比较**，内容不变不会重建场景 |
| `className` | `string` | — | 否 | 挂到宿主 `<div>` 上（在 shadow 外） |
| `style` | `React.CSSProperties` | — | 否 | 同上 |

### options

| 字段 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `height` | `number` | `900` | 场景高度 px；内部用 ResizeObserver 按宽度自适应缩放 |
| `records` | `readonly DeadwaxRecord[]` | 内置 18 条虚构数据 | 唱片列表 |
| `brand` | `string` | `"DEADWAX"` | 左上角品牌字，同时印在唱片标签上 |
| `status` | `string` | `"Records · Listening room"` | 右上角状态文字 |
| `defaultSelectedId` | `string` | 第一条 | 初始选中的唱片 id |
| `defaultView` | `"shelf" \| "pile"` | `"shelf"` | 初始视图 |
| `reducedMotion` | `boolean` | 跟随系统 | 显式指定减少动效；不传则监听 `prefers-reduced-motion` |
| `onSelect` | `(record) => void` | — | 切换唱片时触发 |
| `onViewChange` | `(view) => void` | — | 切换视图时触发 |
| `onPlaybackChange` | `(playing, record) => void` | — | 唱片盘播放状态变化时触发 |

### DeadwaxRecord

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `id` | `string` | 是 | 唯一键 |
| `title` | `string` | 是 | 专辑名，印在封套、唱片脊、唱片标签上 |
| `artist` | `string` | 是 | 艺人 |
| `cover` | `string` | 是 | 封面图 URL；加载失败时回退到 `color` 纯色 + 文字 |
| `color` | `string` | 是 | 专辑主色，同时用作场景背景与唱片面 |
| `textColor` | `string` | 否 | 主色上的文字色；不传则按 WCAG 亮度自动取深/浅 |
| `meta` | `string` | 否 | 品相，如 `"NM · LP"` |
| `price` | `string` | 否 | 价格 |

### Events / Slots

无插槽。所有内容由 `records` 驱动；外观通过 `brand` / `status` / 每条唱片自己的 `color` 控制。

### 键盘

| 按键 | 作用 |
| --- | --- |
| `←` / `→` / `↑` / `↓` | 上一张 / 下一张 |
| `V` | 切换 Shelf / Pile |
| `Space` | 切唱针 |

## 样式与主题

场景样式全部在自己的 Shadow Root 里，**宿主的全局 CSS 进不去，组件的样式也不会外泄**。这是刻意的：它是一整页级别的场景，不隔离就会和宿主的 reset、排版、容器查询互相打架。

想改外观，走数据而不是 CSS：

| 想改的 | 怎么改 |
| --- | --- |
| 场景主色调 | 每条唱片的 `color`（背景跟着当前选中项过渡） |
| 文字在色块上的可读性 | 传 `textColor`，或省略让 `recordInk()` 自动按亮度选 |
| 品牌区与状态文字 | `brand` / `status` |
| 整体高度 | `height` |

需要在 shadow 内加自定义样式时，可以拿组件暴露的 DOM 句柄（见下）自己往 shadow root 追加 `<style>`。**不推荐**，因为那会和组件内部类名耦合，升级时容易碎。

## 注意事项

### (a) 它是整页场景，不是可嵌进任意容器的小部件

内部布局按 `1440 × 900` 的基准场景设计，再用 ResizeObserver 等比缩放到容器宽度。**放在很窄的容器里会整体缩小**，不是重排。宽度低于 810px 时会切到移动端布局（隐藏视图切换器、缩略标题）。

### (b) Shadow DOM 隔离是双向的，这是取舍

好处是零污染；代价是**你没法用全局 CSS 变量、Tailwind 工具类、或宿主的排版体系去调它**。如果你的项目强依赖一套设计令牌来统一外观，这个组件会是个例外。它更像"嵌了一个场景"，而不是"一个符合设计系统的组件"。

### (c) 自带字体，不走宿主字体

原实现内联了 Archivo 与 Martian Mono 的 woff2。**本移植版改用同名 Google Fonts 字体栈作为回退**（`font-family: "Archivo", …`），如果宿主没加载这两个字体，会回退到 Arial / Courier New，观感会有差别。要 100% 还原，把原版 `@font-face` 加回 `scene-css.ts` 顶部即可，其余规则不用动。

### (d) 没有音频播放

原组件集成了 Spotify iframe（会向宿主 `document.head` 注入第三方脚本、写全局变量、15 秒超时）。**本移植版移除了这层**：点唱片盘只有唱针落下 + 唱片旋转的视觉反馈，不发声。需要音频请自己接，用 `onPlaybackChange` 拿到状态再驱动你的播放器。

### (e) 依赖 gsap，且用了 CustomEase

`gsap` 不在仓库其他组件的依赖里出现过，这是第一个。`CustomEase` 是 gsap 的商业插件，随主体分发、当前免费，但**它的许可不是 MIT**。商用前请自行确认 gsap 的当前许可条款。

### (f) 内置示例数据是虚构的

`defaultRecords` 里 18 张专辑是虚构条目，封面用 CSS 渐变生成。原组件的 demo 用的是真实专辑封面（Spotify CDN 热链），**有版权问题**，所以没有收录。换成真实数据时请确保你有封面使用权。

### (g) `options` 做了浅比较，深嵌套变化不会触发更新

`options` 引用变了但字段全等时跳过更新。如果你改了 `records` 数组**内部**某个对象的属性并原地复用数组，组件不会感知。要么换新数组，要么换新对象。

## 变更记录

| 版本 | 变更 |
| --- | --- |
| 0.1.0 | 从 Filatov Design 的 Deadwax 场景移植；JS 产物 → 可读 TSX；去掉 Spotify 集成；内联 base64 字体改为字体栈回退；示例数据换为虚构专辑 |

## 出处

- 原组件：[Filatov Design · Deadwax](https://demo.filatov.design/deadwax/)
- 收录方式：源码移植到 `registry/`，拆分为 layout / surface / scene-css / records / 主组件
- 改动：**HY-MODIFIED**
  1. JS 编译产物 → 可读 TSX，类型从 `.d.ts` 搬进源码
  2. 移除 `RecordAudio` 与 Spotify iframe 集成（外链脚本、全局变量、超时逻辑）
  3. 内联 base64 字体改为 Google Fonts 字体栈回退
  4. 示例数据由真实专辑换成虚构专辑 + 渐变封面
  5. 精简 `createSurface`：去掉给多框架适配器用的 Proxy 虚拟 `document`/`window`，保留 shadow 挂载、CSS 作用域改写、ResizeObserver 缩放、资源统一清理、FontFace 引用计数
  6. 修复原实现中 `flushSync` 在 React 生命周期内被调用导致整场景挂载失败的问题
  7. `options` 增加浅比较，避免父组件每次渲染都重建场景
- 保留：布局常量、GSAP 时间线缓动曲线、`.dw-*` 全部视觉规则、键盘交互
