import { Chip, type ChipColor } from "@registry/chip/chip";

const COLORS: ChipColor[] = ["orange", "lime", "rose", "yellow", "cyan", "blue", "purple", "neutral", "gray", "soft"];

export function ChipDemo() {
  return (
    <div className="flex w-full flex-col items-center gap-10 px-6 py-16">
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Chip variant="bold" color="lime">+12.5%</Chip>
        <Chip variant="subtle" color="cyan">$3.252</Chip>
        <Chip variant="caption" color="rose">Backend Engineer</Chip>
      </div>

      <div className="flex w-full max-w-2xl flex-col gap-4">
        {(["bold", "subtle", "caption"] as const).map((variant) => (
          <div key={variant} className="flex flex-wrap items-center justify-center gap-2">
            <span className="w-16 text-right text-[11px] tracking-wider text-neutral-500 uppercase">{variant}</span>
            {COLORS.map((color) => (
              <Chip key={color} variant={variant} color={color}>{color}</Chip>
            ))}
          </div>
        ))}
      </div>

      <p className="max-w-md text-center text-xs text-neutral-500">
        十种颜色 × 三档强调。bold 用于状态和涨跌、subtle 用于数值、caption 用于角色标签。
      </p>
    </div>
  );
}
