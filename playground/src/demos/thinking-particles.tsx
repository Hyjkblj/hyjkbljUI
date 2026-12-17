import { ThinkingParticles } from "@registry/thinking-particles/ThinkingParticles";

export function ThinkingParticlesDemo() {
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-4 px-6 py-10">
      <div className="overflow-hidden rounded-2xl border border-neutral-200 dark:border-neutral-800">
        <ThinkingParticles options={{ height: 810 }} />
      </div>
      <p className="text-xs leading-relaxed text-neutral-500">
        「Find a birthday gift for my brother.」下面是一段完整的思考过程：Canvas
        粒子依次形变成放大镜、方块、砖墙、机械臂和礼物，右侧逐步列出思考步骤与计时。
        拖拽画布或用方向键可以旋转视角，右上角按钮可以复制问题、暂停思考。
        组件内置了全部演示内容，options 只有 height 与 reducedMotion。
      </p>
    </div>
  );
}
