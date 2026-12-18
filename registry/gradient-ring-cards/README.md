# GradientRingCards 渐变环形卡片

> [← 返回组件索引](../../docs/COMPONENTS.md)
> 状态：experimental · 框架：React · 来源：收录（LeiShiBox 原版）· 依赖：three、gsap（peer）

五张渐变卡片围成一圈，正面朝向镜头；拖拽或方向键旋转，选中卡片会转到最前面。卡片上的图形由 Canvas 程序化绘制，字体（Inter 子集）以 base64 内嵌，不加载外部资源。

## 效果

![GradientRingCards 效果图](../../docs/images/gradient-ring-cards.png)

可交互 demo：`playground/src/demos/gradient-ring-cards.tsx`，或 `?only=gradient-ring-cards`

## 安装

```bash
pnpm add @hyjkblji/gradient-ring-cards three gsap
```

或者把 `registry/gradient-ring-cards/` 下的四个文件放到同一目录：
`GradientRingCards.tsx`、`GradientRingCardsEngine.js`、`GradientRingCardsEngine.d.ts`、`motion-runtime.ts`。

## 基础用法

```tsx
import { GradientRingCards } from "@hyjkblji/gradient-ring-cards";

export function Cards() {
  return (
    <GradientRingCards
      options={{
        height: 720,
        autoRotate: true,
        speed: 1,
        distortion: 1,
        onSelect: (id) => console.log(id),
      }}
    />
  );
}
```

## API

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| options | `GradientRingCardsOptions` | `{}` | 场景配置，见下表；按字段浅合并更新 |
| className | `string` | — | 宿主 div 的 class |

### GradientRingCardsOptions

| 字段 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| active | `number` | `0` | 初始选中的卡片下标（0–4） |
| autoRotate | `boolean` | `true` | 自动旋转 |
| speed | `number` | `1` | 旋转速度倍数 |
| distortion | `number` | `1` | 卡片玻璃扭曲强度 |
| onSelect | `(id: string) => void` | — | 选中卡片时触发，`id` 是卡片标识（如 `command`） |
| height | `number` | `1024` | 舞台高度（px），来自 MotionOptions |
| reducedMotion | `boolean` | 跟随系统 | 减弱动态 |

### 交互

| 操作 | 效果 |
| --- | --- |
| 拖拽 | 旋转卡片环 |
| 方向键 | 切换到相邻卡片 |
| 空格 | 暂停 / 继续 |
| 底部按钮 | 上一张 / 下一张 / 暂停 |

## 样式与主题

- 整个场景跑在自己的 Shadow DOM 里，宿主样式不会干扰它。
- 字体 `GradientRingInter` 以 woff base64 内嵌，由 motion-runtime 注册为 FontFace。
- 卡片图形由 Canvas 2D 绘制，不依赖外部图片。

## 注意事项

- 需要 WebGL。
- 五张卡片（Command / Extract / …）写死在引擎的 `CARDS` 里，不能通过 options 换内容。
- 引擎体积约 745 KB，主要是内嵌字体与卡片数据。
- 设计尺寸 1280×1024，容器更窄时等比缩放。
- 无 WebGL 时有降级列表（`.gr-fallback`）。

## 变更记录

| 版本 | 变更 |
| --- | --- |
| 0.1.0 | 收录原版：五张渐变卡片围环、拖拽 / 方向键 / 自动旋转 |

## 出处

LeiShiBox 原版交互；引擎注释注明视觉参考 Basit A. Khan。Three.js（MIT）、GSAP 按各自许可使用。
