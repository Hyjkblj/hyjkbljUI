# PlaceholdersAndVanishInput 占位符轮播输入框

> [← 返回组件索引](../../docs/COMPONENTS.md)
> 状态：experimental · 框架：React · 来源：收录（Aceternity UI）· 依赖：motion

占位文字轮播的输入框：输入时占位文字从画布上逐字消失，回车提交后表单收起并清空。

## 效果

![PlaceholdersAndVanishInput 效果图](../../docs/images/placeholders-and-vanish-input.png)

可交互 demo：`playground/src/demos/placeholders-and-vanish-input.tsx`，或 `?only=placeholders-and-vanish-input`

## 安装

```bash
pnpm add @hyjkblj/placeholders-and-vanish-input motion
```

或者把 `registry/placeholders-and-vanish-input/placeholders-and-vanish-input.tsx` 复制到项目里。

## 基础用法

```tsx
import { PlaceholdersAndVanishInput } from "@hyjkblj/placeholders-and-vanish-input";

export function Demo() {
  return (
    <PlaceholdersAndVanishInput
      placeholders={[
        "What's the first rule of Fight Club?",
        "Who is Tyler Durden?",
      ]}
      onChange={(e) => console.log(e.target.value)}
      onSubmit={(e) => {
        e.preventDefault();
        console.log("submitted");
      }}
    />
  );
}
```

## API

| 属性 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| placeholders | `string[]` | 是 | 轮播的占位文字，每隔几秒切换一条 |
| onChange | `(e: ChangeEvent<HTMLInputElement>) => void` | 是 | 输入内容变化 |
| onSubmit | `(e: FormEvent<HTMLFormElement>) => void` | 是 | 回车提交（组件内部是 form） |

## 样式与主题

- 使用 Tailwind 类名，带 `dark:` 变体；暗色按 Tailwind 的 class / media 策略生效。
- 输入文字的“逐字消失”动画画在内部 canvas 上，不需要额外样式。
- 需要 Tailwind 能编译组件里的类名。

## 注意事项

- `placeholders`、`onChange`、`onSubmit` 三个属性都是必填。
- 输入动画依赖 canvas（浏览器均支持）。
- 提交后组件会清空输入并收起，下一次输入重新展开。
- 依赖 `motion`（>=11）。

## 变更记录

| 版本 | 变更 |
| --- | --- |
| 0.1.0 | 收录原版：占位符轮播 + canvas 逐字消失 + 提交收起。改动：`NodeJS.Timeout` → `ReturnType<typeof setInterval>`（避免依赖 @types/node，源码里以 HY-MODIFIED 标注） |

## 出处

Aceternity UI（https://ui.aceternity.com/components/placeholders-and-vanish-input），MIT 许可。
