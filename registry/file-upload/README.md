# FileUpload 文件上传

> [← 返回组件索引](../../docs/COMPONENTS.md)
> 状态：experimental · 框架：仅 React · 来源：boardui · 依赖：`@remixicon/react`

可拖放、也可键盘操作的上传区：校验扩展名与大小，上传时四周亮起一圈环形进度条，完成后回调交出 `File`。**上传是模拟的**，组件不绑定任何后端——把 `onUploadComplete` 接到你自己的存储层即可。

## 效果

![FileUpload：空态（虚线边框 + 拖放提示）](docs/images/file-upload.png)

可交互 demo：`pnpm dev` 后打开 `#/file-upload`；截图模式 `?only=file-upload`。

## 安装

```bash
pnpm add @hyjkblj/file-upload @remixicon/react
```

单文件约 370 行。**还需要 boardui 的主题令牌**，见下一节。

## 基础用法

```tsx
import { FileUpload } from "@hyjkblj/file-upload";

<FileUpload onUploadComplete={(file) => save(file)} />
```

限制类型与大小：

```tsx
<FileUpload
  allowedExtensions={["png", "webp"]}
  maxBytes={2 * 1024 * 1024}
  onUploadComplete={uploadToR2}
/>
```

## API

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `onUploadComplete` | `(file: File) => void` | — | 进度与成功态都走完、约 1.6s 后触发 |
| `allowedExtensions` | `readonly string[]` | `["pdf","jpg","jpeg","png","xlsx"]` | 不带点的扩展名 |
| `maxBytes` | `number` | `8 * 1024 * 1024` | 体积上限（字节） |
| `renderFileIcon` | `(file: File) => ReactNode` | 按扩展名选图标 | 自定义上传中的文件图标 |
| `className` | `string` | — | 容器类名 |

另外导出 `formatFileSize(bytes)`，输出 `"1.2 MB"` / `"340 KB"`。

## 样式与主题

**这是本仓库里依赖令牌最多的一颗**——它用的是 boardui 自己的设计令牌命名（`--color-background-secondary-default` 这类），不是 shadcn 那一套。playground 已在 `styles.css` 里补齐浅色/暗色两份。

接入你自己的项目时，至少要定义这些变量（`@theme` 里给浅色，`.dark` 里给暗色）：

```text
background-primary-default / background-secondary-default
border-button-default / border-button-active / border-checkbox-default / border-focus-ring
text-primary / text-secondary / text-tertiary / text-error-primary
accent-400 / accent-500
foreground-icon-secondary
file-upload-icon-background / -foreground / -foreground-hover
```

**一处已知差异**：原版用 `t-stagger-line` 这套 Transitions.dev 工具类做文字淡入淡出，那些类来自 boardui 的 `globals.css`（1050 行），本仓库没有引入——所以这里**文字没有逐行淡入的过渡**，切换是直接出现的。要补的话把 `t-stagger` 那段 CSS 一起拷过来。

## 注意事项

- **上传是假的**：`setTimeout` 模拟进度（90ms 一跳），到 100% 后停 1.6s 再回调。真上传要自己替换 `startUpload` 里的 tick，或者干脆只用它做"选择文件"的 UI。
- **一次只处理一个文件**：`dataTransfer.files?.[0]` 和 `input.files?.[0]`，没有多选，也没有队列。
- **校验失败文案是英文且写死**（"Only PDF, JPG... files are supported"），没有 `labels` 之类的 prop。中文化要改源码或包一层。
- **键盘可访问**：容器是 `role="button"` + `tabIndex`，Enter/Space 打开文件选择；上传中会把 `tabIndex` 设成 -1。但**拖放区不是原生 `<input>`**，真正的 input 是 `sr-only` 的，读屏用户读到的是"Upload a file"这个按钮。
- **环形进度是 SVG 描边**：靠 `pathLength={100}` + `strokeDasharray` 控制，容器尺寸变了要重算路径——组件用 `ResizeObserver` 处理了，但**放在 `display: none` 的父级里会量到 0**。
- 内容高度固定 164px，两屏（空闲 / 上传中）用绝对定位叠在同一块区域，切换时高度不会跳。

## 变更记录

| 版本 | 变更 |
| --- | --- |
| 0.1.0 | 从 boardui 收录；`cx` 换成仓库 `cn`，`useTemplateCopy` 换成本地空实现；补 playground 令牌与文档 |

## 出处

- 原组件：boardui · [文件上传](https://www.boardui.com/zh-hans/components/file-upload)
- 收录方式：registry JSON（`https://www.boardui.com/r/file-upload.json`）落地，剔除 preview
- 改动：**HY-MODIFIED** —— 见文件头注释（`cx` / `useTemplateCopy` / 令牌）
