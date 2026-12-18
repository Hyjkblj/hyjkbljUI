# ThinkingParticles 思考粒子

> [← 返回组件索引](../../docs/COMPONENTS.md)
> 状态：experimental · 框架：React · 来源：收录（LeiShiBox 原版）· 依赖：无（只需 react）

一句问题配上一段完整的「思考中」演示：Canvas 粒子依次形变成放大镜、方块、砖墙、机械臂和礼物，右侧逐步列出思考步骤与计时。

## 效果

![ThinkingParticles 效果图](../../docs/images/thinking-particles.png)

可交互 demo：`playground/src/demos/thinking-particles.tsx`，或 `?only=thinking-particles`

## 安装

```bash
pnpm add @hyjkblji/thinking-particles
```

或者把 `registry/thinking-particles/` 下的四个文件放到同一目录：
`ThinkingParticles.tsx`、`ThinkingParticlesEngine.js`、`ThinkingParticlesEngine.d.ts`、`motion-runtime.ts`。

## 基础用法

```tsx
import { ThinkingParticles } from "@hyjkblji/thinking-particles";

export function Demo() {
  return <ThinkingParticles options={{ height: 810 }} />;
}
```

## API

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| options | `ThinkingParticlesOptions` | `{}` | 场景配置，见下表 |
| className | `string` | — | 宿主 div 的 class |

### ThinkingParticlesOptions

| 字段 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| height | `number` | `810` | 舞台高度（px），来自 MotionOptions |
| reducedMotion | `boolean` | 跟随系统 | 减弱动态 |

### 交互

| 操作 | 效果 |
| --- | --- |
| 拖拽画布 / 方向键 | 旋转粒子图形 |
| Home | 复位视角 |
| 右上角按钮 | 复制问题 / 暂停思考 |
| 思考完成后 | 展开完整结果 |

### 实例方法（源码模式）

`mountThinkingParticles(host, options)` 返回 `MotionController`：`{ element, root, update, destroy }`。

## 样式与主题

- 整个场景跑在自己的 Shadow DOM 里，宿主样式不会干扰它。
- 浅灰背景（`#f5f5f5`）。
- 问题文本、思考步骤、图标都内嵌在引擎里；图标是内联 SVG（Lucide，ISC 许可）。

## 注意事项

- 问题和思考步骤写死在引擎里，不能通过 options 换内容。
- 零依赖，Canvas 2D，不需要 WebGL。
- 引擎约 215 KB。
- 设计尺寸 1200×810，容器更窄时等比缩放。

## 变更记录

| 版本 | 变更 |
| --- | --- |
| 0.1.0 | 收录原版：粒子形变 + 思考步骤 |

## 出处

LeiShiBox 原版交互；Lucide 图标 ISC 许可。
