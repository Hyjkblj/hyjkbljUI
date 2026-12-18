import { GooeyInput } from "@registry/gooey-input/gooey-input";

export function GooeyInputDemo() {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col items-center gap-4 px-6 py-10">
      <div className="flex h-40 w-full items-center justify-center">
        <GooeyInput placeholder="Search..." />
      </div>
      <p className="max-w-md text-center text-xs leading-relaxed text-neutral-500">
        点击胶囊展开输入框，图标与输入框会像液体一样融合；清空后失焦自动收回。
        用 <code className="text-[11px]">classNames</code> 可以单独改内部每一层的样式。
      </p>
    </div>
  );
}
