import { DeadwaxVinylShelf } from "@registry/deadwax-vinyl-shelf/deadwax-vinyl-shelf";

/**
 * 演示页：一个整页场景。
 *
 * 组件自带 Shadow DOM 隔离与自身缩放，高度由 options.height 控制，
 * 外面不用给高度也不需要引任何 CSS。
 */
export function DeadwaxVinylShelfDemo() {
  return (
    <div className="px-6 py-10 lg:px-12">
      <div className="overflow-hidden rounded-2xl border border-neutral-200 dark:border-neutral-800">
        <DeadwaxVinylShelf options={{ height: 720 }} />
      </div>
      <p className="mt-3 max-w-2xl text-[11.5px] leading-relaxed text-neutral-500">
        交互：点唱片脊抽出唱片 · 顶部 Shelf / Pile 切换视图 · 点唱片盘切唱针 · 横向拖动或滚轮浏览 ·
        键盘 <code className="font-mono">← →</code> 切换、<code className="font-mono">V</code> 换视图、<code className="font-mono">Space</code> 切唱针。
      </p>
    </div>
  );
}
