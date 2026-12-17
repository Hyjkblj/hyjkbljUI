/** Deadwax vinyl shelf 的公开类型。 */

export type DeadwaxView = "shelf" | "pile";

export interface DeadwaxRecord {
  id: string;
  title: string;
  artist: string;
  cover: string;
  color: string;
  textColor?: string;
  meta?: string;
  price?: string;
}

export interface MotionOptions {
  /** 容器高度 px；不传用场景默认高度 900 */
  height?: number;
  /** 显式指定减少动效；不传则跟随系统 prefers-reduced-motion */
  reducedMotion?: boolean;
}

export interface MotionController {
  element: HTMLElement;
  root: ShadowRoot;
  update(options: MotionOptions): void;
  destroy(): void;
}

export interface SurfaceOptions extends MotionOptions {}

export interface SurfaceController {
  controller: MotionController;
  body: HTMLElement;
  frame: HTMLElement;
  element: HTMLElement;
  root: ShadowRoot;
  reduced(): boolean;
  requestAnimationFrame: typeof requestAnimationFrame;
  cancelAnimationFrame: typeof cancelAnimationFrame;
  setTimeout(callback: () => void, ms?: number): number;
  clearTimeout(id: number): void;
  setInterval(callback: () => void, ms?: number): number;
  clearInterval(id: number): void;
  matchMedia(query: string): MediaQueryList;
  addCleanup(cleanup: () => void): void;
  on(target: EventTarget, type: string, listener: EventListener, options?: boolean | AddEventListenerOptions): void;
  trackObserver<T extends ResizeObserver | IntersectionObserver>(observer: T): T;
}

export interface DeadwaxVinylShelfOptions extends MotionOptions {
  records?: readonly DeadwaxRecord[];
  brand?: string;
  status?: string;
  defaultSelectedId?: string;
  defaultView?: DeadwaxView;
  showPlayer?: boolean;
  onSelect?: (record: DeadwaxRecord) => void;
  onViewChange?: (view: DeadwaxView) => void;
  onPlaybackChange?: (playing: boolean, record: DeadwaxRecord) => void;
}

export interface DeadwaxVinylShelfHandle {
  element: HTMLElement;
  root: ShadowRoot;
  update(options: DeadwaxVinylShelfOptions): void;
  destroy(): void;
}
