# Chip 标签

> [← 返回组件索引](../../docs/COMPONENTS.md)
> 状态：experimental · 框架：仅 React · 来源：boardui · 依赖：无

小小的彩色标签：三档强调（粗体状态 / 低调数值 / 小字角色）配合十种颜色。单文件 77 行，零运行时依赖。

## 效果

![Chip：三种用法 + 十色 × 三档矩阵](docs/images/chip.png)

可交互 demo：`pnpm dev` 后打开 `#/chip`；截图模式 `?only=chip`。

## 安装

```bash
pnpm add @hyjkblj/chip
```

## 基础用法

```tsx
import { Chip } from "@hyjkblj/chip";

<Chip variant="bold" color="lime">+12.5%</Chip>
<Chip variant="subtle" color="cyan">$3.252</Chip>
<Chip variant="caption" color="rose">Backend Engineer</Chip>
```

## API

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `variant` | `"bold" \| "subtle" \| "caption"` | `"bold"` | 强调级别，见下表 |
| `color` | `ChipColor` | `"neutral"` | 十种颜色之一 |
| `className` | `string` | — | 追加类名 |

其余属性（`title`、`onClick`、`ref` 等）透传给内部 `<span>`。

### 三档强调

| variant | 内边距 | 字号 | 用途 |
| --- | --- | --- | --- |
| `bold` | py-0.5 | 14/20/500 | 状态、涨跌幅 |
| `subtle` | py-1 | 14/20/500 | 数值、价格 |
| `caption` | py-1 | 12/16/500 + 字距 .15 | 角色、标签 |

### 十种颜色

`orange` `lime` `rose` `yellow` `cyan` `blue` `purple` `neutral` `gray` `soft`

前七个是状态色（有各自的背景/文字配对），后三个是中性色。`CHIP_COLORS` 也被 boardui 的 Tag Group 复用，所以颜色语义在整个体系里是统一的。

## 样式与主题

**依赖 boardui 的状态令牌**，playground 已补齐浅/暗两套：

```text
--color-status-{orange,lime,rose,yellow,cyan,blue,purple}-background
--color-status-{orange,lime,rose,yellow,cyan,blue,purple}-text
--color-background-secondary-default / --color-background-tertiary-default
--color-text-primary / --color-text-secondary
```

没有这些变量时，**七种状态色会全部透明**，只剩 `neutral` / `gray` / `soft` 能用。

## 注意事项

- **状态色是语义配对，不是任意色**：只能从十种里选，没有 `pedantic` 之类的自定义入口。要新颜色得加令牌 + 改 `CHIP_COLORS`。
- **字号来自 boardui 的 typography 体系**（`text-body-medium`、`text-caption-1-medium`）。本仓库没有引入那套 CSS，所以实测按 Tailwind 默认字号渲染——**和原设计稿有细微差异**。要完全一致，把 boardui `typography.css` 里这两个字号定义补进来。
- **是 `<span>` 不是按钮**：没有 `role`、没有 focus。当可点击筛选标签用时，自己包 `<button>` 或补 `role="button"` + `tabIndex`。
- `bold` 和 `subtle` 字号相同只有内边距不同，**同一行混用高度会不齐**（20px vs 28px）。

## 变更记录

| 版本 | 变更 |
| --- | --- |
| 0.1.0 | 从 boardui 收录；`cx`/`sortCx` 换成仓库 `cn` + 恒等函数；补 playground 状态令牌与文档 |

## 出处

- 原组件：boardui · [标签](https://www.boardui.com/zh-hans/components/chip)
- 收录方式：registry JSON（`https://www.boardui.com/r/chip.json`）原样落地
- 改动：**HY-MODIFIED** —— 见文件头注释
