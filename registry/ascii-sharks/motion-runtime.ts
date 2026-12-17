import { createAsciiSharks, injectStyles } from "./AsciiSharksEngine.js";
import type { AsciiSharksHandle, AsciiSharksOptions } from "./AsciiSharksEngine";

export type { AsciiSharksHandle, AsciiSharksOptions };

export function mountAsciiSharks(host: HTMLElement, options: AsciiSharksOptions = {}): AsciiSharksHandle {
  injectStyles();
  return createAsciiSharks(host, options);
}

export function adaptAsciiSharks(host: HTMLElement, options: AsciiSharksOptions = {}) {
  let handle: AsciiSharksHandle | null = mountAsciiSharks(host, options);
  return {
    update(next: AsciiSharksOptions) { if (handle) handle.update(next); },
    destroy() { if (handle) handle.destroy(); handle = null; },
    get alive() { return handle !== null; }
  };
}
