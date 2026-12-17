import { useState } from "react";
import { CardSwap } from "@registry/card-swap/CardSwap";

export function CardSwapDemo() {
  const [auto, setAuto] = useState(true);
  const [every, setEvery] = useState(4);

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col items-center gap-4 px-6 py-10">
      <div className="w-full max-w-[520px] overflow-hidden rounded-2xl border border-neutral-200 dark:border-neutral-800">
        <CardSwap options={{ height: 420, auto, every }} />
      </div>

      <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-neutral-600 dark:text-neutral-400">
        <button
          type="button"
          onClick={() => setAuto((v) => !v)}
          aria-pressed={auto}
          className="rounded-full border border-neutral-300 px-3 py-1 transition hover:border-neutral-500 dark:border-neutral-700"
        >
          {auto ? "停止自动交换" : "自动交换"}
        </button>
        <label className="flex items-center gap-2">
          间隔
          <input
            type="range"
            min={1}
            max={8}
            step={1}
            value={every}
            onChange={(e) => setEvery(Number(e.target.value))}
            className="w-28 accent-neutral-900 dark:accent-neutral-100"
          />
          <span className="w-8 font-mono">{every}s</span>
        </label>
        <span>也可以直接拖拽卡片交换</span>
      </div>

      <p className="max-w-md text-center text-xs leading-relaxed text-neutral-500">
        四张卡片叠成一摞，每张都稍微旋转、错位；新卡片从底部滑入并顶掉最上面的一张。
        内置 4 张示例图（base64 内嵌），传 <code className="font-mono">cards</code> 时可以换成自己的图。
      </p>
    </div>
  );
}
