import { useState } from "react";
import { HangingArtGallery } from "@registry/hanging-art-gallery/HangingArtGallery";

const ARTISTS = ["达·芬奇", "维米尔", "葛饰北斋", "梵高", "克里姆特"];

export function HangingArtGalleryDemo() {
  const [active, setActive] = useState(2);

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-4 px-6 py-10">
      <div className="overflow-hidden rounded-2xl border border-neutral-200 dark:border-neutral-800">
        <HangingArtGallery options={{ height: 640, active: 2, onActiveChange: setActive }} />
      </div>

      <div className="flex flex-wrap items-center gap-3 text-xs text-neutral-600 dark:text-neutral-400">
        <span className="font-mono text-[11px]">
          {ARTISTS[active]} · {active + 1} / 5
        </span>
        <span className="ml-auto">点击作品、方向键或底部按钮切换</span>
      </div>

      <p className="text-xs leading-relaxed text-neutral-500">
        五幅名画用钢缆吊在横杆上，镜头停在选中作品前；切换时镜头沿横杆飞到新作品。
        WebGL 实时渲染，画面跑在 Shadow DOM 里。
      </p>
    </div>
  );
}
