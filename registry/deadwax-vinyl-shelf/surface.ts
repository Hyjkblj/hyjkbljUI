/**
 * Shadow DOM 隔离宿主。
 *
 * 精简自 Filatov 场景自带的 motion-runtime：只保留这个组件真正需要的部分
 * （shadow 挂载、CSS 作用域改写、ResizeObserver 缩放、rAF/timer/observer/listener
 * 统一清理、FontFace 引用计数）。原实现的 Proxy 虚拟 document/window 是给多框架
 * 适配器用的，这里没有第二个适配器，去掉。
 */
import type { MotionController, SurfaceController, SurfaceOptions } from "./types";

const fonts = new Map<string, { face: FontFace; users: number }>();

/**
 * 把整页 CSS 改写成"这一块里的 CSS"：
 * html/body → .motion-body、:root → .motion-body、
 * 100vh 家族 → var(--motion-height)、position:fixed → absolute。
 *
 * 注意：这是正则改写，只对随组件分发的固定 CSS 安全。
 */
function scopeCss(css: string): string {
  return ":host{display:block}[hidden]{display:none!important}*{box-sizing:border-box}"
    + ".motion-frame{position:relative;transform-origin:top left;overflow:hidden}"
    + ".motion-body{position:relative;width:100%;min-height:100%;margin:0}"
    + ":host([data-reduced-motion=true]) *{animation-duration:0s!important;animation-iteration-count:1!important;transition-duration:0s!important}"
    + css
        .replace(/(^|[,\s}>+~])(?:html|body)(?=[\s,{.#:[>])/g, "$1.motion-body")
        .replace(/:root\b/g, ".motion-body")
        .replace(/100(?:s|d|l)?vh/g, "var(--motion-height)")
        .replace(/position\s*:\s*fixed/g, "position:absolute");
}

export function createSurface(
  target: HTMLElement,
  config: { css: string; width: number; height: number; responsive?: boolean },
  initial: SurfaceOptions = {},
): SurfaceController {
  let options: SurfaceOptions = { ...initial };
  let destroyed = false;
  let scale = 1;

  const owner = target.ownerDocument;
  const browser = owner.defaultView!;

  const element = owner.createElement("div");
  element.dataset.motionSurface = "";
  element.style.cssText =
    "display:block;position:relative;width:100%;min-width:0;overflow:hidden;isolation:isolate;";
  target.appendChild(element);

  const root = element.attachShadow({ mode: "open" });
  const style = owner.createElement("style");
  style.textContent = scopeCss(config.css);

  const frame = owner.createElement("div");
  frame.className = "motion-frame";
  const body = owner.createElement("div");
  body.className = "motion-body";
  frame.appendChild(body);
  root.append(style, frame);

  const frames = new Set<number>();
  const deferred = new Set<FrameRequestCallback>();
  let painted = false;
  const timeouts = new Set<number>();
  const intervals = new Set<number>();
  const observers = new Set<ResizeObserver | IntersectionObserver>();
  const listeners: { target: EventTarget; type: string; listener: EventListener; options?: boolean | AddEventListenerOptions }[] = [];
  const cleanups: (() => void)[] = [];

  // FontFace 按 "名称:src" 引用计数，多个实例共用同一份字体
  for (const rule of config.css.matchAll(/@font-face\s*\{([^}]+)\}/g)) {
    const name = rule[1].match(/font-family:\s*["']?([^;"']+)/)?.[1]?.trim();
    const source = rule[1].match(/src:\s*(url\([^)]*\))/)?.[1];
    if (!name || !source) continue;
    const key = `${name}:${source}`;
    let cached = fonts.get(key);
    if (!cached) {
      const face = new FontFace(name, source, { weight: "100 900" });
      owner.fonts.add(face);
      void face.load().catch(() => {});
      cached = { face, users: 0 };
      fonts.set(key, cached);
    }
    cached.users++;
    cleanups.push(() => {
      const entry = fonts.get(key);
      if (entry && --entry.users === 0) {
        owner.fonts.delete(entry.face);
        fonts.delete(key);
      }
    });
  }

  const on = (
    target2: EventTarget,
    type: string,
    listener: EventListener,
    settings?: boolean | AddEventListenerOptions,
  ) => {
    target2.addEventListener(type, listener, settings);
    listeners.push({ target: target2, type, listener, options: settings });
  };

  const reduced = () => options.reducedMotion ?? browser.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const requestFrame: typeof requestAnimationFrame = (callback) => {
    if (destroyed) return 0;
    // 页面隐藏或已要求减少动效时，先压着不跑，等 resume 再决定要不要执行
    if (owner.hidden || (painted && reduced())) {
      deferred.add(callback);
      return 0;
    }
    const id = browser.requestAnimationFrame((time) => {
      frames.delete(id);
      painted = true;
      if (!destroyed) callback(time);
    });
    frames.add(id);
    return id;
  };

  const cancelFrame = (id: number) => {
    browser.cancelAnimationFrame(id);
    frames.delete(id);
  };

  const timeout = (callback: () => void, ms?: number) => {
    const id = browser.setTimeout(() => {
      timeouts.delete(id);
      if (!destroyed) callback();
    }, ms);
    timeouts.add(id);
    return id;
  };

  const clearTimeoutId = (id: number) => {
    browser.clearTimeout(id);
    timeouts.delete(id);
  };

  const interval = (callback: () => void, ms?: number) => {
    const id = browser.setInterval(() => {
      if (!destroyed) callback();
    }, ms);
    intervals.add(id);
    return id;
  };

  const clearIntervalId = (id: number) => {
    browser.clearInterval(id);
    intervals.delete(id);
  };

  const resume = () => {
    if (!owner.hidden && !reduced()) {
      const callbacks = [...deferred];
      deferred.clear();
      callbacks.forEach((cb) => requestFrame(cb));
    }
  };
  on(owner, "visibilitychange", resume);

  const matchMediaMock = (query: string) => {
    const media = browser.matchMedia(query);
    return new Proxy(media, {
      get(original, key) {
        if (key === "matches" && query.includes("prefers-reduced-motion")) return reduced();
        if (key === "addEventListener") {
          return (type: string, listener: EventListener) => on(media, type, listener);
        }
        const value = Reflect.get(original, key, original);
        return typeof value === "function" ? value.bind(original) : value;
      },
    });
  };

  // 缩放到容器宽度（非 responsive 模式）
  const resize = () => {
    const available = element.clientWidth || config.width;
    scale = config.responsive ? 1 : Math.min(1, available / config.width);
    const height = options.height ?? config.height;
    element.style.setProperty("--motion-height", `${height}px`);
    frame.style.width = `${config.responsive ? available : Math.max(config.width, available)}px`;
    frame.style.height = config.responsive ? "auto" : `${height}px`;
    frame.style.minHeight = config.responsive ? `${height}px` : "0";
    frame.style.transform = `scale(${scale})`;
    body.style.minHeight = `${height}px`;
    element.style.height = config.responsive ? "auto" : `${height * scale}px`;
    element.dataset.reducedMotion = String(reduced());
  };

  const resizeObserver = new browser.ResizeObserver(resize);
  resizeObserver.observe(element);
  resize();

  const controller: MotionController = {
    element,
    root,
    update(next) {
      if (destroyed) return;
      options = { ...options, ...next };
      resize();
      resume();
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      frames.forEach((id) => browser.cancelAnimationFrame(id));
      timeouts.forEach((id) => browser.clearTimeout(id));
      intervals.forEach((id) => browser.clearInterval(id));
      resizeObserver.disconnect();
      observers.forEach((observer) => observer.disconnect());
      listeners.forEach(({ target: t, type, listener, options: opts }) => t.removeEventListener(type, listener, opts));
      cleanups.reverse().forEach((cleanup) => cleanup());
      root.querySelectorAll("dialog[open]").forEach((dialog) => (dialog as HTMLDialogElement).close());
      element.remove();
      frames.clear();
      deferred.clear();
      timeouts.clear();
      intervals.clear();
    },
  };

  return {
    controller,
    body,
    frame,
    element,
    root,
    reduced,
    requestAnimationFrame: requestFrame,
    cancelAnimationFrame: cancelFrame,
    setTimeout: timeout,
    clearTimeout: clearTimeoutId,
    setInterval: interval,
    clearInterval: clearIntervalId,
    matchMedia: matchMediaMock,
    addCleanup(cleanup) {
      cleanups.push(cleanup);
    },
    on,
    trackObserver<T extends ResizeObserver | IntersectionObserver>(observer: T): T {
      observers.add(observer);
      return observer;
    },
  };
}
