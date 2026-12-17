import { useState } from "react";
import { AlbumCoverTunnel } from "@registry/album-cover-tunnel/AlbumCoverTunnel";

export function AlbumCoverTunnelDemo() {
  const [selected, setSelected] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  const [theme, setTheme] = useState<"dark" | "light">("dark");

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-4 px-6 py-10">
      <div className="overflow-hidden rounded-2xl border border-neutral-200 dark:border-neutral-800">
        <AlbumCoverTunnel
          options={{
            height: 675,
            paused,
            theme,
            onSelect: (index) => setSelected(index),
          }}
        />
      </div>

      <div className="flex flex-wrap items-center gap-3 text-xs text-neutral-600 dark:text-neutral-400">
        <button
          type="button"
          onClick={() => setPaused((v) => !v)}
          aria-pressed={paused}
          className="rounded-full border border-neutral-300 px-3 py-1 transition hover:border-neutral-500 dark:border-neutral-700"
        >
          {paused ? "继续" : "暂停"}
        </button>
        <button
          type="button"
          onClick={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
          className="rounded-full border border-neutral-300 px-3 py-1 transition hover:border-neutral-500 dark:border-neutral-700"
        >
          主题：{theme === "dark" ? "深色" : "浅色"}
        </button>
        <span className="ml-auto font-mono text-[11px]">
          {selected === null ? "滚轮 / 上下拖动穿行 · 悬停吸起 · 点击飞入中央" : "已选封面 #" + (selected + 1)}
        </span>
      </div>

      <p className="text-xs leading-relaxed text-neutral-500">
        封套一层层排满隧道，相机沿轴线向前穿行；悬停会把封套吸起来，点击会把它飞到中央。
        方向键切换相邻封面，空格暂停。内置 55 张封面（base64 内嵌），也可以传
        <code className="mx-1 font-mono">images</code>
        换成自己的图片地址。
      </p>
    </div>
  );
}
