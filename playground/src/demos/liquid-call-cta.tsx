import { LiquidCallCta } from "@registry/liquid-call-cta/LiquidCallCta";

export function LiquidCallCtaDemo() {
  return (
    <div className="flex w-full flex-col items-center gap-6 px-6 py-10">
      <div className="relative h-[540px] w-full max-w-[720px] overflow-hidden rounded-2xl border border-neutral-200 dark:border-neutral-800">
        <LiquidCallCta onAction={(a) => console.log("[liquid-call-cta]", a)} />
      </div>
      <p className="max-w-lg text-center text-xs text-neutral-500">
        把指针移到胶囊上：表面先鼓起，再拉出越来越细的液颈；拉远到 86px 外断开成一颗独立液滴，
        主体弹性回缩。悬停时出现虹彩网状渐变、跟随高光和宽而柔和的彩色外晕。
        三个按钮都是本地演示，动作通过 onAction 交给接入方。
      </p>
    </div>
  );
}
