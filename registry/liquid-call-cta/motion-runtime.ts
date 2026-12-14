/**
 * motion-runtime.ts — the per-instance lifecycle every framework entry
 * shares. Framework entry points only translate their own reactivity
 * into "create once, update on change, destroy on unmount"; everything
 * that needs a DOM node lives here so nothing touches the document at
 * import time.
 */
import { createLiquidCallCta } from "./LiquidCallCtaEngine.js";
import type { LiquidCallCtaHandle, LiquidCallCtaOptions } from "./LiquidCallCtaEngine";

export type { LiquidCallCtaHandle, LiquidCallCtaOptions };
export type LiquidAction = "book" | "highlights" | "profile";

/** Mount an instance into a host element. @internal */
export function mountLiquidCallCta(
  host: HTMLElement,
  options: LiquidCallCtaOptions = {},
): LiquidCallCtaHandle {
  return createLiquidCallCta(host, options);
}

/**
 * A tiny adapter used by the non-React entries. Vue / Svelte / Solid /
 * Preact / vanilla all need the same three verbs, so they get the same
 * implementation instead of four copies of the same guard code.
 */
export function adaptLiquidCallCta(host: HTMLElement, options: LiquidCallCtaOptions = {}) {
  let handle = mountLiquidCallCta(host, options);
  return {
    update(next: LiquidCallCtaOptions) {
      if (handle) handle.update(next);
    },
    destroy() {
      if (handle) handle.destroy();
      handle = null;
    },
    get alive() {
      return handle !== null;
    },
  };
}
