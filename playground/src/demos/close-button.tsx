import { CloseButton } from "@registry/close-button/close-button";

const SIZES = [
  { size: "2xs", label: "16px" },
  { size: "xs", label: "20px" },
  { size: "sm", label: "24px" },
  { size: "md", label: "32px" },
] as const;

export function CloseButtonDemo() {
  return (
    <div className="flex w-full flex-col items-center gap-8 px-6 py-16">
      <div className="flex items-end gap-6">
        {SIZES.map(({ size, label }) => (
          <div key={size} className="flex flex-col items-center gap-2">
            <CloseButton size={size} aria-label={`关闭 · ${label}`} />
            <span className="text-[11px] text-neutral-500">{label}</span>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-4">
        <CloseButton size="md" aria-label="关闭浅色背景" className="bg-neutral-800" />
        <CloseButton size="md" aria-label="关闭主色背景" className="bg-neutral-200 text-neutral-900" />
        <CloseButton size="md" aria-label="关闭禁用态" disabled className="opacity-40" />
      </div>

      <p className="max-w-md text-center text-xs text-neutral-500">
        每种尺寸都用自己的 SVG 字形（不是缩放同一张图），所以 2xs 的笔画是 1.6px、md 是 2.5px，
        都是真实像素值而不是缩放近似。
      </p>
    </div>
  );
}
