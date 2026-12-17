// 扇形动效参数表：数值提取自 MoyinBot neural-creator-dashboard 改造前的 src/neural/Home.jsx，这里的值就是当时的观感。
// 改这里等于改所有 FanFan 实例的观感。

/** 弹簧刚度：x/y 走位用 70，透明度用 50 */
export const SPRING = { x: 70, y: 70, o: 50 } as const;

/** 三段贝塞尔求值 */
export const bez = (p0: number, p1: number, p2: number, p3: number, u: number): number => {
  const m = 1 - u;
  return m * m * m * p0 + 3 * m * m * u * p1 + 3 * m * u * u * p2 + u * u * u * p3;
};

export type SpringState = { x: number; v: number };

/**
 * 阻尼弹簧积分一步。
 * 默认 k 保持 62（历史默认值），扇形各处都显式传 SPRING.*
 */
export function spring(st: SpringState, target: number, dt: number, k = 62): number {
  const c = 2 * Math.sqrt(k);
  st.v += (-k * (st.x - target) - c * st.v) * dt;
  st.x += st.v * dt;
  return st.x;
}

export type EnterDelay = { base?: number; per?: number; cap?: number };

/**
 * 第 i 条的入场延迟（毫秒）：base 后逐条加 per，per 被 cap 按条数摊薄。
 * count=0 时不产生 Infinity：除数用 Math.max(count, 1)
 */
export function enterDelayMs(i: number, count: number, { base = 160, per = 90, cap = 1800 }: EnterDelay = {}): number {
  return base + i * Math.min(per, cap / Math.max(count, 1));
}

/** 触须曲线与脉动光点 */
export const THREAD = {
  // 入参归一化后沿曲线的横向控制点：c1 落在源点与目标的 1/2 处，c2 反向回拉 .45
  c1At: 0.5,
  c2Back: 0.45,
  // 摇摆：第一控制点振幅 14、频率 1.1，按条错开 .7；第二控制点反向半幅
  // HY-MODIFIED：原值 7（看板里的氛围层，移动不可见）。作为通用组件默认值放大到 14，仍属微动，不会显得飘。
  swayAmp: 14,
  swayFreq: 1.1,
  swayPhase: 0.7,
  swayHalf: 0.5,
  // 线条透明度：选中时 .35 / 1，未选中整个扇形 .8
  dimOpacity: 0.35,
  restOpacity: 0.8,
  // 线宽：选中 1.8、其余 1
  strokeWidth: 1,
  strokeWidthOn: 1.8,
} as const;

/** 沿触须跑动的光点：每根线两颗，走完一圈的时间倒数即速度 */
export const PULSE = {
  perThread: 2,
  // k=0 用 .45、k=1 用 .33
  // HY-MODIFIED：原值 .36/.27（往返 2.8s/3.7s，远看像静止）。加快到 .45/.33（约 2.2s/3.0s）。
  speed: [0.45, 0.33] as readonly number[],
  // 按条错开 .13，第二颗再错开 .5
  threadPhase: 0.13,
  pulsePhase: 0.5,
  // 光点半径：k=0 用 6.5、k=1 用 5
  // HY-MODIFIED：原值 4.5/3.5，渐变在 40% 就开始衰减，实际可见核心只有 1-2px。
  radius: [6.5, 5] as readonly number[],
  // 选中但非当前条时只剩 .3，其余为 1
  dimOpacity: 0.3,
  restOpacity: 1,
} as const;

/** 条目落位：y 方向正弦抖动 ±2，频率 .8、相位 .9；元素上移 15 叠加在 y 之前 */
export const CARD = {
  // HY-MODIFIED：原值 2（几乎不可见）
  jitterAmp: 4,
  jitterFreq: 0.8,
  jitterPhase: 0.9,
  yOffset: -15,
} as const;
