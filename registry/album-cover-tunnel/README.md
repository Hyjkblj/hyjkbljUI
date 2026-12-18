# AlbumCoverTunnel 唱片封套隧道

> [← 返回组件索引](../../docs/COMPONENTS.md)
> 状态：experimental · 框架：React · 来源：收录（LeiShiFu 原版交互）· 依赖：three（peer）

相机沿一条由唱片封套组成的隧道向前穿行：封套一层层排满四周，滚轮或上下拖动控制穿行，悬停把封套吸起来，点击让它飞到中央。背景是紫蓝色的体积光 shader，叠加 Bloom、色散、暗角与噪点。

## 效果

![AlbumCoverTunnel 效果图](../../docs/images/album-cover-tunnel.png)

可交互 demo：`playground/src/demos/album-cover-tunnel.tsx`，或 `?only=album-cover-tunnel`

## 安装

```bash
pnpm add @hyjkblji/album-cover-tunnel three
```

或者把 `registry/album-cover-tunnel/` 下的四个文件放到同一目录：
`AlbumCoverTunnel.tsx`、`AlbumCoverTunnelEngine.js`、`AlbumCoverTunnelEngine.d.ts`、`motion-runtime.ts`。
`AlbumCoverTunnelEngine.js` 内嵌了 55 张封面（base64，约 4.5 MB），不要拆开。

## 基础用法

```tsx
import { AlbumCoverTunnel } from "@hyjkblji/album-cover-tunnel";

export function Tunnel() {
  return (
    <AlbumCoverTunnel
      options={{
        height: 675,
        images: ["/covers/1.jpg", "/covers/2.jpg"],
        theme: "dark",
        onSelect: (index) => console.log(index),
      }}
    />
  );
}
```

## API

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| options | `AlbumCoverTunnelOptions` | `{}` | 场景配置，见下表；按字段浅合并更新 |
| className | `string` | — | 宿主 div 的 class |

### AlbumCoverTunnelOptions

| 字段 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| images | `(string \| { src: string; alt?: string })[]` | 55 张内置封面 | 封面列表，最多 96 张；`alt` 用作无障碍标签 |
| paused | `boolean` | `false` | 暂停（空格也能切换） |
| autoTravel | `boolean` | `true` | 空闲 5 秒后自动向前穿行 |
| theme | `"dark" \| "light"` | `"dark"` | 深色 / 浅色舞台 |
| active | `number` | — | 初始选中的封面下标（0 起） |
| onSelect | `(index: number) => void` | — | 点击封套（或方向键切换）时触发，参数是 images 下标 |
| height | `number` | `675` | 舞台高度（px），来自 MotionOptions |
| reducedMotion | `boolean` | 跟随系统 | 减弱动态：不自动播放 |

### 实例方法（源码模式）

包入口只导出 `AlbumCoverTunnel` 组件；`AlbumCoverTunnelOptions` 类型与 `mountAlbumCoverTunnel` 在 `AlbumCoverTunnelEngine.d.ts` / `.js` 里。复制源码使用时可以这样挂载：

```ts
import { mountAlbumCoverTunnel } from "./AlbumCoverTunnelEngine.js";

const tunnel = mountAlbumCoverTunnel(host, { height: 675 });
```

`mountAlbumCoverTunnel(host, options)` 返回：

| 成员 | 类型 | 说明 |
| --- | --- | --- |
| element | `HTMLElement` | 宿主元素 |
| root | `ShadowRoot` | 场景所在的 ShadowRoot |
| update | `(options) => void` | 合并更新；images 变化会重载纹理数组，active 变化会飞过去 |
| destroy | `() => void` | 停止循环、释放 GPU 资源、移除 DOM |
| ready | `Promise<void>` | 封面图片加载完成 |
| upgradeCovers | `(batches) => Promise<void>` | 分批替换纹理层（细节图升级用） |

### 交互

| 操作 | 效果 |
| --- | --- |
| 滚轮 / 上下拖动 | 控制向前穿行的速度 |
| 悬停 | 吸起封套并微倾 |
| 点击 | 把封套飞到中央，触发 `onSelect` |
| 方向键 | 切换到相邻封面 |
| 空格 | 暂停 / 继续 |

## 样式与主题

- 整个场景跑在自己的 Shadow DOM 里，宿主样式不会干扰它。
- `theme="light"` 时舞台缩到 94% 宽，加圆角与阴影。
- 底部提示文字 9 秒后自动淡出。
- 不加载外部字体，使用系统字体栈。

## 注意事项

- 需要 WebGL2；不支持时只显示「当前环境不支持 WebGL2」，没有降级画面。
- 内置 55 张封面以 base64 内嵌，约 4.5 MB，首屏体积大；传自己的 `images` 更轻。
- 图片用 `crossOrigin = "anonymous"` 载入，跨域地址必须允许 CORS。
- 纹理数组按 `images.length` 分配（512×512×N×4 字节，N ≤ 96），移动端建议 10–20 张。
- 内置封面的版权归原权利人所有；商用请换成自己的图片。
- 画布是 16:9 舞台，容器很矮时舞台会等比缩小居中。

## 变更记录

| 版本 | 变更 |
| --- | --- |
| 0.1.0 | 收录原版：隧道穿行、悬停吸起、点击飞入、方向键 / 空格、明暗主题 |

## 出处

LeiShiFu 原版交互（原包注明：Album artwork rights remain with the respective rights holders）。Three.js 为 MIT 许可。
