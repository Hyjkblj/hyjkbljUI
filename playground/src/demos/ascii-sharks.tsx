import { AsciiSharks } from "@registry/ascii-sharks/AsciiSharks";

export function AsciiSharksDemo() {
  return (
    <div className="flex w-full flex-col items-center gap-4 px-4 py-8">
      <div className="h-[880px] w-full max-w-[972px] overflow-hidden rounded-2xl border border-neutral-200 dark:border-neutral-800">
        <AsciiSharks
          height={880}
          onSubmit={(msg) => console.log("submit", msg)}
        />
      </div>
      <p className="max-w-xl text-center text-xs text-neutral-500">
        八种鲨鱼在字符网格里俯视游动，追着成群的小鱼。鼠标移过水面鱼会躲，点一下惊散全场。
        Space 暂停、R 重置、方向键移动虚拟指针、Enter 打水波。
      </p>
    </div>
  );
}
