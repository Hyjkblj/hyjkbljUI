# CloseButton 关闭按钮

> [← 返回组件索引](../../docs/COMPONENTS.md)
> 状态：experimental · 框架：仅 React · 来源：boardui · 依赖：无

圆形 ✕ 关闭按钮。四种尺寸**各自手写 SVG 字形**，不靠缩放同一张图——所以 2xs 的笔画精确是 1.6px、md 是 2.5px，都是真实 CSS 像素，不是缩放近似。

## 效果

![CloseButton：四种尺寸 + 三种背景](docs/images/close-button.png)

可交互 demo：`pnpm dev` 后打开 `#/close-button`；截图模式 `?only=close-button`。

## 安装

```bash
pnpm add @hyjkblji/close-button
```

单文件 115 行，零运行时依赖。

## 基础用法

```tsx
import { CloseButton } from "@hyjkblji/close-button";

<CloseButton size="md" aria-label="关闭" onClick={onClose} />
```

## API

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `size` | `"2xs" \| "xs" \| "sm" \| "md"` | `"xs"` | 尺寸 |
| `aria-label` | `string` | — | **必填**，没有可见文字 |
| `className` | `string` | — | 追加类名 |
| `type` | `"button" \| "submit" \| "reset"` | `"button"` | 原生类型 |

其余 `ButtonHTMLAttributes`（`onClick`、`disabled`、`ref` 等）透传。

### 尺寸与笔画

| size | 容器 | 字形 | 笔画 | 场景 |
| --- | --- | --- | --- | --- |
| `2xs` | 16px | 6.8px | **1.6px** | 紧凑浮层 |
| `xs` | 20px | 10.8px | **2px** | 公告卡角上的 ✕ |
| `sm` | 24px | 12.6px | **2px** | |
| `md` | 32px | 16.2px | **2.5px** | 模态框标题栏 |

字形统一取容器自然比例的 90%（12/14/18 → 上面的数字），让 ✕ 在圆里显得收一点。

## 样式与主题

**完整引入 boardui 的样式体系**：playground 的 `styles.css` 里 `@import "./vendor/boardui/globals.css"`（含 `theme.css` + `typography.css`），第三方原样拷贝，未做裁剪。

用到的四个令牌：

```text
--color-background-tertiary-default   按钮底色
--color-foreground-icon-secondary     ✕ 的颜色
--color-text-primary                  hover 时的颜色
--color-border-focus-ring             focus 环
```

缺变量时**按钮会整个隐形**（底色和图标色都没有），只剩焦点时的圆环。

改外观直接 `className` 覆盖 `bg-*` / `text-*`——demo 里最后一行就是三种底色。

## 注意事项

- **`aria-label` 是硬性必填**（类型上是 `string` 不是可选），因为组件里没有任何可见文字。漏了它读屏用户只能听到"按钮"。
- **不要用 `className="size-10"` 改尺寸**：字形尺寸和笔画宽度是跟 `size` 绑定的常量，只改容器会让 ✕ 显得过小。要更大就自己按比例补一套。
- **触控目标偏小**：`2xs` 是 16px、`xs` 是 20px，都低于 44px 的可触控建议值。移动端场景至少用 `md`，或在外面包一层带 padding 的按钮。
- 焦点环是 `focus-visible:ring-2 ring-offset-2`，offset 的颜色用的是父级背景——**在深色卡片上可能看不见**，需要自定 `--tw-ring-offset-color`。
- 纯 `<button>`，键盘可聚焦可回车，无障碍这块没有坑。

## 变更记录

| 版本 | 变更 |
| --- | --- |
| 0.1.0 | 从 boardui 收录；`cx`/`sortCx` 换成仓库 `cn` + 恒等函数；补 playground 令牌与文档 |

## 出处

- 原组件：boardui · [关闭按钮](https://www.boardui.com/zh-hans/components/close-button)
- 收录方式：registry JSON（`https://www.boardui.com/r/close-button.json`）原样落地
- 改动：**HY-MODIFIED** —— 见文件头注释
