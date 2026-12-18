# ThreeDPhotoCarousel 3D 照片轮播

> [← 返回组件索引](../../docs/COMPONENTS.md)
> 状态：experimental · 框架：React · 来源：收录（cult-ui）· 依赖：motion

照片排成一个可拖拽旋转的 3D 圆柱，点击任意照片放大查看。

## 效果

![ThreeDPhotoCarousel 效果图](../../docs/images/three-d-carousel.png)

可交互 demo：`playground/src/demos/three-d-carousel.tsx`，或 `?only=three-d-carousel`

## 安装

```bash
pnpm add @hyjkblj/three-d-carousel motion
```

或者把 `registry/three-d-carousel/three-d-carousel.tsx` 复制到项目里。

## 基础用法

```tsx
import ThreeDPhotoCarousel from "@hyjkblj/three-d-carousel";

export function Demo() {
  return <ThreeDPhotoCarousel />;
}
```

组件自带 500px 高的舞台，宽度撑满容器。

## API

这个组件**没有 props**（原版如此）。默认导出 `ThreeDPhotoCarousel`，另外导出两个工具 hook：

| 导出 | 说明 |
| --- | --- |
| `ThreeDPhotoCarousel`（default） | 轮播组件本体 |
| `useMediaQuery(query, options?)` | 媒体查询 hook |
| `useIsomorphicLayoutEffect` | SSR 安全的 layout effect |

### 交互

| 操作 | 效果 |
| --- | --- |
| 左右拖拽 | 旋转圆柱，松手有弹簧惯性 |
| 点击照片 | 放大展示（fixed 遮罩），再点一次关闭 |
| 打开大图时 | 轮播拖拽暂时禁用 |

## 样式与主题

- 使用 Tailwind 类名，消费方的 Tailwind 需要能编译这些类名。
- 组件里用到了自定义颜色 `bg-mauve-dark-2`：需要在 Tailwind 主题里定义 `--color-mauve-dark-2`（Radix mauve dark 2，约 `#161618`），或者自行换成别的颜色类。

## 注意事项

- 默认 14 张图来自 `https://picsum.photos/200/300?<keyword>`，离线 / 内网环境要改源码里的 `keywords` 或图片列表。
- 没有 props；换图、调圆柱大小（`cylinderWidth` 1800 / 1100）需要改源码常量。
- 放大遮罩是 `fixed inset-0 z-50`，会盖住整个视口。
- 依赖 `motion`（>=11）。

## 变更记录

| 版本 | 变更 |
| --- | --- |
| 0.1.0 | 收录原版：3D 圆柱轮播 + 点击放大 |

## 出处

cult-ui（https://cult-ui.com/r/three-d-carousel.json），MIT 许可。
