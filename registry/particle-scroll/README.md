# ParticleScroll 滚动粒子重组

> [← 返回组件索引](../../docs/COMPONENTS.md)
> 状态：experimental · 框架：仅 React · 来源：[Canvas UI](https://canvasui.dev/docs/components/particle-scroll) · 依赖：无（只要 `react`）

任意 HTML 内容放进容器里，滚动时会被切成一格格沙粒。滚过「形成线」的行先凝结成实心文字，还没滚到的行是一团会呼吸的尘埃。

滚动到一半的样子：

![ParticleScroll 沙粒消散](images/particle-scroll.png)

全部凝结后：

![ParticleScroll 凝结完成](images/particle-scroll-settled.png)

可交互 demo：`pnpm dev` 后打开 `#/particle-scroll`；截图模式 `?only=particle-scroll`。

## 安装

```bash
pnpm add @hyjkblji/particle-scroll
```

或直接取源码：`registry/particle-scroll/particle-scroll.tsx`（981 行，单文件，零依赖）。

```bash
npx shadcn@latest add @canvas-ui/particle-scroll-react
```

## 基础用法

```tsx
import { ParticleScroll } from "@hyjkblji/particle-scroll";

export default function App() {
  return (
    <ParticleScroll className="h-[560px] w-full">
      <article className="mx-auto max-w-[620px] px-8 py-10">
        <h2>标题</h2>
        <p>正文……</p>
      </article>
    </ParticleScroll>
  );
}
```

**容器必须有确定高度**，因为它内部是一个 `overflow: auto` 的滚动区。

调参：

```tsx
<ParticleScroll density={2} spread={220} swirl={60} point={0.68} />
```

## API

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `point` | `number` | `0.68` | 形成线的视口比例。内容滚过这条线才开始凝结 |
| `band` | `number` | `420` | 过渡带高度 px，粒子在这段里逐行重组 |
| `density` | `number` | `2` | 沙粒间距 px，越小越细密 |
| `size` | `number` | `1.25` | 完全散开时单颗沙粒的尺寸 px |
| `spread` | `number` | `220` | 粒子离家的最大距离 px |
| `gravity` | `number` | `0.35` | 尘埃云下沉倾向，负值上浮 |
| `drift` | `number` | `0.7` | 散开粒子的漂浮速度，0 冻结 |
| `swirl` | `number` | `60` | 归位途中的侧向弧线 px |
| `stagger` | `number` | `0.7` | 粒子各自先后归位的随机度 |
| `fade` | `number` | `0.85` | 散开粒子的不透明度 |
| `settle` | `number` | `1.2` | 一行尘埃凝结所需秒数 |
| `smoothing` | `number` | `0.6` | 阻尼滚动的跟随时间常数，越大越黏 |

| 其余 prop | 说明 |
| --- | --- |
| `children` | 滚动内容 |
| `className` / `style` | 作用于外层容器 |

## 样式与主题

组件本身**不带任何配色**——文字颜色、背景色全部来自你自己的 `children` 和外层容器。它只负责把已经渲染好的像素拆成沙粒再拼回去。

背景色通过逐层向上读 `background-color` 自动探测，所以浅色深色都跟着宿主走，不需要额外配置。

## 注意事项

- **依赖实验性浏览器特性**：核心是 HTML-in-Canvas（`CanvasRenderingContext2D.drawElementImage` + `canvas.requestPaint()`）。Chrome 159 已支持，Firefox / Safari 尚不支持。
- **不支持时优雅降级**：`supportsHtmlInCanvas()` 探测失败就直接渲染普通可滚动的 `div`，内容完整可读，不会白屏也不会崩。Android 平台主动跳过（该特性在 Android 上有已知问题）。
- **必须给定高度**：容器需要一个确定高度（如 `h-[560px]`），滚动区才能成立。
- **内容改变需要重新绘制**：内部监听 `onpaint`，内容变脏会重新上传纹理。
- **尊重减少动态效果**：`prefers-reduced-motion` 生效时行进度直接跳到目标值，没有滚动阻尼也没有悬浮漂移，但仍会跟着滚动切换实心/尘埃。
- **RAF 会自动停车**：滚动停稳、行全部凝结、滞后衰减到 0 之后就不再调度下一帧。
- **离屏或页面隐藏会停掉循环**，回来时从当前状态继续。

## 变更记录

| 版本 | 变更 |
| --- | --- |
| 0.1.0 | 从 Canvas UI registry 收录 `particle-scroll-react`，源码原样保留 |

## 出处

[Canvas UI](https://canvasui.dev/docs/components/particle-scroll) — `@canvas-ui/particle-scroll-react`，作者 David H. Dev，MIT。

收录方式为 **registry 导入**：`https://canvasui.dev/r/particle-scroll-react.json` 取回的 `components/canvasui/ParticleScroll.tsx`（981 行）原样落盘，只在文件顶部加了来源注释，一行未改。

```bash
npx shadcn@latest add @canvas-ui/particle-scroll-react
```
