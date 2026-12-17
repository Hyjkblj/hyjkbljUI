// 条目在容器坐标下的目标 y。ys 为绝对 y；centerY 缺省由调用方给容器中线。
// 不变量：height>0 时 scroll === (totalHeight > height)；height<=0 时总按 gapMax 且 scroll=false。

export type LayoutFanOptions = {
  count: number;
  height: number;
  centerY: number;
  gapMin?: number;
  gapMax?: number;
};

export type FanLayout = {
  /** 每根触须端点的绝对 y（容器坐标），不是相对 centerY 的偏移 */
  ys: number[];
  gap: number;
  scroll: boolean;
  totalHeight: number;
};

export function layoutFan({ count, height, centerY, gapMin = 30, gapMax = 54 }: LayoutFanOptions): FanLayout {
  if (!count || count < 1) return { ys: [], gap: 0, scroll: false, totalHeight: 0 };
  if (count === 1) return { ys: [centerY], gap: 0, scroll: false, totalHeight: 0 };
  const full = (count - 1) * gapMax;
  // 高度未知（首帧、隐藏容器、SSR）：按 gapMax 布、不置 scroll，等 ResizeObserver 给出真实高度再重算
  if (!(height > 0)) {
    const y0 = centerY - full / 2;
    return { ys: Array.from({ length: count }, (_, i) => y0 + i * gapMax), gap: gapMax, scroll: false, totalHeight: full };
  }
  const h = height;
  if (full <= h) {
    const y0 = centerY - full / 2;
    return { ys: Array.from({ length: count }, (_, i) => y0 + i * gapMax), gap: gapMax, scroll: false, totalHeight: full };
  }
  const gap = Math.max(gapMin, h / (count - 1));
  if (gap > gapMin) {
    const span = gap * (count - 1);
    const y0 = centerY - span / 2;
    return { ys: Array.from({ length: count }, (_, i) => y0 + i * gap), gap, scroll: false, totalHeight: span };
  }
  const totalHeight = gapMin * (count - 1);
  const y0 = centerY - h / 2;
  return { ys: Array.from({ length: count }, (_, i) => y0 + i * gapMin), gap: gapMin, scroll: true, totalHeight };
}
