import { useState } from "react";
import { GradientRingCards } from "@registry/gradient-ring-cards/GradientRingCards";

export function GradientRingCardsDemo() {
  const [selected, setSelected] = useState<string | null>(null);
  const [autoRotate, setAutoRotate] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [distortion, setDistortion] = useState(1);

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-4 px-6 py-10">
      <div className="overflow-hidden rounded-2xl border border-neutral-200 dark:border-neutral-800">
        <GradientRingCards
          options={{ height: 720, autoRotate, speed, distortion, onSelect: (id) => setSelected(id) }}
        />
      </div>

      <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-xs text-neutral-600 dark:text-neutral-400">
        <button
          type="button"
          onClick={() => setAutoRotate((v) => !v)}
          aria-pressed={autoRotate}
          className="rounded-full border border-neutral-300 px-3 py-1 transition hover:border-neutral-500 dark:border-neutral-700"
        >
          {autoRotate ? "停止旋转" : "自动旋转"}
        </button>
        <label className="flex items-center gap-2">
          速度
          <input
            type="range"
            min={0}
            max={3}
            step={0.25}
            value={speed}
            onChange={(e) => setSpeed(Number(e.target.value))}
            className="w-28 accent-neutral-900 dark:accent-neutral-100"
          />
          <span className="w-8 font-mono">{speed.toFixed(2)}</span>
        </label>
        <label className="flex items-center gap-2">
          扭曲
          <input
            type="range"
            min={0}
            max={2}
            step={0.25}
            value={distortion}
            onChange={(e) => setDistortion(Number(e.target.value))}
            className="w-28 accent-neutral-900 dark:accent-neutral-100"
          />
          <span className="w-8 font-mono">{distortion.toFixed(2)}</span>
        </label>
        <span className="ml-auto font-mono text-[11px]">
          {selected ? "已选：" + selected : "拖拽旋转 · 方向键切换"}
        </span>
      </div>

      <p className="text-xs leading-relaxed text-neutral-500">
        五张渐变卡片围成一圈，正面朝向镜头；拖拽或方向键切换，选中卡片会转到最前面。
        卡片上的图形是程序化绘制的，字体已内嵌，不加载外部资源。
      </p>
    </div>
  );
}
