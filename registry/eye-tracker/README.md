# EyeTracker 眼球追踪

> [← 返回组件索引](../../docs/COMPONENTS.md)
> 状态：experimental · 框架：仅 React · 来源：Bencho（MIT）· 依赖：无

一颗长了眼睛的球，会跟着光标转。把光标移进来它会看你，**点它会说话**。**只需要 React**，零依赖。

## 效果

![EyeTracker：四种形状 + 三种眼型](docs/images/eye-tracker-light.png)

可交互 demo：`pnpm dev` 后打开 `#/eye-tracker`；截图模式 `?only=eye-tracker`。

## 安装

```bash
pnpm add @hyjkblji/eye-tracker
```

单文件 518 行，外加 90 行 CSS（见下方「样式与主题」）。

## 基础用法

```tsx
import { EyeTracker } from "@hyjkblji/eye-tracker";

<EyeTracker size={100} shape="Cube" eyes="Slant" />
```

调手感和形态：

```tsx
<EyeTracker size={72} shape="Pill" eyes="Dots" follow={80} bounce={50} />
<EyeTracker size={96} shape="Hexagon" idle />
```

## API

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `follow` | `number` | `60` | 朝光标转多狠，0–100 |
| `bounce` | `number` | `30` | 过冲与回稳程度，0–100 |
| `size` | `number` | `100` | 边长 px，夹在 16–180 |
| `shape` | `"Cube" \| "Ball" \| "Pill" \| "Hexagon" \| "Hex flat" \| "Circle"` | `"Cube"` | 身体形状；**切换时是形变过渡**，不是替换 |
| `eyes` | `"Slant" \| "Dots" \| "Squares"` | `"Slant"` | 眼型 |
| `eyeScale` | `number` | `1` | 眼睛相对身体的大小 |
| `eyeWidth` / `eyeHeight` | `number` | `1` | 眼睛宽 / 高单独缩放 |
| `eyeRound` | `number` | `1` | 圆角程度，低于 1 开始变方 |
| `idle` | `boolean` | `false` | 标记模式：不跟光标，每 5 秒瞟一眼、每 2 秒眨一次，不响应点击 |
| `within` | `string` | — | 只在选择器指定的容器内跟光标；不传则用 `.bench-card, .dtl-block, .board, .sf-thumb`，都没有就是它自己 |
| `lines` | `readonly string[]` | Bencho 的 8 句 | 被戳时说的话，**这里追加的**（原版写死） |

## 样式与主题

CSS 在 `playground/src/styles.css` 末尾（`══ Eye tracker ══` 那一段），要一起复制。

**六个 Bencho 令牌映射到本项目自己的 token**，全部定义在 `.eyt` 自身，不往外泄漏：

| Bencho | 本项目 | 用途 |
| --- | --- | --- |
| `--bg` | `--hy-ground` | 地面 / 页面底色 |
| `--card` | `--hy-surface` | 表面 |
| `--fill-slab` | `--hy-surface` | 球体填充 |
| `--fill-on` | `--hy-ink` | 眼睛 |
| `--ink` | `--hy-ink` | 墨色 |
| `--font-ui` | 项目正文字体栈 | 气泡文字 |

`--hy-ink` / `--hy-ground` / `--hy-surface` 三个变量在 `:root` 和 `.dark` 里各定义一次，跟随主题切换。

**为什么球体用 `--hy-surface` 而不是页面底色**：深色模式里页面背景几乎是黑的，黑球看不出形状。surface 是比页面亮一档的"卡片面"，两种模式下都读得出来。

**没有 `-rgb` 结尾的变量**——这一版 CSS 的 `rgba()` 只用在气泡的硬编码阴影上，不需要裸数字三元组。

## 注意事项

- **动的原理是"眼睛在球面上"**：转头时靠边的那只缩小、变窄，另一只摆得更开。这种透视缩短才是它看起来是个球的原因——改代码时别把眼睛改成贴片。
- **每帧直写 DOM，不走 state**——指针移动不触发 React 渲染。这也是它轻的原因。
- **离开 `within` 指定的容器就回正**。一墙的这个组件全都跟着光标转会很吵，这是原作者的刻意设计。
- **`idle` 下点它没反应**（`data-poke` 不挂、`poke` 直接 return），气泡也不渲染。
- **`prefers-reduced-motion` 下**转向直接吸附、形变直接切换，不弹。
- **需要 `IntersectionObserver` 和 `requestAnimationFrame`**；不支持的环境（很老的浏览器）降级成静止的一张脸，不报错。
- 原版的 `.logo-test` / `.bench-lock-face` 两段 CSS 是 Bencho 站点自己的变体（logo 位、锁屏位），**没有收录**。

## 变更记录

| 版本 | 变更 |
| --- | --- |
| 0.1.0 | 从 Bencho 收录；组件名 `Watcher` → `EyeTracker`；新增 `lines` prop；六个令牌映射到本项目 token |

## 出处

- 原组件：Bencho · `lab/Watcher.tsx`
- 许可：MIT（[bencho.dev/licence](https://bencho.dev/licence)）
- 改动：**改名**（`Watcher` → `EyeTracker`）、**新增 `lines` prop**（原文里回声台词写死在组件里）、令牌映射见上。其余源码与注释原样保留。
