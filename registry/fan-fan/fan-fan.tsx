/**
 * 伞状触须扇形。
 *
 * 坐标约定：source / centerY / items[i].x / layoutFan 返回的 ys[i] 全部是**容器坐标**，
 * 即相对 .ff 根元素左上角，与滚动偏移无关。
 *
 * items[i] = {id, title, meta: [{label, en?, value, mutual?}], color, x?}
 *   x  可选，本条目的扇形列横向位置（容器坐标）。缺省取容器中线 W/2。
 *      这是每条独立的落点坐标，不是 source 的偏移量；父级负责把扇形列该在哪告诉组件。
 *
 * 动效约定：
 *   · 每帧 rAF 直接写 DOM（transform / d / cx,cy / opacity），不触发 React 重渲染。
 *   · 弹簧状态存 Map（按 item.id），选中变化只换每帧读取的 ref，不重建循环。
 *   · paused || reduced：脉冲 opacity=0，触须与卡片保持目标位（不缩回源点），无摇摆/抖动。
 *
 * HY-MODIFIED：
 *   1. JSX → TSX 并导出 FanItem / FanMeta / FanFanProps 等类型；
 *   2. 去掉 `import './fan.css'`——tsup 不处理 CSS，改由消费方显式引入 fan-fan.css；
 *   3. 脉动光点渐变的 id 用 useId() 加实例前缀，同页多个实例不再互相串色。
 */
import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type RefObject,
} from "react";
import { layoutFan, type FanLayout } from "./fanLayout";
import {
  SPRING,
  spring,
  bez,
  enterDelayMs,
  THREAD,
  PULSE,
  CARD,
  type EnterDelay,
  type SpringState,
} from "./fanParams";

export type FanMeta = {
  label: string;
  /** 英文释义，渲染为 `<em>` */
  en?: string;
  /** 渲染为 `<b>`；空串、null、undefined 时不渲染 */
  value?: string | number | null;
  /** true 时用 mutual 配色（金色） */
  mutual?: boolean;
  /** 列表 key；缺省时退化为下标 */
  key?: string | number;
};

export type FanItem = {
  /** 稳定键；缺省时退化为下标 */
  id: string | number;
  title: string;
  meta?: FanMeta[];
  /** 本条触须色 / 圆点色，写进 `--kc` */
  color?: string;
  /** 本条卡片的横向落点（容器坐标），缺省取容器中线 W/2 */
  x?: number;
};

export type FanGap = { min?: number; max?: number };
export type FanDimOpacity = { selected?: number; idle?: number };
export type FanSource = { x: number; y: number };

export type FanFanProps = {
  items?: FanItem[];
  /** 源点，容器坐标。所有触须的唯一起点；不传为 {x:0, y:0} */
  source?: FanSource;
  /** 扇形纵向中线，容器坐标；缺省 H/2 */
  centerY?: number;
  /** 容器高度 px；缺省取 ResizeObserver 量到的 clientHeight */
  height?: number;
  /** 条目间距上下限；缺省 {min:30, max:54} */
  gap?: FanGap;
  selectedId?: FanItem["id"] | null;
  onSelect?: (item: FanItem, index: number) => void;
  onHover?: (item: FanItem | null) => void;
  dimOpacity?: FanDimOpacity;
  /** 暂停摇摆与脉冲，卡片停在目标位（不缩回源点） */
  paused?: boolean;
  /** 显式指定减少动态效果；不传则自动监听 prefers-reduced-motion */
  reduced?: boolean;
  /** 入场逐条错开的延迟（毫秒） */
  enterDelay?: EnterDelay;
  /** 换一个值就重播入场计时 */
  enterKey?: unknown;
  className?: string;
  style?: CSSProperties;
};

const GAP_DEFAULT = { min: 30, max: 54 };
const metaKey = (m: FanMeta | null | undefined, j: number) => (m && m.key != null ? m.key : j);
const clamp = (v: number, lo: number, hi: number) => (v < lo ? lo : v > hi ? hi : v);
/** 一条条目的弹簧状态：x/y 走位、o 透明度。惰性初始化在源点、o=0，新条目因而从源点"长"出来 */
const sp = (x: number): SpringState => ({ x, v: 0 });

type ItemSprings = { x: SpringState; y: SpringState; o: SpringState };

export function FanFan({
  items = [],
  source,
  centerY,
  height,
  gap,
  selectedId = null,
  onSelect,
  onHover,
  dimOpacity,
  paused = false,
  reduced,
  enterDelay,
  enterKey,
  className = "",
  style,
}: FanFanProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const gradOut = `ff-pulse-out-${uid}`;
  const gradIn = `ff-pulse-in-${uid}`;

  const rootRef = useRef<HTMLDivElement | null>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [hoverId, setHoverId] = useState<FanItem["id"] | null>(null);

  // 容器尺寸：height 不传时取 clientHeight；为 0（首帧 / 隐藏）时等 ResizeObserver 修正
  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof ResizeObserver === "undefined") return undefined;
    const ro = new ResizeObserver((entries) => {
      const box = entries[0] && entries[0].contentRect;
      if (!box) return;
      const next = { w: box.width, h: box.height };
      setSize((prev) => (prev.w === next.w && prev.h === next.h ? prev : next));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // prefers-reduced-motion：reduced prop 优先，未传则持续监听
  const [osReduced, setOsReduced] = useState(false);
  useEffect(() => {
    if (reduced !== undefined || typeof window === "undefined" || !window.matchMedia) return undefined;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setOsReduced(mq.matches);
    sync();
    if (mq.addEventListener) mq.addEventListener("change", sync);
    else if (mq.addListener) mq.addListener(sync);
    return () => {
      if (mq.removeEventListener) mq.removeEventListener("change", sync);
      else if (mq.removeListener) mq.removeListener(sync);
    };
  }, [reduced]);
  const isReduced = reduced === undefined ? osReduced : !!reduced;

  const gapMin = gap && gap.min != null ? gap.min : GAP_DEFAULT.min;
  const gapMax = gap && gap.max != null ? gap.max : GAP_DEFAULT.max;
  const H = height != null ? height : size.h;
  const W = size.w;
  const cy = centerY != null ? centerY : H / 2;

  const layout: FanLayout = useMemo(
    () => layoutFan({ count: items.length, height: H, centerY: cy, gapMin, gapMax }),
    [items.length, H, cy, gapMin, gapMax],
  );

  const ox = source ? source.x : 0;
  const oy = source ? source.y : 0;
  // 扇形列的缺省横向位置：容器中线（没有 ResizeObserver 时 W=0，父级应当显式给 item.x）
  const colX = W / 2;
  // 触须透明度取 fanParams.THREAD；dimOpacity prop 可整体覆盖
  const dimSel = dimOpacity && dimOpacity.selected != null ? dimOpacity.selected : THREAD.dimOpacity;
  const dimIdle = dimOpacity && dimOpacity.idle != null ? dimOpacity.idle : THREAD.restOpacity;

  const innerHeight = layout.scroll ? layout.totalHeight : 0;

  // —— 逐帧读的"当前值"集合：循环只在挂载时建一次，靠这些 ref 取最新值 ——
  // 这样 selectedId / hoverId / paused 变化都不会重建动画循环
  const rootEl = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const threadRefs = useRef<(SVGPathElement | null)[]>([]);
  const pulseRefs = useRef<(SVGCircleElement | null)[][]>([]);
  const springs = useRef(new Map<FanItem["id"], ItemSprings>());
  const fanStart = useRef(0);
  const warnOnce = useRef(false);
  const live = useRef({
    ox: 0,
    oy: 0,
    items: [] as FanItem[],
    ys: [] as number[],
    colX: 0,
    selectedId: null as FanItem["id"] | null,
    hoverId: null as FanItem["id"] | null,
    paused: false,
    reduced: false,
    delay: undefined as EnterDelay | undefined,
    dimSel: 0,
    dimIdle: 0,
  });
  live.current = {
    ox,
    oy,
    items,
    ys: layout.ys,
    colX,
    selectedId,
    hoverId,
    paused: paused || isReduced,
    reduced: isReduced,
    delay: enterDelay,
    dimSel,
    dimIdle,
  };
  const hoverIdRef = useRef<FanItem["id"] | null>(hoverId);
  hoverIdRef.current = hoverId;

  // 入场计时：items 引用变化或 enterKey 变化时重置 fanStart
  useEffect(() => {
    fanStart.current = typeof performance !== "undefined" ? performance.now() : Date.now();
  }, [enterKey, items]);

  // 重播：enterKey 变化时把弹簧状态全部丢掉，让 tick 在下一帧重建（从 o=0、源点处重新长出）。
  // 只重置 fanStart 是不够的：弹簧已停在终位，仅把目标改回源点会"缩回去"而不是"重播入场"。
  // 单独依赖 enterKey（不含 items）：items 换引用不该重播，否则父组件每次新数组都会闪一次。
  // 首帧不触发：挂载时 springs 本来就是空的，跳过可避免与 tick 竞争。
  const replayMounted = useRef(false);
  useEffect(() => {
    if (!replayMounted.current) {
      replayMounted.current = true;
      return;
    }
    springs.current.clear();
    fanStart.current = typeof performance !== "undefined" ? performance.now() : Date.now();
  }, [enterKey]);

  // 移除的 id 及时清理，避免 Map 只增不减
  useEffect(() => {
    const S = springs.current;
    if (!S.size) return;
    // 与 tick 的取键完全一致：缺 id 的条目按下标兜底，否则它每轮 items 变化都被剪掉重建
    const keep = new Set(items.map((it, idx) => (it && it.id != null ? it.id : idx)));
    for (const key of Array.from(S.keys())) if (!keep.has(key)) S.delete(key);
  }, [items]);

  // 动画循环：只在挂载时建立一次
  useEffect(() => {
    if (typeof window === "undefined" || typeof requestAnimationFrame === "undefined") return undefined;
    let raf = 0;
    const clock = () => (typeof performance !== "undefined" && performance.now ? performance.now() : Date.now());
    let last = clock();
    let time = 0;

    const write = (el: HTMLElement | SVGElement | null | undefined, prop: "transform" | "opacity" | "strokeWidth", value: string) => {
      if (!el) return false;
      if ((el.style as unknown as Record<string, string>)[prop] === value) return true;
      (el.style as unknown as Record<string, string>)[prop] = value;
      return true;
    };

    const tick = (now: number) => {
      const root = rootEl.current;
      if (!root || !root.isConnected) return; // 卸载中：不再写样式
      const L = live.current;
      const list = L.items || [];
      // 同一帧重复或卡顿时：dt 夹在 [0, 1/30]
      const dt = Math.max(0, Math.min(1 / 30, (now - last) / 1000));
      last = Math.max(last, Number.isFinite(now) ? now : last);
      // 暂停时不推进时钟：摇摆 / 脉冲相位冻结，但弹簧仍收敛到目标位
      if (!L.paused) time += dt;
      const t = time;
      const S = springs.current;
      const srcX = L.ox;
      const srcY = L.oy;
      const colX2 = L.colX;
      const sel = L.selectedId;
      const hov = hoverIdRef.current;
      const hold = L.paused; // paused || reduced：保持目标位、无摇摆、脉冲熄灭
      const count = list.length;

      for (let i = 0; i < count; i++) {
        const n = list[i];
        if (!n) continue;
        const id = n.id != null ? n.id : i;
        let st = S.get(id);
        // 首帧就在 hold 下创建时，透明度直接以 1 起跳：否则它会从 0 弹簧爬升近 1 秒，
        // 而触须已是终态几何，卡片和触须对不上。正常入场仍从 0 长出。
        if (!st) {
          st = { x: sp(srcX), y: sp(srcY), o: sp(hold ? 1 : 0) };
          S.set(id, st);
        }
        // 触须一根一根依次长出（20 条约 1.8 秒），形成伞状开花的节奏
        const ready = hold || now - fanStart.current > enterDelayMs(i, count, L.delay);
        const tx = n.x != null ? n.x : colX2;
        const ty = L.ys[i] != null ? L.ys[i] : 0;
        const tyJit = ty + (hold ? 0 : Math.sin(t * CARD.jitterFreq + i * CARD.jitterPhase) * CARD.jitterAmp);
        // paused || reduced 时目标就是终位：卡片与触须停在目标位置，不缩回源点
        const x = spring(st.x, ready ? tx : srcX, dt, SPRING.x);
        const y = spring(st.y, ready ? tyJit : srcY, dt, SPRING.y);
        // paused：目标位=终位，透明度也直接给 1（不保留入场中间值，也不会缩回 0）
        const o = spring(st.o, hold ? 1 : ready ? 1 : 0, dt, SPRING.o);
        const oc = clamp(o, 0, 1);

        write(cardRefs.current[i], "transform", "translate3d(" + x + "px," + (y + CARD.yOffset) + "px,0)");
        write(cardRefs.current[i], "opacity", String(oc));

        const p = threadRefs.current[i];
        if (!p) continue;
        const dx = x - srcX;
        const sway = hold ? 0 : Math.sin(t * THREAD.swayFreq + i * THREAD.swayPhase) * THREAD.swayAmp;
        const c1x = srcX + dx * THREAD.c1At;
        const c1y = srcY + sway;
        const c2x = x - dx * THREAD.c2Back;
        const c2y = y - sway * THREAD.swayHalf;
        p.setAttribute("d", "M" + srcX + "," + srcY + " C" + c1x + "," + c1y + " " + c2x + "," + c2y + " " + x + "," + y);

        const on = sel != null && sel === n.id;
        const isHover = hov != null && hov === n.id;
        // 变暗优先级：悬停 > 选中。被 hover 的那条无论选中与否都回到全亮
        const opacity = isHover ? 1 : sel != null ? (on ? 1 : L.dimSel) : L.dimIdle;
        write(p, "opacity", String(oc * opacity));
        // 线宽：选中项加粗；hover 不改变线宽
        write(p, "strokeWidth", on ? String(THREAD.strokeWidthOn) : String(THREAD.strokeWidth));

        const pulses = pulseRefs.current[i] || [];
        for (let k = 0; k < pulses.length; k++) {
          const c = pulses[k];
          if (!c) continue;
          let u = (t * PULSE.speed[k < PULSE.speed.length ? k : PULSE.speed.length - 1] + i * PULSE.threadPhase + k * PULSE.pulsePhase) % 1;
          if (k) u = 1 - u;
          c.setAttribute("cx", String(bez(srcX, c1x, c2x, x, u)));
          c.setAttribute("cy", String(bez(srcY, c1y, c2y, y, u)));
          const pulseOp = hold ? 0 : oc * Math.sin(u * Math.PI) * (sel != null && !on && !isHover ? PULSE.dimOpacity : PULSE.restOpacity);
          write(c, "opacity", String(pulseOp));
        }
      }
    };

    // 每帧先排好下一帧再执行：某一帧出错也不会让扇形停住
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      try {
        tick(now);
      } catch (err) {
        if (!warnOnce.current) {
          warnOnce.current = true;
          console.warn("[FanFan] frame error", err);
        }
      }
    };
    raf = requestAnimationFrame(frame);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    };
  }, []);

  // resize 兜底：ResizeObserver 不可用时仍能拿到尺寸
  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    const sync = () => {
      const el = rootRef.current;
      if (!el) return;
      if (height == null) {
        const h = el.clientHeight;
        setSize((prev) => (prev.h === h ? prev : { w: prev.w, h }));
      }
      const w = el.clientWidth;
      setSize((prev) => (prev.w === w ? prev : { w, h: prev.h }));
    };
    sync();
    window.addEventListener("resize", sync);
    return () => window.removeEventListener("resize", sync);
  }, [height]);

  // 数值型令牌统一由 JS 从 fanParams 注入，CSS 只留缺省兜底，避免两处各写一份
  const rootStyle: CSSProperties & Record<string, string | number | undefined> = {
    width: "100%",
    height: height != null ? height + "px" : undefined,
    "--ff-thread-width": THREAD.strokeWidth,
    "--ff-thread-width-on": THREAD.strokeWidthOn,
    ...style,
  };
  const innerStyle = innerHeight > 0 ? { height: innerHeight + "px" } : undefined;

  // 首帧（动画未接管前）的保守位置：源点、透明。
  // opacity 必须在这里就写死 0：否则硬刷新时会看到"所有卡片叠在源点、入场 keyframes 正在播放"的一两帧。
  const restingX = ox;
  const restingY = oy;
  const restingOpacity = 0;

  return (
    <div
      ref={(node) => {
        rootRef.current = node as HTMLDivElement | null;
        rootEl.current = node as HTMLDivElement | null;
      }}
      className={"ff" + (layout.scroll ? " ff-scroll" : "") + (className ? " " + className : "")}
      style={rootStyle}
      data-reduced={isReduced ? "true" : undefined}
      data-paused={paused ? "true" : undefined}
    >
      <div className="ff-inner" style={innerStyle}>
        <svg className="ff-threads" width={W || undefined} height={innerHeight || undefined} aria-hidden="true">
          <defs>
            <radialGradient id={gradOut}>
              <stop offset="0" stopColor="var(--ff-pulse-out-0)" />
              {/* HY-MODIFIED：原 .4，亮核太窄导致光点看着更小。推到 .6 让核心更实 */}
              <stop offset=".6" stopColor="var(--ff-pulse-out-1)" />
              <stop offset="1" stopColor="var(--ff-pulse-out-1)" stopOpacity="0" />
            </radialGradient>
            <radialGradient id={gradIn}>
              <stop offset="0" stopColor="var(--ff-pulse-in-0)" />
              <stop offset=".6" stopColor="var(--ff-pulse-in-1)" />
              <stop offset="1" stopColor="var(--ff-pulse-in-1)" stopOpacity="0" />
            </radialGradient>
          </defs>
          {items.map((item, i) => {
            // 触须端点 x 与卡片落点 x 必须是同一个值，否则线不落在点上
            const x = item.x != null ? item.x : colX;
            const y = layout.ys[i] != null ? layout.ys[i] : 0;
            const dx = x - ox;
            const active = selectedId != null && selectedId === item.id;
            return (
              <g key={item.id} style={{ color: item.color }}>
                <path
                  ref={(node) => {
                    threadRefs.current[i] = node;
                  }}
                  className={"ff-thread" + (active ? " ff-on" : "")}
                  d={
                    "M" + ox + "," + oy + " C" + (ox + dx * THREAD.c1At) + "," + oy + " " + (x - dx * THREAD.c2Back) + "," + y + " " + x + "," + y
                  }
                  style={{ opacity: selectedId != null ? (active ? 1 : dimSel) : dimIdle }}
                />
                {/* cx/cy 先摆在源点；挂载后由循环接管 */}
                <circle
                  ref={(node) => {
                    (pulseRefs.current[i] || (pulseRefs.current[i] = []))[0] = node;
                  }}
                  className="ff-pulse"
                  r={PULSE.radius[0]}
                  cx={ox}
                  cy={oy}
                  fill={`url(#${gradOut})`}
                />
                <circle
                  ref={(node) => {
                    (pulseRefs.current[i] || (pulseRefs.current[i] = []))[1] = node;
                  }}
                  className="ff-pulse"
                  r={PULSE.radius[1]}
                  cx={ox}
                  cy={oy}
                  fill={`url(#${gradIn})`}
                />
              </g>
            );
          })}
        </svg>
        {items.map((item, i) => {
          const meta: FanMeta[] = Array.isArray(item.meta) ? item.meta : [];
          const active = selectedId != null && selectedId === item.id;
          return (
            <button
              key={item.id}
              ref={(node) => {
                cardRefs.current[i] = node;
              }}
              type="button"
              className={"ff-item" + (active ? " ff-active" : "")}
              style={
                {
                  "--kc": item.color,
                  "--ff-x": restingX + "px",
                  "--ff-y": restingY + "px",
                  "--ff-yoff": CARD.yOffset + "px",
                  opacity: restingOpacity,
                } as CSSProperties
              }
              onClick={() => onSelect && onSelect(item, i)}
              onPointerEnter={() => {
                setHoverId(item.id);
                onHover && onHover(item);
              }}
              onPointerLeave={() => {
                setHoverId(null);
                onHover && onHover(null);
              }}
              aria-label={item.title ? "打开 " + item.title + " 的分析 / Open analysis for " + item.title : undefined}
              aria-current={active ? "true" : undefined}
              data-hover={hoverId === item.id ? "true" : undefined}
            >
              <span className="ff-dot" />
              <span className="ff-body">
                <span className="ff-title">{item.title}</span>
                {meta.length > 0 && (
                  <span className="ff-meta">
                    {meta.map((m, j) => (
                      <span key={metaKey(m, j)} className={m && m.mutual ? "ff-mutual" : undefined}>
                        {m && m.label}
                        {m && m.en && <em>{m.en}</em>}
                        {m && m.value !== "" && m.value != null && <b>{m.value}</b>}
                      </span>
                    ))}
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** 桶文件导出：布局纯函数供调用方脱离组件单独算几何 */
export { layoutFan } from "./fanLayout";
export type { FanLayout, LayoutFanOptions } from "./fanLayout";
export { enterDelayMs, SPRING, THREAD, PULSE, CARD } from "./fanParams";
export type { EnterDelay } from "./fanParams";
