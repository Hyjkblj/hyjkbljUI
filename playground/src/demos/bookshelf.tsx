import { useState } from "react";
import { Bookshelf, type BookshelfBook } from "@registry/bookshelf/bookshelf";

const BOOKS: BookshelfBook[] = [
  { id: "walden", title: "Walden", author: "Henry David Thoreau", color: "#5b6248", thickness: 38 },
  { id: "meditations", title: "Meditations", author: "Marcus Aurelius", color: "#2f3a4a", thickness: 34 },
  { id: "art-of-war", title: "The Art of War", author: "Sun Tzu", color: "#b5452f", thickness: 28 },
  { id: "middlemarch", title: "Middlemarch", author: "George Eliot", color: "#e3d7b8", thickness: 52 },
  { id: "moby-dick", title: "Moby-Dick", author: "Herman Melville", color: "#1f4e79", thickness: 48 },
  { id: "frankenstein", title: "Frankenstein", author: "Mary Shelley", color: "#3b3b3b", thickness: 36 },
  { id: "the-prince", title: "The Prince", author: "Niccolò Machiavelli", color: "#d9a93f", thickness: 30 },
  { id: "leaves-of-grass", title: "Leaves of Grass", author: "Walt Whitman", color: "#3f6b4f", thickness: 42 },
  { id: "on-liberty", title: "On Liberty", author: "John Stuart Mill", color: "#8a8174", thickness: 32 },
  { id: "the-odyssey", title: "The Odyssey", author: "Homer", color: "#7a3b2e", thickness: 46 },
];

export function BookshelfDemo() {
  const [sound, setSound] = useState(true);

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col items-center gap-4 px-6 py-10">
      <div className="w-full overflow-hidden rounded-2xl border border-neutral-200 dark:border-neutral-800">
        <Bookshelf books={BOOKS} defaultValue="middlemarch" sound={sound} className="w-full" />
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3 text-xs text-neutral-600 dark:text-neutral-400">
        <button
          type="button"
          onClick={() => setSound((v) => !v)}
          aria-pressed={sound}
          className="rounded-full border border-neutral-300 px-3 py-1 transition hover:border-neutral-500 dark:border-neutral-700"
        >
          声音：{sound ? "开" : "关"}
        </button>
        <span>点击书脊抽出，方向键浏览，Esc 放回</span>
      </div>
      <p className="max-w-md text-center text-xs leading-relaxed text-neutral-500">
        一排书脊立在书架上，点一本会抽出来并 3D 翻到封面，旁边的书自动让位；方向键在书之间移动，
        Esc 放回。鼠标悬停时书脊会微微探出、封面会朝光标倾斜；减弱动态下翻转变淡入。
      </p>
    </div>
  );
}
