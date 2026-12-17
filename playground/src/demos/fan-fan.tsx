import { useCallback, useMemo, useState } from "react";
import { FanFan, type FanItem } from "@registry/fan-fan/fan-fan";
// 相对路径 + 显式 .css：走 Vite 的 CSS 处理管线。
// 不能用 `@registry/fan-fan/fan-fan.css`——带扩展名的裸导入会被当成裸模块 id 拒绝；
// 也不能省掉 .css——无扩展名会按 resolve.extensions 先命中 .tsx，静默解析到组件而非样式。
import "../../../registry/fan-fan/fan-fan.css";

/**
 * 演示页：两组扇形，每组各一个 <FanFan> 实例。
 *
 * 布局刻意拆成"两列各一个实例"，而不是"一个实例塞 30 条再靠 item.x 分列"：
 * 组件用自己的 items.length 算纵向布局，30 条塞一个实例会掉进滚动分支（见 README 第 7 节）。
 */

const STAGE_H = 620;
const COL_X = [0, 430];
const STAGE_W = COL_X[1] + 400;
// 每列 8 条：8 * gapMax(54) = 378 <= 620，不会进滚动分支。
// 中线至少 15 + 378/2 = 204，取 300 让上下都留白。
const COL_CENTER_Y = 300;
// 源点三档纵向位置：组件只认 source.y，这里把"伞柄在上 / 中 / 下"落成三个具体像素。
// 卡片跨度 = (8-1)*54 = 378，以 300 为中轴 → 卡片分布在 111..489。
//   上：90  —— 在最高一张卡片(111)之上 21px，触须自顶落下
//   中：300 —— 与中线重合，触须上下对称发散，最像"伞"
//   下：510 —— 在最低一张卡片(489)之下 21px，触须自底托起
const PLACEMENTS = {
  top: { label: "上", y: 90 },
  middle: { label: "中", y: COL_CENTER_Y },
  bottom: { label: "下", y: 510 },
} as const;
type Placement = keyof typeof PLACEMENTS;
const GAP = { min: 30, max: 54 };
const PER_COL = 8;

type Nano = { title: string; meta: FanItem["meta"]; color?: string };

const NODES: Nano[] = [
  {
    title: "作品库 / 三分鐘做好你的第一个知识库",
    color: "#ecd9a6",
    meta: [
      { label: "双列", en: "mutual", value: "", mutual: true },
      { label: "作品", en: "work", value: "12" },
      { label: "阅读", en: "views", value: "1.2k" },
    ],
  },
  {
    title: "卡片标记的三种写法",
    color: "#ace0cf",
    meta: [
      { label: "方法", en: "method", value: "4" },
      { label: "选题", en: "idea", value: "8" },
    ],
  },
  {
    title: "收藏夹为什么越收越乱",
    color: "#c3bcf2",
    meta: [
      { label: "双列", en: "mutual", value: "", mutual: true },
      { label: "链接", en: "links", value: "7" },
    ],
  },
  { title: "每周复盘只问三个问题", color: "#e8c48c", meta: [{ label: "复盘", en: "review", value: "" }] },
  {
    title: "一条资料的完整旅程：从剪藏到复用",
    color: "#acd6e8",
    meta: [
      { label: "双列", en: "mutual", value: "", mutual: true },
      { label: "模板", en: "template", value: "v3" },
    ],
  },
  { title: "选题池 · 待写", color: "#c0b8ef", meta: [{ label: "待写", en: "todo", value: "9" }, { label: "高", en: "high", value: "" }] },
  { title: "这是一个被故意写得非常非常长的标题，用来验证省略号截断", color: "#e4e6e8", meta: [{ label: "注", en: "note", value: "" }] },
  { title: "没有 meta 的一条", color: "#98a6a1", meta: [] },
  {
    title: "知识网络里的孤立节点",
    color: "#a9dccb",
    meta: [{ label: "节点", en: "node", value: "1" }],
  },
  {
    title: "复盘模板 v3",
    color: "#a9d3e4",
    meta: [
      { label: "双列", en: "mutual", value: "", mutual: true },
      { label: "模板", en: "template", value: "" },
    ],
  },
  { title: "把草稿读出声会发现什么问题", color: "#ecc98f", meta: [{ label: "草稿", en: "draft", value: "8" }] },
  { title: "引用与转述的分界线", color: "#d9b6c1", meta: [{ label: "引用", en: "quote", value: "11" }] },
  { title: "AI 与手写笔记的边界", color: "#c9d6e0", meta: [{ label: "概念", en: "concept", value: "" }, { label: "双列", en: "mutual", value: "", mutual: true }] },
  { title: "把评论区当成选题池", color: "#b8c4e8", meta: [{ label: "灵感", en: "idea", value: "5" }] },
  { title: "为什么收藏不等于学会", color: "#a9dccb", meta: [{ label: "反思", en: "reflect", value: "" }] },
  { title: "空 meta 的第三条", color: "#98a6a1", meta: [] },
];

const ITEMS: FanItem[] = NODES.map((n, i) => ({ id: `n-${String(i + 1).padStart(2, "0")}`, title: n.title, meta: n.meta, color: n.color }));

const COLUMNS = [ITEMS.slice(0, PER_COL), ITEMS.slice(PER_COL)];

type Picked = { id: FanItem["id"]; title: string; index: number; column: number };

function Btn({ on, active, children, disabled }: { on?: () => void; active?: boolean; children: string; disabled?: boolean }) {
  return (
    <button
      type="button"
      onClick={on}
      disabled={disabled}
      aria-pressed={active}
      className={
        "h-8 rounded-full border px-3.5 text-[12.5px] whitespace-nowrap transition-colors disabled:cursor-not-allowed disabled:opacity-40 " +
        (active
          ? "border-amber-300/60 bg-amber-300/10 text-amber-300"
          : "border-neutral-300 text-neutral-700 hover:bg-neutral-100 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800")
      }
    >
      {children}
    </button>
  );
}

export function FanFanDemo() {
  const [paused, setPaused] = useState(false);
  const [enterKey, setEnterKey] = useState(0);
  const [selectedId, setSelectedId] = useState<FanItem["id"] | null>(null);
  const [hovered, setHovered] = useState<FanItem["id"] | null>(null);
  const [picked, setPicked] = useState<Picked | null>(null);
  // undefined = 交给组件自己听 prefers-reduced-motion；点了按钮才变成显式布尔值
  const [reduced, setReduced] = useState<boolean | undefined>(undefined);
  const [placement, setPlacement] = useState<Placement>("top");
  const SOURCE_Y = PLACEMENTS[placement].y;

  const onSelect = useCallback((item: FanItem, index: number, column: number) => {
    setSelectedId(item.id);
    setPicked({ id: item.id, title: item.title, index, column });
  }, []);

  const onHover = useCallback((item: FanItem | null) => setHovered(item ? item.id : null), []);

  // 点空白取消选中：只认落在包裹层自身的点击（拖滚动条 / 拖选文字不算）
  const clear = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget) return;
    setSelectedId(null);
    setPicked(null);
  }, []);

  const total = useMemo(() => COLUMNS.reduce((n, c) => n + c.length, 0), []);

  return (
    <div className="px-6 py-10 lg:px-12">
      {/* 控制条 */}
      <div className="flex flex-wrap items-center gap-2">
        <Btn on={() => setPaused((v) => !v)} active={paused}>
          {paused ? "▶ 继续" : "⏸ 暂停"}
        </Btn>
        <Btn on={() => setEnterKey((k) => k + 1)}>↺ 重播入场</Btn>
        <Btn on={() => setReduced(reduced === true ? undefined : true)} active={reduced === true}>
          减少动态效果
        </Btn>
        <Btn on={() => { setSelectedId(null); setPicked(null); }} disabled={selectedId == null}>
          清除选中
        </Btn>
        <span className="ml-2 text-[11px] tracking-wider text-neutral-500 uppercase">source.y</span>
        {(Object.keys(PLACEMENTS) as Placement[]).map((p) => (
          <Btn key={p} on={() => setPlacement(p)} active={placement === p}>
            {PLACEMENTS[p].label}
          </Btn>
        ))}
        <span className="text-[12px] text-neutral-500">
          {total} 条 · {COLUMNS.length} 个实例 · source.y = {SOURCE_Y} · 点卡片选中，点空白清除
        </span>
        {/* 状态徽标：paused / reduced 在组件里只表现成"静止"，肉眼几乎看不出来，
            这里把当前生效的状态明确写出来，避免"点了没反应"的错觉 */}
        {(paused || reduced === true) && (
          <span className="rounded-full border border-amber-300/50 bg-amber-300/10 px-2.5 py-1 text-[11.5px] text-amber-600 dark:text-amber-300">
            {paused && "已暂停"}
            {paused && reduced === true && " · "}
            {reduced === true && "减少动态效果"}
          </span>
        )}
      </div>

      {/* 回读区 */}
      <div className="mt-4 rounded-xl border border-neutral-200 px-4 py-3 text-[12px] dark:border-neutral-800">
        {picked ? (
          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <span className="text-amber-600 dark:text-amber-400">onSelect</span>
            <code className="font-mono">id = {JSON.stringify(picked.id)}</code>
            <span className="text-neutral-400">·</span>
            <code className="font-mono">index = {picked.index}</code>
            <span className="text-neutral-400">·</span>
            <code className="font-mono">column = {picked.column}</code>
            <span className="mt-1 w-full truncate text-neutral-600 dark:text-neutral-400">{picked.title}</span>
          </div>
        ) : (
          <span className="text-neutral-500">还没有点过条目。点任意卡片试试。</span>
        )}
        <div className="mt-2 flex flex-wrap gap-x-4 text-[11px] text-neutral-500">
          <span>selectedId = <code className="font-mono">{selectedId == null ? "null" : JSON.stringify(selectedId)}</code></span>
          <span>hover = <code className="font-mono">{hovered == null ? "null" : JSON.stringify(hovered)}</code></span>
        </div>
      </div>

      {/* 舞台 */}
      <div
        onClick={clear}
        className="relative mt-4 max-w-full overflow-auto rounded-2xl border border-neutral-200 bg-neutral-950 dark:border-neutral-800"
      >
        {/* 暂停罩：给"已暂停"一个一眼可见的视觉，否则只停摇摆/抖动基本看不出来 */}
        {paused && (
          <div className="pointer-events-none sticky top-0 right-0 z-20 flex justify-center pt-4" style={{ marginBottom: "-3.5rem" }}>
            <span className="rounded-full bg-black/55 px-3 py-1 text-[11.5px] tracking-wide text-white/85 backdrop-blur-sm">
              ⏸ 已暂停 · 光点熄灭，摇摆停止
            </span>
          </div>
        )}
        <div className={`relative transition-opacity duration-300 ${paused ? "opacity-60" : "opacity-100"}`} style={{ width: STAGE_W, height: STAGE_H }}>
          {COLUMNS.map((col, c) => (
            <div key={c} className="absolute top-0 bottom-0" style={{ left: COL_X[c], width: STAGE_W - COL_X[c] }}>
              {/* 源点标记，压在触须起点上 */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute z-10 -ml-[5px] -mt-[5px] size-[10px] rounded-full bg-[#fffaf0] shadow-[0_0_0_4px_rgba(236,211,158,.16),0_0_22px_rgba(236,211,158,.55)]"
                style={{ left: 0, top: SOURCE_Y }}
              />
              <FanFan
                items={col}
                source={{ x: 0, y: SOURCE_Y }}
                centerY={COL_CENTER_Y}
                height={STAGE_H}
                gap={GAP}
                selectedId={selectedId}
                onSelect={(item, index) => onSelect(item, index, c)}
                onHover={onHover}
                paused={paused}
                enterKey={enterKey}
                {...(reduced !== undefined ? { reduced } : {})}
              />
            </div>
          ))}
        </div>
      </div>

      <p className="mt-3 max-w-2xl text-[11.5px] leading-relaxed text-neutral-500">
        坐标全部相对 <code className="font-mono">.ff</code> 容器左上角：<code className="font-mono">source</code> 是触须起点，
        <code className="font-mono">centerY</code> 是扇形中线，<code className="font-mono">layoutFan</code> 返回的 <code className="font-mono">ys</code> 是触须端点，
        卡片自身再由组件上移 15px——调用方不要自己减。
      </p>
    </div>
  );
}
