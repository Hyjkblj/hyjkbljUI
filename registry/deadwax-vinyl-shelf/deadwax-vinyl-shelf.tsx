"use client";
/**
 * Deadwax vinyl shelf — React 外壳。
 *
 * 负责：创建 Shadow DOM 隔离宿主、挂载 <Deadwax>、卸载时清理、
 * options 变化时热更新（浅比较，避免父组件每次渲染都重建整个场景）。
 *
 * 来源：https://demo.filatov.design/deadwax/（Filatov Design）
 * 依赖：react、react-dom、gsap（含 CustomEase）
 */
import { useEffect, useRef } from "react";
import { createRoot, type Root } from "react-dom/client";
import { createSurface } from "./surface";
import { Deadwax } from "./deadwax";
import { defaultRecords } from "./records";
import { SCENE_CSS } from "./scene-css";
import type { DeadwaxVinylShelfOptions, DeadwaxVinylShelfHandle } from "./types";

export type DeadwaxVinylShelfProps = {
  /** 场景配置；浅比较，内容不变就不会重建 */
  options?: DeadwaxVinylShelfOptions;
  className?: string;
  style?: React.CSSProperties;
};

const DEFAULT_HEIGHT = 900;
const DEFAULT_WIDTH = 1440;

function shallowEqual(a: Record<string, unknown> | undefined, b: Record<string, unknown> | undefined): boolean {
  if (a === b) return true;
  if (!a || !b) return false;
  const ka = Object.keys(a);
  const kb = Object.keys(b);
  if (ka.length !== kb.length) return false;
  return ka.every((key) => Object.is((a as Record<string, unknown>)[key], (b as Record<string, unknown>)[key]));
}

export function DeadwaxVinylShelf({ options, className, style }: DeadwaxVinylShelfProps) {
  const host = useRef<HTMLDivElement | null>(null);
  const handle = useRef<DeadwaxVinylShelfHandle | null>(null);
  const root = useRef<Root | null>(null);
  const current = useRef<DeadwaxVinylShelfOptions>(options ?? {});
  const mounted = useRef(false);

  // 首次挂载：建 surface + React root，只做一次
  useEffect(() => {
    if (!host.current || mounted.current) return;
    mounted.current = true;

    const surface = createSurface(
      host.current,
      { css: SCENE_CSS, width: DEFAULT_WIDTH, height: DEFAULT_HEIGHT, responsive: true },
      { height: current.current.height ?? DEFAULT_HEIGHT, reducedMotion: current.current.reducedMotion },
    );

    const app = createRoot(surface.body);
    root.current = app;

    // 注意：这里不能包 flushSync。createRoot().render() 自身会调度本次渲染，
    // 在它外层再 flushSync 会被 React 判为"在生命周期内 flush"并抛错，整个场景不挂载。
    const render = () => {
      const opts = current.current;
      app.render(
        <Deadwax
          records={opts.records ?? defaultRecords}
          brand={opts.brand}
          status={opts.status}
          defaultSelectedId={opts.defaultSelectedId}
          defaultView={opts.defaultView}
          reducedMotion={opts.reducedMotion}
          onSelect={opts.onSelect}
          onViewChange={opts.onViewChange}
          onPlaybackChange={opts.onPlaybackChange}
          style={{ height: opts.height ?? DEFAULT_HEIGHT }}
        />,
      );
    };

    render();

    handle.current = {
      element: surface.element,
      root: surface.root,
      update(next) {
        current.current = { ...current.current, ...next };
        surface.controller.update({ height: next.height, reducedMotion: next.reducedMotion });
        render();
      },
      destroy() {
        queueMicrotask(() => {
          app.unmount();
        });
        surface.controller.destroy();
        root.current = null;
        handle.current = null;
      },
    };

    return () => {
      handle.current?.destroy();
      mounted.current = false;
    };
    // 只在挂载/卸载时建一次；options 走下面的热更新
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // options 热更新：浅比较，引用变了但内容一样就跳过
  useEffect(() => {
    const next = options ?? {};
    if (shallowEqual(current.current as Record<string, unknown>, next as Record<string, unknown>)) return;
    current.current = { ...current.current, ...next };
    handle.current?.update(current.current);
  }, [options]);

  return <div ref={host} className={className} style={style} data-motion-component="deadwax-vinyl-shelf" />;
}

export { defaultRecords } from "./records";
export type { DeadwaxRecord, DeadwaxView, DeadwaxVinylShelfOptions } from "./types";
