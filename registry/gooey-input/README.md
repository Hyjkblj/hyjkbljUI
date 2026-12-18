# GooeyInput 胶状搜索输入框

> [← 返回组件索引](../../docs/COMPONENTS.md)
> 状态：experimental · 框架：React · 来源：收录（Aceternity UI）· 依赖：motion、clsx、tailwind-merge

收起时是一颗带搜索图标的胶囊，点击展开成输入框，图标与输入框用 SVG goo 滤镜和 motion 布局动画融合。

## 效果

![GooeyInput 效果图](../../docs/images/gooey-input.png)

可交互 demo：`playground/src/demos/gooey-input.tsx`，或 `?only=gooey-input`

## 安装

```bash
pnpm add @hyjkblj/gooey-input motion clsx tailwind-merge
```

或者把 `registry/gooey-input/gooey-input.tsx` 复制到项目里。

## 基础用法

```tsx
import { GooeyInput } from "@hyjkblj/gooey-input";

export function Demo() {
  return <GooeyInput placeholder="Search..." />;
}
```

## API

### GooeyInput

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| placeholder | `string` | `"Type to search..."` | 输入框占位文字 |
| className | `string` | — | 合并到根元素 |
| classNames | `GooeyInputClassNames` | — | 分别覆盖内部各层类名 |
| collapsedWidth | `number` | `115` | 收起时的宽度（px） |
| expandedWidth | `number` | `200` | 展开时的宽度（px） |
| expandedOffset | `number` | `50` | 展开时的水平偏移（px） |
| gooeyBlur | `number` | `5` | goo 滤镜的高斯模糊量 |
| value | `string` | — | 受控值 |
| defaultValue | `string` | `""` | 非受控初始值 |
| onValueChange | `(value: string) => void` | — | 值变化 |
| onOpenChange | `(open: boolean) => void` | — | 展开 / 收起 |
| disabled | `boolean` | `false` | 禁用 |

### GooeyInputClassNames

`root`、`filterWrap`、`buttonRow`、`trigger`、`input`、`bubble`、`bubbleSurface`。

## 样式与主题

- 用 Tailwind 类名，颜色走 shadcn 语义令牌：`bg-foreground`、`text-background`、`ring-border`、`ring-ring`、`ring-offset-background`。消费方需要在主题里定义这些令牌（Tailwind v4 下即 `--color-background`、`--color-ring` 等），或换成自己的颜色类。
- 暗色用 `dark:` 变体（class 策略）。
- goo 效果是内联 SVG filter（feGaussianBlur + feColorMatrix + feComposite），不需要额外的 CSS 文件。

## 注意事项

- 需要 shadcn 语义令牌（`background` / `ring` / `border` / `foreground`），否则背景和焦点环不生效。
- 受控用法：传 `value` + `onValueChange`；否则用 `defaultValue` 或非受控。
- 清空后失焦自动收起；收起时会清空输入内容。
- 源码没有显式的 `prefers-reduced-motion` 处理（保持原版；Motion 的默认行为）。
- 依赖 `motion`（>=11）、`clsx`、`tailwind-merge`。

## 变更记录

| 版本 | 变更 |
| --- | --- |
| 0.1.0 | 收录原版：goo 滤镜 + 布局动画展开 / 收起 |

## 出处

Aceternity UI（https://ui.aceternity.com/components/gooey-input），MIT 许可。
