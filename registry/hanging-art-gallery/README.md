# HangingArtGallery 3D 悬挂艺术展厅

> [← 返回组件索引](../../docs/COMPONENTS.md)
> 状态：experimental · 框架：React · 来源：收录（LeiShiBox 原版）· 依赖：hanging-gallery-three（three@0.128.0 的 npm 别名）

五幅名画（达·芬奇、维米尔、葛饰北斋、梵高、克里姆特）用钢缆吊在横杆上，底部按钮 / 方向键切换，镜头沿横杆飞到选中的作品前。

## 效果

![HangingArtGallery 效果图](../../docs/images/hanging-art-gallery.png)

可交互 demo：`playground/src/demos/hanging-art-gallery.tsx`，或 `?only=hanging-art-gallery`

## 安装

```bash
pnpm add @hyjkblji/hanging-art-gallery hanging-gallery-three@npm:three@0.128.0
```

或者把 `registry/hanging-art-gallery/` 下的四个文件放到同一目录：
`HangingArtGallery.tsx`、`HangingArtGalleryEngine.js`、`HangingArtGalleryEngine.d.ts`、`motion-runtime.ts`。

> 引擎用的是 three r128 的 API（`sRGBEncoding`），所以必须通过 npm 别名装 `three@0.128.0`；
> 不能直接改成仓库里的 `three@0.187`，否则颜色空间 API 会报错。

## 基础用法

```tsx
import { HangingArtGallery } from "@hyjkblji/hanging-art-gallery";

export function Gallery() {
  return <HangingArtGallery options={{ height: 640, active: 2 }} />;
}
```

## API

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| options | `HangingArtGalleryOptions` | `{}` | 场景配置，见下表 |
| className | `string` | — | 宿主 div 的 class |

### HangingArtGalleryOptions

| 字段 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| active | `number` | `2` | 初始选中的作品下标（0–4） |
| idleMotion | `boolean` | `true` | 轻微悬浮摆动 |
| onActiveChange | `(index: number) => void` | — | 选中作品变化时触发 |
| height | `number` | `540` | 舞台高度（px），来自 MotionOptions |
| reducedMotion | `boolean` | 跟随系统 | 减弱动态 |

### 交互

| 操作 | 效果 |
| --- | --- |
| 点击作品 | 选中并飞过去 |
| 底部按钮 | 上一幅 / 下一幅 / 第 N 幅 |
| 方向键 | 切换到相邻作品 |
| Home / End | 第一幅 / 最后一幅 |

### 实例方法（源码模式）

`mountHangingArtGallery(host, options)` 返回 `{ element, root, update, destroy }`。

## 样式与主题

- 整个场景跑在自己的 Shadow DOM 里，宿主样式不会干扰它。
- 画作、横杆、灯光都在 WebGL 场景里。
- 五幅名画以 base64 内嵌在引擎里，不请求网络图片。

## 注意事项

- 必须装 `hanging-gallery-three` 别名包（three@0.128.0）；与仓库里的 three 0.187 不兼容。
- 无 WebGL 时降级为静态作品列表（`.gallery-fallback`）。
- 五幅作品写死在引擎里，不能通过 options 换内容。
- 引擎约 363 KB（含内嵌图片）。

## 变更记录

| 版本 | 变更 |
| --- | --- |
| 0.1.0 | 收录原版：五幅名画悬挂、按钮 / 方向键切换、镜头飞向选中作品 |

## 出处

LeiShiBox 原版交互；名画图像版权归各自权利人所有。
