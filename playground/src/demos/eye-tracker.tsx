import { EyeTracker } from "@registry/eye-tracker/eye-tracker";

const SHAPES = ["Cube", "Ball", "Pill", "Hexagon", "Hex flat"] as const;
const EYES = ["Slant", "Dots", "Squares"] as const;

export function EyeTrackerDemo() {
  return (
    <div className="flex w-full flex-col items-center gap-10 px-6 py-16">
      <div className="flex flex-wrap items-end justify-center gap-10">
        <div className="flex flex-col items-center gap-3">
          <EyeTracker size={140} shape="Cube" eyes="Slant" />
          <span className="text-[11px] text-neutral-500">Cube · Slant</span>
        </div>
        <div className="flex flex-col items-center gap-3">
          <EyeTracker size={140} shape="Ball" eyes="Dots" />
          <span className="text-[11px] text-neutral-500">Ball · Dots</span>
        </div>
        <div className="flex flex-col items-center gap-3">
          <EyeTracker size={140} shape="Pill" eyes="Squares" />
          <span className="text-[11px] text-neutral-500">Pill · Squares</span>
        </div>
        <div className="flex flex-col items-center gap-3">
          <EyeTracker size={140} shape="Hexagon" eyes="Slant" idle />
          <span className="text-[11px] text-neutral-500">Hexagon · idle 标记</span>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-8">
        {SHAPES.map((shape) => (
          <EyeTracker key={shape} size={72} shape={shape} eyes="Slant" />
        ))}
        {EYES.map((eyes) => (
          <EyeTracker key={eyes} size={72} shape="Circle" eyes={eyes} />
        ))}
      </div>

      <p className="max-w-xl text-center text-xs text-neutral-500">
        眼睛是球面上的点，不是贴在前面的两块：转头时靠边的那只会缩小、变窄，
        另一只摆得更开——这种透视缩短才是它看起来是个球的原因。
        把光标移进来它会看你，点它会说话。
      </p>
    </div>
  );
}
