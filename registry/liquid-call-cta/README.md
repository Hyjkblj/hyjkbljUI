# LiquidCallCta 液态预约按钮

> [← 返回组件索引](../../docs/COMPONENTS.md)
> 状态：experimental · 框架：React（另有 Vue / Svelte / Solid / Preact / Vanilla 入口）· 来源：自研 · 依赖：无

白色画布中央横排三枚控件：写着「Book a call」的深色胶囊、四瓣凹面星形按钮、细线 X 按钮。主按钮**受指针吸引形成连续液态颈**，拉远后断开成一颗独立液滴、主体弹性回缩；悬停时浮现低饱和虹彩网状渐变、跟随高光和宽而柔和的彩色外晕。

## 效果

收起态：

![LiquidCallCta 收起态](images/liquid-call-cta-idle.png)

指针拉到胶囊边缘外，液态颈被拉出、虹彩与外晕出现：

![LiquidCallCta 液态颈](images/liquid-call-cta-neck.png)

再拉远到 86px 外，颈断开、留下一颗独立液滴、主体回缩：

![LiquidCallCta 断开的液滴](images/liquid-call-cta-drop.png)

可交互 demo：`pnpm dev` 后打开 `#/liquid-call-cta`；截图模式 `?only=liquid-call-cta`。

## 安装

```bash
pnpm add @hyjkblji/liquid-call-cta
```

**六个文件，都在本包里**：

```text
registry/liquid-call-cta/
├── LiquidCallCta.tsx           React 入口
├── LiquidCallCtaEngine.js      交互核心（777 行，框架无关）
├── LiquidCallCtaEngine.d.ts    类型声明
├── motion-runtime.ts           生命周期适配器
├── LiquidCallCta.vue.ts        Vue 入口
├── LiquidCallCta.svelte.ts     Svelte 入口
├── LiquidCallCta.solid.tsx     Solid 入口
├── LiquidCallCta.preact.tsx    Preact 入口
└── LiquidCallCta.vanilla.ts    Vanilla 入口
```

引擎零依赖，只用 React 时 `npm install react react-dom` 即可。

## 基础用法

```tsx
import { LiquidCallCta } from "@hyjkblji/liquid-call-cta";

export default function App() {
  return <LiquidCallCta />;
}
```

接管业务行为：

```tsx
<LiquidCallCta
  label="Book a call"
  onAction={(action) => {
    // action: "book" | "highlights" | "profile"
    router.push("/contact");
  }}
/>
```

## API

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `label` | `string` | `"Book a call"` | 主按钮文字，同时作为可访问名称；超长省略 |
| `disabled` | `boolean` | `false` | 三个按钮原生 `disabled`，opacity .5，取消 hover 变形与全部动作 |
| `onAction` | `(action: LiquidAction) => void` | — | `book` / `highlights` / `profile`。**不会替你跳转** |
| `height` | `number` | — | 场景高度 px，不传则填满父容器 |
| `reducedMotion` | `boolean` | — | 覆盖系统偏好；`true` 时只保留静态虹彩 |

**引擎句柄**（`createLiquidCallCta` / `mountLiquidCallCta` 的返回值）：

| 成员 | 说明 |
| --- | --- |
| `update(opts)` | 就地更新参数，不重新挂载 |
| `destroy()` | 取消 RAF、清计时器、断开观察器、删 GL 资源、释放 context |
| `hasWebGL` | 是否走 WebGL 路径 |
| `canvas` | 实际使用的 canvas |

## 样式与主题

**全部写在引擎的 `STYLES` 常量里**，通过 `injectStyles()` 注入一次（幂等，同页多实例共享）。不改任何全局变量，卸载时只移除属性不删样式表。

| 想改的 | 在哪里 |
| --- | --- |
| 胶囊圆角 | GLSL 里 `uRadius` = 半高，CSS `.lcc-main` 无背景 |
| 默认深灰 | `uBaseCol` = `(0.165, 0.157, 0.161)` ≈ `#2a2829` |
| 虹彩四色 | GLSL `taupe / rose / plum / slate` |
| 外晕三色 | GLSL `gL / gM / gR` |
| 圆钮边框 | `.lcc-round` 的 `border` |
| 提示条 | `.lcc-toast` |

**字体**：主按钮文字用 `Arial, Helvetica, sans-serif`（保留原生字形），提示信息用 Inter 回退栈，**不加载任何远程字体**。

## 注意事项

- **WebGL 是硬要求，但有降级**：无 WebGL 时自动切 Canvas2D 画同尺寸圆角胶囊 + 三段渐变 + 36px 柔光。**那是静态轮廓降级，没有真正的 SDF 细颈和独立液滴**——不要把它当成完整实现。
- **吸附半径**：指针进入胶囊内部或 22px 皮肤内即吸附；离开 **86px** 断开。这两个数值写死在引擎常量里。
- **草稿渐变更新的时机**：进入胶囊时是「表面鼓起」（半径 39），拉出去才是「拉细颈」（37→13）。不是一颗等大圆球硬跟随。
- **降动效下仍可操作**：三个按钮、键盘、回调全部保留，只是不拉伸、不甩滴、不漂移、不跑 RAF。
- **指针捕获**：按住后可以拖到实例外继续跟，同页多实例互不干扰（每个实例只认自己的 `pointerId`）。
- **页面隐藏 / 窗口失焦 / pointercancel 都会释放按压**，不会卡在缩小状态。
- **RAF 会自己停车**：回缩、光晕、液滴全部收敛后停止，静止的深色胶囊不跑永久循环。
- 三个按钮都是原生 `<button>`，Tab 顺序为「主按钮 → 星形 → X」。

## 变更记录

| 版本 | 变更 |
| --- | --- |
| 0.1.0 | 自研首版：WebGL SDF 液态颈 + 独立液滴 + 虹彩外晕，六框架入口 |

## 出处

自研。SDF 平滑并集与虹彩配色参考了常见的 metaball 与 iridescent-glass 做法，源码全部在本仓库内实现，无第三方组件依赖。
