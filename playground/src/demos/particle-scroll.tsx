import { ParticleScroll } from "@registry/particle-scroll/particle-scroll";

const PARAGRAPHS = [
  "Sand grains stack one row at a time as you scroll. Each row waits its turn before it condenses into type, so the page assembles like a tide line moving up the beach.",
  "The formation line sits two thirds down the viewport. Anything that has crossed it is solid page; anything still below is dust that leans down and drifts.",
  "Scroll back up and the page dissolves again — the grains lift off the grid, take a sideways arc, and settle into a cloud that breathes while it waits.",
];

export function ParticleScrollDemo() {
  return (
    <div className="flex w-full flex-col items-center gap-4 px-4 py-8">
      <div className="h-[560px] w-full max-w-[860px] overflow-hidden rounded-2xl border border-neutral-200 dark:border-neutral-800">
        <ParticleScroll
          className="h-full w-full bg-neutral-50 dark:bg-neutral-950"
          density={2}
          spread={220}
          swirl={60}
        >
          <article className="mx-auto flex max-w-[620px] flex-col gap-7 px-8 py-10">
            <header className="flex flex-col gap-3">
              <span className="text-[11px] font-medium tracking-[0.18em] text-neutral-500 uppercase">
                Particle scroll
              </span>
              <h2 className="text-3xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">
                滚动时，内容从沙里长出来。
              </h2>
              <p className="text-sm leading-relaxed text-neutral-500">
                往下滚，文字会被拆成一颗颗沙粒；滚到形成线以上，它们再一颗颗落回原位，聚成可读的段落。
              </p>
            </header>
            {PARAGRAPHS.map((text, i) => (
              <p key={i} className="text-[15px] leading-[1.75] text-neutral-700 dark:text-neutral-300">
                {text}
              </p>
            ))}
            {PARAGRAPHS.map((text, i) => (
              <p key={`b${i}`} className="text-[15px] leading-[1.75] text-neutral-700 dark:text-neutral-300">
                {text}
              </p>
            ))}
            <footer className="pt-4 text-xs text-neutral-400">
              继续往下滚 — 每一段都会重新凝结一次。
            </footer>
          </article>
        </ParticleScroll>
      </div>
      <p className="max-w-xl text-center text-xs text-neutral-500">
        用 WebGL2 把每行文字切成沙粒再聚合回去。浏览器不支持 HTML-in-Canvas 时自动退化成普通可滚动内容，不会崩。
      </p>
    </div>
  );
}
