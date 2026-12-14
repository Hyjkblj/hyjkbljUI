/**
 * motion-runtime.ts — the lifecycle every framework entry shares.
 * Frameworks only translate their own reactivity into create / update /
 * destroy; everything that needs a DOM node lives in the engine.
 */
import { createBotAvatars, injectStyles } from "./BotAvatarsEngine.js";
import type { BotAvatarsHandle, BotAvatarsOptions } from "./BotAvatarsEngine";

export type { BotAvatarsHandle, BotAvatarsOptions };

/** Mount an instance into a host element. @internal */
export function mountBotAvatars(
  host: HTMLElement,
  options: BotAvatarsOptions = {},
): BotAvatarsHandle {
  injectStyles();
  return createBotAvatars(host, options);
}

/** The three verbs the non-React entries need, in one place. */
export function adaptBotAvatars(host: HTMLElement, options: BotAvatarsOptions = {}) {
  let handle: BotAvatarsHandle | null = mountBotAvatars(host, options);
  return {
    update(next: BotAvatarsOptions) {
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
