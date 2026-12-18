# CrumpledPaper 揉皱的纸

> [← 返回组件索引](../../docs/COMPONENTS.md)
> 状态：experimental · 框架：React · 来源：收录（LeiShiBox 原版）· 依赖：无（只需 react）

三团揉皱的纸：一封手写信、一张山景照片、一封印刷信。鼠标悬停或点击纸团，它会展开成平整的纸面。

## 效果

![CrumpledPaper 效果图](../../docs/images/crumpled-paper.png)

可交互 demo：`playground/src/demos/crumpled-paper.tsx`，或 `?only=crumpled-paper`

## 安装

```bash
pnpm add @hyjkblji/crumpled-paper
```

或者把 `registry/crumpled-paper/` 下的四个文件放到同一目录：
`CrumpledPaper.tsx`、`CrumpledPaperEngine.js`、`CrumpledPaperEngine.d.ts`、`motion-runtime.ts`。

## 基础用法

```tsx
import { CrumpledPaper } from "@hyjkblji/crumpled-paper";

export function Demo() {
  return <CrumpledPaper options={{ height: 800 }} />;
}
```

## API

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| options | `CrumpledPaperOptions` | `{}` | 场景配置，见下表 |
| className | `string` | — | 宿主 div 的 class |

### CrumpledPaperOptions

| 字段 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| height | `number` | `800` | 舞台高度（px），来自 MotionOptions |
| reducedMotion | `boolean` | 跟随系统 | 减弱动态：直接展开 / 收起 |

### 交互

| 操作 | 效果 |
| --- | --- |
| 悬停 / 点击纸团 | 展开 |
| 移开 / 按 Escape | 收回 |
| 聚焦纸团后按左右方向键 | 在三个纸团间切换 |
| 点击已展开的纸团 | 收回 |

### 实例方法（源码模式）

`mountCrumpledPaper(host, options)` 返回 `MotionController`：`{ element, root, update, destroy }`。

## 样式与主题

- 整个场景跑在自己的 Shadow DOM 里，宿主样式不会干扰它。
- 米色背景（`#e7e3db`）。
- 三张纸的图像（手写信 / 山景照片 / 印刷信）以 base64 内嵌在引擎里。

## 注意事项

- 三张纸的内容写死在引擎里，不能通过 options 换。
- 零依赖，Canvas 2D，不需要 WebGL。
- 引擎约 922 KB（含 3 张内嵌图片）。
- 设计尺寸 1200×800，容器更窄时等比缩放。

## 变更记录

| 版本 | 变更 |
| --- | --- |
| 0.1.0 | 收录原版：三团纸球、悬停 / 点击展开 |

## 出处

LeiShiBox 原版交互；纸张图像版权归各自权利人所有。
