import { createLiquidCallCta, injectStyles } from "./LiquidCallCtaEngine.js";

/**
 * Vanilla entry — no framework. Mount into any element:
 *
 *   const cta = mountLiquidCallCta(document.querySelector("#cta"), { ... });
 *   cta.update({ label: "..." });
 *   cta.destroy();
 */
export function mountLiquidCallCta(host, options = {}) {
  injectStyles();
  return createLiquidCallCta(host, options);
}

export default mountLiquidCallCta;
