import { CrumpledPaper } from "@registry/crumpled-paper/CrumpledPaper";

export function CrumpledPaperDemo() {
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-4 px-6 py-10">
      <div className="overflow-hidden rounded-2xl border border-neutral-200 dark:border-neutral-800">
        <CrumpledPaper options={{ height: 800 }} />
      </div>
      <p className="text-xs leading-relaxed text-neutral-500">
        三团揉皱的纸：一封手写信、一张山景照片、一封印刷信。鼠标悬停或点击任意纸团，
        它会展开成平整的纸面；移开或按 Escape 收回。Canvas 2D 渲染，纸张图像以 base64
        内嵌，options 只有 height 与 reducedMotion。
      </p>
    </div>
  );
}
