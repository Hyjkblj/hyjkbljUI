# Bookshelf 书架

> [← 返回组件索引](../../docs/COMPONENTS.md)
> 状态：experimental · 框架：React · 来源：收录（beui.dev）· 依赖：motion、clsx、tailwind-merge

一排书脊立在书架上，点一本抽出来并 3D 翻到封面，旁边的书自动让位；方向键浏览、Esc 放回、减弱动态时翻转变淡入。

## 效果

![Bookshelf 效果图](../../docs/images/bookshelf.png)

可交互 demo：`playground/src/demos/bookshelf.tsx`，或 `?only=bookshelf`

## 安装

```bash
pnpm add @hyjkblj/bookshelf motion clsx tailwind-merge
```

或者把 `registry/bookshelf/` 下的 `bookshelf.tsx` 和 `lib/` 整个复制到项目里。

## 基础用法

```tsx
import { Bookshelf } from "@hyjkblj/bookshelf";

export function Shelf() {
  return (
    <Bookshelf
      books={[
        { id: "walden", title: "Walden", author: "Henry David Thoreau", color: "#5b6248", thickness: 38 },
        { id: "meditations", title: "Meditations", author: "Marcus Aurelius", color: "#2f3a4a", thickness: 34 },
      ]}
      defaultValue="walden"
      sound
    />
  );
}
```

## API

### Bookshelf

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| books | `BookshelfBook[]` | — | 书架上的书，按顺序排列 |
| value | `string \| null` | — | 受控：当前打开的书 id（`null` 为关闭） |
| defaultValue | `string \| null` | `null` | 非受控：初始打开的书 id |
| onValueChange | `(id: string \| null) => void` | — | 打开的书变化时触发 |
| height | `number` | `300` | 书高（px） |
| coverRatio | `number` | `0.68` | 封面宽度占书高的比例 |
| gap | `number` | `3` | 合拢的书脊间距（px） |
| openGap | `number` | `16` | 打开的书两侧额外留白（px） |
| tilt | `boolean` | `true` | 打开的封面朝鼠标倾斜（仅鼠标，减弱动态时关闭） |
| sound | `boolean` | `false` | 抽出 / 放回时的滑动声与划过书脊的轻触声（Web Audio 合成） |
| labels | `Partial<{ label; book; bookWithAuthor }>` | — | 覆盖内置文案 |
| className | `string` | — | 合并到根元素 |

### BookshelfBook

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| id | `string` | 是 | 唯一 id，用于 value / onValueChange |
| title | `string` | 是 | 书名（书脊、封面、无障碍名称） |
| author | `string` | 否 | 作者 |
| color | `string` | 是 | 书脊 / 封面的布面颜色（任意 CSS 颜色） |
| textColor | `string` | 否 | 文字颜色；默认按 color 明暗自动选黑或白 |
| coverImage | `string` | 否 | 封面图；不传则用标题与作者排版生成 |
| thickness | `number` | 否 | 书脊宽度（px） |

### 其他导出

`BookshelfProps`、`BookshelfMessages`、`bookshelfMessages`（默认文案，可配合 `labels` 覆盖）。

## 样式与主题

- 组件用 Tailwind 类名加内联样式，没有独立 CSS 文件；消费方的 Tailwind 需要扫描到这些类名（Tailwind v4 默认自动扫描，v3 请把包路径加进 `content`）。
- 书脊 / 封面的颜色由每本书的 `color` 决定。

## 注意事项

- 依赖 `motion`（>=11）、`clsx`、`tailwind-merge`；需要 Tailwind 编译组件里的类名。
- 声音用 Web Audio 现场合成，没有音频文件；首次点击或按键之后才会发声。
- 鼠标悬停才有倾斜效果；触屏下书脊多了可横向滑动。
- 减弱动态时不做滑动 / 翻转 / 倾斜，改为淡入。
- 来源 beui.dev，MIT 许可。

## 变更记录

| 版本 | 变更 |
| --- | --- |
| 0.1.0 | 收录原版：书脊抽出、3D 翻转封面、方向键 / Esc、声音、减弱动态 |

## 出处

beui.dev（https://beui.dev/components/motion/bookshelf），MIT 许可。
