# AsciiSharks 字符鲨鱼与鱼群

> [← 返回组件索引](../../docs/COMPONENTS.md)
> 状态：experimental · 框架：React（另有 Vue / Svelte / Solid / Preact / Vanilla 入口）· 来源：自研 · 依赖：无

俯视的字符海洋。八种鲨鱼用 ASCII 方格拼成，脊背上有明暗和闪色，摆尾游动、追逐小鱼。小鱼按物种成群，会聚集、会逃散、会被吃掉再从边缘重生。中间一层椭圆雾，上面压着半透明输入框。

![AsciiSharks 效果](images/ascii-sharks.png)

可交互 demo：`pnpm dev` 后打开 `#/ascii-sharks`；截图模式 `?only=ascii-sharks`。

## 安装

```bash
pnpm add @hyjkblji/ascii-sharks
```

**四个交付文件**：

```text
registry/ascii-sharks/
├── AsciiSharks.tsx          React 入口
├── AsciiSharksEngine.js     完整核心（1483 行，框架无关）
├── AsciiSharksEngine.d.ts   类型声明
└── motion-runtime.ts        生命周期适配器
```

## 基础用法

```tsx
import { AsciiSharks } from "@hyjkblji/ascii-sharks";

export default function App() {
  return <AsciiSharks />;
}
```

固定尺寸与主题：

```tsx
<AsciiSharks height={880} theme="dark" onSubmit={(m) => save(m)} />
```

## API

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `theme` | `"light" \| "dark"` | `"light"` | 浅色只对画布 `invert(1)`，其他界面正常 |
| `paused` | `boolean` | `false` | 暂停模拟；手动操作仍会立即重绘 |
| `speed` | `number` | `1` | 时间倍率，限制 .25–2 |
| `seed` | `number` | `7` | 确定性随机种子；改它会重建海洋 |
| `fishCount` | `number` | `clamp(W×H/4400, 85, 340)` | 小鱼总数 |
| `sharks` | `SharkSpec[]` | hammerhead / classic / zebra / thresher | 1–8 条，`size` 限制 .35–1.25 |
| `showComposer` | `boolean` | `true` | `false` 时只剩纯背景 |
| `onSubmit` | `(msg) => void` | — | `{ text, attachments: File[] }`，不会自动上传 |
| `onVoiceInput` | `() => void` | — | 不传则麦克风禁用并提示 |
| `height` | `number` | — | 场景高度，不传由父容器撑开（最小 480） |
| `reducedMotion` | `boolean` | — | 覆盖系统偏好 |

**八种鲨鱼**：`classic` 大白鲨 · `hammerhead` 锤头 · `tiger` 虎鲨 · `zebra` 斑马鲨 · `greathammer` 大锤头 · `mako` 灰鲭 · `thresher` 长尾 · `nurse` 护士鲨。

每种都有自己的半宽函数，长度、头部形状、背鳍位置、眼位、鳃区、尾鳍形态都不同。虎鲨有竖条纹，斑马鲨有斑点网格。

**五种小鱼**：`sardine` / `anchovy` / `silverside` / `mackerel` / `goby`，各自的巡航速度、最大速度、群体规模、对齐强度、聚合强度、抖动、漩涡倾向和垂直阻尼都不同。

## 样式与主题

CSS 全在 `STYLES`，`injectStyles()` 注入一次。

| 想改的 | 在哪里 |
| --- | --- |
| 网格线 | `drawGrid()` 的 `rgba(255,255,255,.055)` |
| 浅色反相 | `.ash-canvas` 的 `filter: invert(1)` |
| 雾层 | `.ash-fog` 的 background / blur / mask |
| 标题 | `.ash-title`（50px / 1.14 / -2.7px） |
| 输入框 | `.ash-panel` / `.ash-input` |
| 鱼的颜色 | `draw()` 里的 `rgba(230,238,255, α)` |
| 鲨鱼字符色 | `shadeColor()` |
| 闪色彩表 | `COLORWAY` |

## 注意事项

- **画布本身是黑底**，浅色模式靠 `filter: invert(1)` 翻成白底。所以深色模式要传 `theme="dark"` 才会去掉反相。
- **鱼是单字符**：一条鱼只占一格，画一个 `-`。鱼群的“形”来自几百个点的聚集，而不是每条鱼有形。
- **改 `seed` / `sharks` / `fishCount` 会重建海洋**，其余参数就地生效。
- **鲨鱼的皮肤跟身体走**，不钉在屏幕网格上——所以游动时字符在变。
- **固定 1/60 步长**，单帧最多补 4 步；卡顿时丢弃积压，不会越跑越快。
- **暂停后手动操作仍可见**：Space / R / 方向键 / Enter / 点击都会立即重绘。
- 输入框里按空格或 R 不会控制海洋（事件在 textarea 上被拦下）。
- **离屏或页面隐藏会停掉 RAF**，回来从当前状态继续，不补跑。

## 变更记录

| 版本 | 变更 |
| --- | --- |
| 0.1.0 | 自研首版：8 种鲨鱼 + 5 种小鱼、字符皮肤、雾层与输入框 |

## 出处

自研。Canvas 2D 绘制，无第三方组件依赖。
